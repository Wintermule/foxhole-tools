# Database Schema Design Documentation

## Overview

This document describes the database schema design for the Foxhole Multi-Clan Operation Management Platform. The schema is designed to support complex multi-clan operations, user management, role assignments, and comprehensive analytics.

## Technology Choices

### PostgreSQL
- **Reason**: Excellent support for complex queries, JSON fields, and strong consistency
- **ACID Properties**: Critical for ensuring data integrity during operation assignments
- **Scalability**: Horizontal scaling capabilities for future growth
- **JSON Support**: Flexible analytics data storage without sacrificing type safety

### Prisma ORM
- **Type Safety**: Full TypeScript integration with compile-time type checking
- **Migration Management**: Automated database migrations with version control
- **Query Optimization**: Intelligent query generation and caching
- **Developer Experience**: Excellent tooling and documentation

## Core Design Principles

### 1. Data Integrity
- Foreign key constraints ensure referential integrity
- Unique constraints prevent duplicate signups
- Cascade deletes maintain consistency when operations are removed
- Non-nullable fields where business logic requires them

### 2. Performance Optimization
- Strategic indexing on frequently queried fields
- Denormalized analytics data for fast reporting
- JSON fields for flexible data without complex joins

### 3. Scalability
- UUID primary keys for distributed systems
- Efficient relationship modeling
- Prepared for horizontal partitioning if needed

### 4. Flexibility
- Enum types for type safety with extensibility
- JSON fields for analytics and configuration data
- Optional fields where business requirements may vary

## Entity Relationship Design

### Core Entities

#### User Entity
```typescript
User {
  id: UUID (PK)
  discordId: String (Unique) // Discord OAuth integration
  ingameName: String         // Foxhole character name
  rank: String              // Military rank
  regimentTag: String       // Regiment identifier
  regimentId: UUID (FK)     // Reference to Regiment
  createdAt: DateTime
  lastSeen: DateTime
}
```

**Design Decisions:**
- `discordId` is unique for OAuth integration and prevents duplicate accounts
- `regimentTag` is denormalized for quick display without joins
- `lastSeen` enables activity tracking and cleanup of inactive users

#### Regiment Entity
```typescript
Regiment {
  id: UUID (PK)
  name: String
  tag: String (Unique)      // Short identifier (e.g., "11e", "27th")
  discordGuildId: String    // Discord server integration
  faction: Enum(Colonial, Warden)
  memberCount: Integer      // Cached for performance
  verified: Boolean         // Manual verification status
}
```

**Design Decisions:**
- `tag` is unique and serves as a business key
- `memberCount` is cached to avoid expensive COUNT queries
- `verified` flag allows manual curation of legitimate regiments
- `faction` enables faction-specific features and restrictions

#### Operation Entity
```typescript
Operation {
  id: UUID (PK)
  name: String
  description: Text
  scheduledAt: DateTime     // When the operation occurs
  durationHours: Integer    // Expected duration
  maxParticipants: Integer  // Capacity limit
  status: Enum(Draft, Open, Closed, Completed)
  createdBy: UUID (FK)      // Operation leader
  createdAt: DateTime
  updatedAt: DateTime
}
```

**Design Decisions:**
- `scheduledAt` enables timeline views and notifications
- `maxParticipants` allows capacity management
- `status` workflow: Draft → Open → Closed → Completed
- `createdBy` establishes ownership and permissions

### Role and Assignment System

#### OperationRole Entity
```typescript
OperationRole {
  id: UUID (PK)
  operationId: UUID (FK)
  roleType: Enum(Tanking, Infantry, Infantry_Medic, Artillery, Logistics)
  minRequired: Integer      // Minimum slots needed
  maxCapacity: Integer      // Maximum slots available
  experienceRequired: Enum(Beginner, Intermediate, Advanced, Expert)
}
```

**Design Decisions:**
- Separate entity allows flexible role configuration per operation
- `minRequired` vs `maxCapacity` enables optimal vs maximum assignment
- `experienceRequired` ensures appropriate skill levels

#### OperationSignup Entity
```typescript
OperationSignup {
  id: UUID (PK)
  operationId: UUID (FK)
  userId: UUID (FK)
  primaryRole: RoleType     // First preference
  secondaryRole: RoleType   // Fallback preference
  experienceLevel: ExperienceLevel
  assignedRole: RoleType?   // Actual assignment (nullable)
  assignmentStatus: Enum(Pending, Assigned, Confirmed, Declined)
  signupAt: DateTime
  assignedAt: DateTime?
}
```

**Design Decisions:**
- `primaryRole` + `secondaryRole` enables preference-based assignment
- `assignedRole` can differ from preferences based on needs
- `assignmentStatus` tracks the assignment workflow
- Unique constraint on `(operationId, userId)` prevents duplicate signups

### Experience and Analytics

#### UserRoleExperience Entity
```typescript
UserRoleExperience {
  id: UUID (PK)
  userId: UUID (FK)
  roleType: RoleType
  experienceLevel: ExperienceLevel
  operationsCompleted: Integer
  rating: Float             // 0.0 to 5.0 community rating
  lastOperation: DateTime?
}
```

**Design Decisions:**
- Tracks experience per role type for better assignments
- `rating` enables community-driven skill assessment
- `operationsCompleted` provides objective experience metric
- Unique constraint on `(userId, roleType)` ensures one record per user-role

#### Analytics Entities
```typescript
OperationAnalytics {
  operationId: UUID (PK/FK)
  totalSignups: Integer
  assignmentEfficiency: Float     // % who got preferred roles
  roleFillRate: JSON             // Per-role fill statistics
  regimentParticipation: JSON    // Regiment participation data
  completionStatus: Enum(Successful, Partial, Cancelled)
}

UserAnalytics {
  userId: UUID (PK/FK)
  operationsSignedUp: Integer
  operationsAssigned: Integer
  operationsCompleted: Integer
  preferredRoles: JSON           // Array of preferred roles
  availabilityPattern: JSON      // Time-based availability data
}
```

**Design Decisions:**
- JSON fields provide flexibility without complex normalization
- One-to-one relationships with primary entities
- Pre-calculated metrics for dashboard performance
- `completionStatus` enables success rate tracking

## Indexing Strategy

### Primary Indexes
```sql
-- User lookups by Discord ID (OAuth)
CREATE INDEX users_discord_id_idx ON users(discord_id);

-- User lookups by regiment
CREATE INDEX users_regiment_id_idx ON users(regiment_id);

-- Operation queries by schedule and status
CREATE INDEX operations_scheduled_at_idx ON operations(scheduled_at);
CREATE INDEX operations_status_idx ON operations(status);
CREATE INDEX operations_created_by_idx ON operations(created_by);

-- Signup queries by status and time
CREATE INDEX signups_assignment_status_idx ON operation_signups(assignment_status);
CREATE INDEX signups_signup_at_idx ON operation_signups(signup_at);
```

### Composite Indexes
- `(operationId, userId)` - Unique constraint and fast signup lookups
- `(userId, roleType)` - Unique constraint for role experience

## Data Integrity Rules

### Constraints
1. **Unique Discord Integration**: One Discord account = One user account
2. **Unique Regiment Tags**: Regiment tags must be globally unique
3. **No Duplicate Signups**: Users cannot sign up for the same operation twice
4. **Role Experience Uniqueness**: One experience record per user per role

### Cascade Rules
1. **Operation Deletion**: Deletes all related signups, roles, and analytics
2. **User Deletion**: Deletes all signups and analytics (preserves operations)
3. **Regiment Deletion**: Requires user migration (prevented by FK constraint)

## Security Considerations

### Data Protection
- **No Password Storage**: Authentication via Discord OAuth only
- **PII Minimization**: Only Discord ID, ingame name, and regiment data stored
- **Audit Trail**: CreatedAt/UpdatedAt timestamps on all mutable entities

### Access Control
- **Operation Ownership**: Only creators can modify operations
- **Regiment Verification**: Manual verification prevents fake regiments
- **Assignment Permissions**: Only operation leaders can assign roles

## Migration Strategy

### Initial Setup
1. Create core entities (User, Regiment, Operation)
2. Add relationship tables (OperationRole, OperationSignup)
3. Add experience tracking (UserRoleExperience)
4. Add analytics tables (pre-calculated metrics)
5. Add NextAuth.js tables (Account, Session, VerificationToken)

### Future Migrations
- **New Role Types**: Add enum values and update application logic
- **Additional Analytics**: Add new JSON fields or separate tables
- **Performance Optimization**: Add indexes based on query patterns
- **Feature Extensions**: Add new entities without breaking existing schema

## Query Patterns

### Common Queries
```sql
-- Find upcoming operations for a user's regiment
SELECT o.* FROM operations o
JOIN users u ON o.created_by = u.id
WHERE u.regiment_id = ? AND o.scheduled_at > NOW()
ORDER BY o.scheduled_at;

-- Get operation signups with user details
SELECT s.*, u.ingame_name, u.regiment_tag
FROM operation_signups s
JOIN users u ON s.user_id = u.id
WHERE s.operation_id = ?;

-- Calculate assignment efficiency
SELECT
  COUNT(*) as total,
  SUM(CASE WHEN assigned_role = primary_role THEN 1 ELSE 0 END) as preferred
FROM operation_signups
WHERE operation_id = ?;
```

### Performance Characteristics
- **User Authentication**: O(1) via Discord ID index
- **Operation Listing**: O(log n) via scheduled_at index
- **Signup Processing**: O(1) via composite index
- **Analytics Generation**: O(n) but cached in dedicated tables

## Monitoring and Maintenance

### Health Metrics
- **Database Size**: Monitor growth patterns
- **Query Performance**: Track slow query log
- **Index Usage**: Ensure indexes are being utilized
- **Connection Pool**: Monitor connection usage

### Backup Strategy
- **Point-in-Time Recovery**: Required for operation data integrity
- **Daily Backups**: Full database backups with retention
- **Migration Testing**: Test all migrations on staging environment

## Future Considerations

### Scalability Improvements
- **Read Replicas**: For analytics and reporting queries
- **Partitioning**: Time-based partitioning for historical data
- **Caching**: Redis layer for frequently accessed data

### Feature Extensions
- **Multi-Game Support**: Abstract game-specific concepts
- **Advanced Analytics**: Machine learning for assignment optimization
- **Real-time Features**: WebSocket integration for live updates
- **API Extensions**: External integrations and data exports

This schema design provides a solid foundation for the Foxhole Operations Manager while maintaining flexibility for future enhancements and optimizations.