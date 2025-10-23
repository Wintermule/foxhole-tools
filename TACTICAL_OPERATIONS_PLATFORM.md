# Tactical Operations Platform - Complete Specification
**Foxhole Multi-Clan Operation Command Center**

**Vision**: The definitive platform for Foxhole tactical operation planning and execution, replacing Google Forms, Foxhole Planner, and manual coordination with a single integrated command center.

**Philosophy**: Ancient algorithms. Zero compromises. Production quality. Gentree excellence.

---

## 🎯 Executive Summary

### What We're Building
An integrated operation command center for Foxhole clan operations from 3 to 100+ participants, combining:
- Operation planning and coordination
- Superior bunker assault planner (replacing Foxhole Planner for tactical use)
- Real-time collaboration and tracking
- Ancient algorithm-powered decision support
- Mobile and desktop interfaces

### What We're Replacing
- ❌ **Google Forms** → Integrated signup with auto-assignment
- ❌ **Foxhole Planner** → Superior bunker assault planner (tactical focus only)
- ❌ **Discord role calls** → Real-time coordination platform
- ❌ **Manual calculations** → Ancient algorithm combat math
- ❌ **Spreadsheet logistics** → Automated route planning
- ❌ **Voice-only briefings** → Visual command center

### Core Differentiators
1. **Ancient Algorithms**: Zero-dependency implementations from first principles
2. **Bunker Assault Excellence**: Better than Foxhole Planner for tactical assault planning
3. **Elastic Scaling**: 3-person raids to 100-person regiment ops with the same tool
4. **Real-Time Coordination**: Live tracking, collaboration, intel updates
5. **Mobile-First Quick Ops**: 30-second setup for small operations
6. **Production Quality**: TDD, 100% test coverage, mathematical precision

---

## 🎚️ Operation Modes

### Mode 1: Quick Ops (3-10 people)
**Use Case**: Partisan raid, quick strike, small squad coordination

**Setup Time**: 30 seconds
**Primary Device**: Mobile
**Complexity**: Minimal

**Features**:
- Drop 2 pins (meetup + target)
- Share link (no signup required)
- Voice notes on map
- Photo intel
- Status tracking ("Ready", "En route", "At target")
- Push notifications
- Offline mode with sync

**User Flow**:
```
1. Click "New Quick Op"
2. Drop pin: "Meet here"
3. Drop pin: "Target here"
4. Share link to squad
5. GO (everyone sees map on mobile)
```

---

### Mode 2: Squad Ops (10-30 people)
**Use Case**: Squad leader coordinating multi-objective attack

**Setup Time**: 10-15 minutes
**Primary Device**: Desktop planning, mobile execution
**Complexity**: Medium

**Features**:
- Multiple objectives (2-4)
- Fireteam organization (2-3 teams)
- Attack route drawing
- Phased timeline
- Simple enemy markers
- Role assignments (tank, infantry, medic, logi)
- Voice briefing integration
- Timeline with phases

**User Flow**:
```
1. Create operation
2. Define 2-4 objectives on map
3. Mark enemy positions (simple pins)
4. Invite people → auto-assign to fireteams
5. Draw attack vectors
6. Set timeline (Phase 1 @ 20:00, Phase 2 @ 20:30)
7. Brief and execute
```

---

### Mode 3: Regiment Ops (30-100 people)
**Use Case**: Regiment operation leader planning bunker base assault

**Setup Time**: 30-60 minutes
**Primary Device**: Desktop command center
**Complexity**: Full featured

**Features** (THE COMPLETE PACKAGE):
- **Bunker Assault Planner** (detailed below)
- **Artillery Position Calculator** (range, safety, line-of-sight)
- **Logistics Route Planner** (threat-aware routing)
- **Squad Task Management** (8 squads, dependency tracking)
- **Intel Management System** (live reports, auto-parsing)
- **Real-Time Collaboration** (live cursors, status tracking)
- **Combat Calculator Suite** (shells, time, crew, probability)
- **Decision Support AI** (risk assessment, suggestions)
- **Template System** (save/reuse successful plans)

**User Flow**:
```
1. Create regiment operation
2. Select relevant hexes (1-3 hexes)
3. Use Bunker Assault Planner:
   - Place enemy structures visually
   - System calculates destruction requirements
4. Plan artillery positions (system suggests optimal)
5. Design logistics routes (system suggests safest)
6. Organize squads (Alpha, Bravo, Charlie, Delta)
7. Assign objectives to squads (drag & drop)
8. Set timeline with phases
9. Brief participants
10. Execute with live tracking
11. After-action review and template save
```

---

## 🏗️ BUNKER ASSAULT PLANNER (Foxhole Planner Killer)

### Why We're Better Than Foxhole Planner

**Foxhole Planner's Problem**:
- Built for CONSTRUCTION planning (blueprints, costs, decay)
- Complex UI for defensive optimization
- Not optimized for ASSAULT planning
- No integration with operation coordination

**Our Focus**: TACTICAL ASSAULT ONLY
- Place enemy structures visually
- Calculate what's needed to destroy them
- Suggest artillery positions
- Generate resource requirements
- Integrate with squad assignments

**Features We DON'T Need** (That Foxhole Planner Has):
- ❌ Blueprint building tools
- ❌ Resource/cost calculations for building
- ❌ Decay mechanics
- ❌ Upgrade planning
- ❌ Defensive optimization for builders

**Features WE Have** (That Foxhole Planner Doesn't):
- ✅ Direct operation integration
- ✅ Real-time collaboration
- ✅ Alternative weapon suggestions
- ✅ Risk assessment
- ✅ Squad assignment integration
- ✅ Live intel updates
- ✅ Historical accuracy tracking
- ✅ Mobile access

---

### Visual Structure Placement

**UI**:
```
┌──────────────────────────────────────────────┐
│ Enemy Bunker Base @ Westgate F9             │
├──────────────────────────────────────────────┤
│                                              │
│  🗺️ Visual Layout (drag & drop)             │
│                                              │
│    [Concrete Bunker] ──┬── [Rifle Garrison] │
│           │            └── [AT Garrison]     │
│           │                                  │
│    [Garrison House]                          │
│           │                                  │
│    [Concrete Bunker] ──┬── [Rifle Garrison] │
│                        └── [HMG Garrison]    │
│                                              │
│  📚 Structure Library (right sidebar)        │
│  ├─ Concrete Bunker (12,000 HP)             │
│  ├─ Garrison House (5,000 HP)               │
│  ├─ Rifle Garrison (3,500 HP)               │
│  ├─ AT Garrison (3,500 HP)                  │
│  ├─ HMG Garrison (3,500 HP)                 │
│  └─ [More structures...]                    │
│                                              │
│  [📷 Import from Screenshot] (future)        │
│  [💾 Save Layout as Intel]                  │
└──────────────────────────────────────────────┘
```

**Structure Library** (Initial Focus: Bunkers Only):
```typescript
interface Structure {
  type: BunkerStructureType
  name: string
  tier: 1 | 2 | 3 // Tier 1, Tier 2, Concrete
  health: number
  armor: number
  garrison_slots?: number

  // Visual properties
  icon: string
  size: { width: number; height: number }
  color: string // Faction color
}

// Initial structures (expand later)
const STRUCTURES = {
  // Bunkers
  'concrete_bunker': { health: 12000, armor: 10, tier: 3 },
  'tier2_bunker': { health: 8000, armor: 8, tier: 2 },
  'tier1_bunker': { health: 5000, armor: 5, tier: 1 },

  // Garrisons (in bunkers)
  'garrison_house': { health: 5000, armor: 5, slots: 6 },
  'rifle_garrison': { health: 3500, armor: 5 },
  'at_garrison': { health: 3500, armor: 5 },
  'hmg_garrison': { health: 3500, armor: 5 },
  'howitzer_garrison': { health: 4500, armor: 6 },

  // Other tactical structures
  'storm_cannon': { health: 15000, armor: 12 },
  'coastal_gun': { health: 10000, armor: 10 },

  // Expand as needed
}
```

---

### Combat Calculator (Ancient Algorithm Core)

**Zero-Dependency Damage Calculation**:

```typescript
/**
 * Bunker Destruction Calculator
 * Mathematical implementation from first principles
 * Source: Foxhole Wiki + empirical testing data
 * No external libraries, pure TypeScript
 */

interface Weapon {
  type: WeaponType
  damage: number
  armorPiercing: number
  rateOfFire: number // shells per minute
  crewRequired: number
  accuracy: number // 0.0 to 1.0
  range: number // meters
}

interface DestructionPlan {
  weapon: Weapon
  shellsRequired: number
  timeMinutes: number
  crewRequired: number
  confidence: number // 0.0 to 1.0

  alternatives: AlternativePlan[]
  riskAssessment: RiskAssessment
}

class CombatCalculator {

  /**
   * Calculate shells required to destroy structure
   * Accounts for armor, accuracy, and reserves
   */
  calculateShellsRequired(
    structure: Structure,
    weapon: Weapon
  ): number {
    // Effective damage after armor reduction
    const effectiveDamage = this.calculateArmorReduction(
      weapon.damage,
      weapon.armorPiercing,
      structure.armor
    )

    // Theoretical shells (perfect accuracy)
    const theoreticalShells = Math.ceil(
      structure.health / effectiveDamage
    )

    // Account for miss rate
    const shellsWithMisses = Math.ceil(
      theoreticalShells / weapon.accuracy
    )

    // Add 10% reserve for combat friction
    const shellsWithReserve = Math.ceil(
      shellsWithMisses * 1.1
    )

    return shellsWithReserve
  }

  /**
   * Armor reduction formula
   * Based on Foxhole damage mechanics
   */
  private calculateArmorReduction(
    damage: number,
    armorPiercing: number,
    armor: number
  ): number {
    // If AP > armor, full damage
    if (armorPiercing >= armor) {
      return damage
    }

    // Otherwise, reduced damage
    const reduction = 1 - ((armor - armorPiercing) * 0.05)
    return damage * Math.max(0.2, reduction) // Min 20% damage
  }

  /**
   * Generate complete destruction plan
   * Suggests multiple weapon options
   */
  generateDestructionPlan(
    structures: Structure[]
  ): DestructionPlan[] {
    const weapons = this.getAvailableWeapons()
    const plans: DestructionPlan[] = []

    for (const weapon of weapons) {
      const plan = this.calculatePlanForWeapon(
        structures,
        weapon
      )
      plans.push(plan)
    }

    // Sort by efficiency (time * crew requirement)
    return plans.sort((a, b) =>
      (a.timeMinutes * a.crewRequired) -
      (b.timeMinutes * b.crewRequired)
    )
  }

  /**
   * Calculate time required
   */
  calculateTime(
    shellsRequired: number,
    weapon: Weapon,
    gunCount: number = 1
  ): number {
    const totalRoF = weapon.rateOfFire * gunCount
    return shellsRequired / totalRoF
  }

  /**
   * Success probability estimation
   * Based on historical data (optional ML later)
   */
  calculateSuccessProbability(
    plan: DestructionPlan,
    operationContext: OperationContext
  ): number {
    let probability = 0.8 // Base 80%

    // Adjust for reserves
    if (plan.shellsRequired > plan.theoreticalShells * 1.2) {
      probability += 0.1 // Good reserves
    }

    // Adjust for crew experience
    // ... more factors

    return Math.min(0.99, probability)
  }
}

// Ancient algorithm: No npm packages, pure math
```

**Weapon Database** (Expandable):
```typescript
const WEAPONS = {
  // Artillery
  '150mm': {
    damage: 500,
    armorPiercing: 15,
    rateOfFire: 3, // shells/min
    crewRequired: 4,
    accuracy: 0.85,
    range: 300
  },
  '120mm': {
    damage: 350,
    armorPiercing: 12,
    rateOfFire: 4,
    crewRequired: 4,
    accuracy: 0.80,
    range: 250
  },

  // Explosives
  'satchel': {
    damage: 1000,
    armorPiercing: 20,
    crewRequired: 1,
    accuracy: 0.95, // Manual placement
    range: 0 // Melee range
  },

  // Tank guns
  'battle_tank_40mm': {
    damage: 180,
    armorPiercing: 10,
    rateOfFire: 8,
    crewRequired: 3,
    accuracy: 0.75,
    range: 45
  },

  // Expand as needed
}
```

**Combat Calculator UI**:
```
┌──────────────────────────────────────────────┐
│ 📊 Destruction Analysis                      │
├──────────────────────────────────────────────┤
│                                              │
│ Target: Enemy Bunker Base @ F9              │
│ Structures: 3× Concrete, 1× Garrison, 2× AT │
│                                              │
│ ┌────────────────────────────────────────┐  │
│ │ Total HP: 39,500                       │  │
│ │ Total Armor: Average 8.5               │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 🎯 Recommended Plan: 150mm Artillery         │
│ ┌────────────────────────────────────────┐  │
│ │ Shells Required: 92                    │  │
│ │ Fire Time: 31 minutes (3 guns)         │  │
│ │ Crew Required: 12 people               │  │
│ │ Success Probability: 94%               │  │
│ │ Risk: Medium (exposed positions)       │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 📋 Alternative Plans:                        │
│ ├─ 120mm Artillery: 168 shells, 56 min      │
│ ├─ Satchel Charges: 24 satchels, 8 infantry │
│ └─ Battle Tanks: 4 tanks, 45 min            │
│                                              │
│ 📦 Resource Shopping List:                   │
│ ├─ 92× 150mm shells                          │
│ ├─ 2× Flatbed trucks (transport)             │
│ ├─ 12 artillery crew                         │
│ └─ 10× additional shells (reserve)           │
│                                              │
│ [📤 Export to Operation Plan]                │
│ [🎯 Plan Artillery Positions]                │
└──────────────────────────────────────────────┘
```

---

## 🎯 Artillery Position Calculator

**The Problem**:
- OP leaders manually search for artillery positions
- Trial and error with range circles
- Don't consider line-of-sight, safety, escape routes

**The Solution**: Ancient Geometry Algorithms

```typescript
/**
 * Artillery Position Calculator
 * Geometry and pathfinding from first principles
 * Zero dependencies, pure mathematics
 */

interface ArtilleryPosition {
  location: LatLng
  range: number // Distance to target
  lineOfSight: 'clear' | 'blocked' | 'partial'
  safetyRating: number // 0-100

  advantages: string[]
  disadvantages: string[]

  nearbyThreats: Threat[]
  escapeRoutes: Route[]
  spotterPosition?: LatLng
}

class ArtilleryCalculator {

  /**
   * Find optimal artillery positions
   * Ancient algorithm: Multi-criteria optimization
   */
  findOptimalPositions(
    target: LatLng,
    weapon: ArtilleryWeapon,
    constraints: PositionConstraints
  ): ArtilleryPosition[] {
    const candidates: ArtilleryPosition[] = []

    // Generate candidate positions
    // Search within weapon range around target
    const searchRadius = weapon.maxRange
    const positions = this.generateCandidatePositions(
      target,
      searchRadius,
      constraints.minRange
    )

    // Evaluate each position
    for (const pos of positions) {
      const evaluation = this.evaluatePosition(
        pos,
        target,
        weapon,
        constraints
      )

      if (evaluation.viable) {
        candidates.push(evaluation)
      }
    }

    // Sort by safety rating (highest first)
    return candidates.sort((a, b) =>
      b.safetyRating - a.safetyRating
    )
  }

  /**
   * Evaluate position safety
   * Factors: Cover, threats, escape routes
   */
  private evaluatePosition(
    position: LatLng,
    target: LatLng,
    weapon: ArtilleryWeapon,
    constraints: PositionConstraints
  ): ArtilleryPosition {
    let safetyRating = 100
    const advantages: string[] = []
    const disadvantages: string[] = []

    // Check range
    const range = this.calculateDistance(position, target)
    if (range > weapon.maxRange) {
      return { viable: false }
    }

    // Line of sight
    const los = this.checkLineOfSight(position, target)
    if (los === 'blocked') {
      disadvantages.push('Requires spotter (no LOS)')
      safetyRating -= 20
    } else {
      advantages.push('Direct line of sight')
    }

    // Check nearby enemy threats
    const threats = this.findNearbyThreats(
      position,
      constraints.threatMap
    )

    for (const threat of threats) {
      if (threat.type === 'storm_cannon') {
        disadvantages.push(`Storm Cannon @ ${threat.range}m`)
        safetyRating -= 40
      } else if (threat.type === 'counter_artillery') {
        disadvantages.push(`Enemy artillery @ ${threat.range}m`)
        safetyRating -= 30
      }
    }

    // Check for cover
    const cover = this.checkCover(position)
    if (cover.hasCover) {
      advantages.push(`Cover: ${cover.type}`)
      safetyRating += 15
    } else {
      disadvantages.push('Exposed position')
      safetyRating -= 15
    }

    // Check escape routes
    const escapeRoutes = this.findEscapeRoutes(position)
    if (escapeRoutes.length >= 2) {
      advantages.push(`${escapeRoutes.length} escape routes`)
      safetyRating += 10
    } else {
      disadvantages.push('Limited escape routes')
      safetyRating -= 10
    }

    return {
      location: position,
      range,
      lineOfSight: los,
      safetyRating: Math.max(0, Math.min(100, safetyRating)),
      advantages,
      disadvantages,
      nearbyThreats: threats,
      escapeRoutes
    }
  }

  /**
   * Line-of-sight ray tracing
   * Ancient algorithm: Bresenham's line algorithm
   */
  private checkLineOfSight(
    from: LatLng,
    to: LatLng
  ): 'clear' | 'blocked' | 'partial' {
    // Ray trace from artillery to target
    // Check for terrain/structure blocking

    // Simplified: Check if any structures in between
    const ray = this.bresenhamLine(from, to)

    for (const point of ray) {
      if (this.hasBlockingStructure(point)) {
        return 'blocked'
      }
    }

    return 'clear'
  }

  /**
   * Bresenham's line algorithm
   * Ancient algorithm from 1962, zero dependencies
   */
  private bresenhamLine(
    from: LatLng,
    to: LatLng
  ): LatLng[] {
    const points: LatLng[] = []

    // Convert to grid coordinates
    // ... Bresenham implementation

    return points
  }
}
```

**Artillery Planner UI**:
```
┌──────────────────────────────────────────────┐
│ 🎯 Artillery Position Planner                │
├──────────────────────────────────────────────┤
│                                              │
│ Target: Enemy BB @ F9                        │
│ Weapon: 150mm Field Artillery                │
│ Range: 300m max                              │
│                                              │
│ 🗺️ [Map showing range circle around target] │
│                                              │
│ ✅ Position A @ C8 (RECOMMENDED)             │
│ ┌────────────────────────────────────────┐  │
│ │ Range: 180m                            │  │
│ │ Line of Sight: CLEAR                   │  │
│ │ Safety: 85/100 🟢                      │  │
│ │                                        │  │
│ │ ✅ Behind friendly bunker (cover)      │  │
│ │ ✅ 2 escape routes to depot            │  │
│ │ ✅ Direct LOS to target                │  │
│ │ ⚠️  Partisan route 200m north          │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ ⚠️  Position B @ D9                          │
│ ┌────────────────────────────────────────┐  │
│ │ Range: 150m                            │  │
│ │ Safety: 40/100 🟡                      │  │
│ │                                        │  │
│ │ ✅ Close to target                     │  │
│ │ ❌ Exposed to enemy AT                 │  │
│ │ ❌ No cover available                  │  │
│ │ ❌ Single escape route                 │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ ✅ Position C @ B7 (BACKUP)                  │
│ ┌────────────────────────────────────────┐  │
│ │ Range: 240m                            │  │
│ │ Safety: 75/100 🟢                      │  │
│ │                                        │  │
│ │ ✅ Out of enemy range                  │  │
│ │ ✅ Forest cover                        │  │
│ │ ⚠️  Requires spotter (partial LOS)     │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ [📍 Mark Position A on Op Plan]              │
│ [📍 Mark Position C as Backup]               │
└──────────────────────────────────────────────┘
```

---

## 🚚 Logistics Route Planner

**The Problem**:
- Manual route planning is time-consuming
- Don't account for partisan activity
- No alternative route suggestions
- No travel time estimates

**The Solution**: Threat-Aware Pathfinding

```typescript
/**
 * Logistics Route Planner
 * A* pathfinding with dynamic threat weighting
 * Ancient algorithm from first principles
 */

interface Route {
  waypoints: LatLng[]
  distance: number // km
  travelTime: number // minutes
  threatLevel: 'safe' | 'caution' | 'danger'

  threats: ThreatZone[]
  alternatives: Route[]

  // Resource requirements
  fuelRequired: number
  escortRecommended: boolean
}

interface ThreatZone {
  location: LatLng
  type: 'partisan' | 'enemy_armor' | 'artillery_range'
  severity: number // 0-100
  lastSeen: timestamp
  confidence: number // 0-1
  expiresAt: timestamp
}

class LogisticsPlanner {

  /**
   * Find optimal route with threat awareness
   * Ancient algorithm: A* with custom heuristic
   */
  findOptimalRoute(
    start: LatLng,
    end: LatLng,
    preferences: RoutePreferences,
    threats: ThreatZone[]
  ): Route[] {
    // Generate multiple route options
    const routes: Route[] = []

    // 1. Shortest route (distance)
    routes.push(
      this.aStarPathfinding(start, end, 'distance', threats)
    )

    // 2. Safest route (avoid threats)
    routes.push(
      this.aStarPathfinding(start, end, 'safety', threats)
    )

    // 3. Fastest route (time)
    routes.push(
      this.aStarPathfinding(start, end, 'speed', threats)
    )

    // Remove duplicates and rank
    return this.rankRoutes(routes, preferences)
  }

  /**
   * A* pathfinding implementation
   * Zero dependencies, pure TypeScript
   */
  private aStarPathfinding(
    start: LatLng,
    goal: LatLng,
    optimization: 'distance' | 'safety' | 'speed',
    threats: ThreatZone[]
  ): Route {
    // Convert map to graph
    const graph = this.buildGraph()

    // Priority queue (min-heap)
    const openSet = new PriorityQueue<Node>()
    const closedSet = new Set<string>()

    // Initialize
    openSet.push({
      position: start,
      gScore: 0,
      fScore: this.heuristic(start, goal, optimization)
    })

    while (!openSet.isEmpty()) {
      const current = openSet.pop()

      if (this.isGoal(current.position, goal)) {
        return this.reconstructPath(current)
      }

      closedSet.add(current.id)

      // Explore neighbors
      for (const neighbor of this.getNeighbors(current)) {
        if (closedSet.has(neighbor.id)) continue

        // Calculate cost with threat weighting
        const moveCost = this.calculateMoveCost(
          current,
          neighbor,
          threats,
          optimization
        )

        const tentativeGScore = current.gScore + moveCost

        if (tentativeGScore < neighbor.gScore) {
          neighbor.gScore = tentativeGScore
          neighbor.fScore = tentativeGScore +
            this.heuristic(neighbor.position, goal, optimization)

          if (!openSet.contains(neighbor)) {
            openSet.push(neighbor)
          }
        }
      }
    }

    // No path found
    return null
  }

  /**
   * Calculate movement cost with threat awareness
   */
  private calculateMoveCost(
    from: Node,
    to: Node,
    threats: ThreatZone[],
    optimization: string
  ): number {
    // Base cost: Euclidean distance
    let cost = this.distance(from.position, to.position)

    if (optimization === 'safety') {
      // Check if route segment intersects threat zones
      for (const threat of threats) {
        if (this.segmentIntersectsThreat(from, to, threat)) {
          // Penalty based on threat severity
          cost *= (1 + threat.severity / 100)

          // Expired threats have lower penalty
          if (Date.now() > threat.expiresAt) {
            cost *= 0.5
          }
        }
      }
    }

    // Road bonus (faster travel)
    if (this.isRoad(from, to)) {
      cost *= 0.7
    }

    return cost
  }

  /**
   * Heuristic for A*
   * Admissible heuristic: Never overestimates
   */
  private heuristic(
    from: LatLng,
    to: LatLng,
    optimization: string
  ): number {
    // Straight-line distance (admissible)
    return this.distance(from, to)
  }

  /**
   * Dynamic rerouting
   * Called when new threat detected
   */
  rerouteOnThreat(
    currentRoute: Route,
    newThreat: ThreatZone
  ): Route | null {
    // Check if current route affected
    if (!this.routeAffectedByThreat(currentRoute, newThreat)) {
      return null // No need to reroute
    }

    // Calculate new route avoiding threat
    const newRoute = this.findOptimalRoute(
      currentRoute.currentPosition,
      currentRoute.destination,
      { prioritize: 'safety' },
      [...currentRoute.threats, newThreat]
    )

    return newRoute[0] // Return safest
  }
}
```

**Logistics Planner UI**:
```
┌──────────────────────────────────────────────┐
│ 🚚 Logistics Route Planner                   │
├──────────────────────────────────────────────┤
│                                              │
│ From: Supply Depot @ D4                      │
│ To: Frontline Objective @ F9                 │
│                                              │
│ 🗺️ [Map showing 3 routes]                   │
│                                              │
│ ✅ Route A (SAFEST) 🟢                       │
│ ┌────────────────────────────────────────┐  │
│ │ Distance: 4.8 km                       │  │
│ │ Travel Time: 8 minutes                 │  │
│ │ Threat Level: SAFE                     │  │
│ │                                        │  │
│ │ ✅ Avoids partisan zone @ E5-E7        │  │
│ │ ✅ Uses northern road (faster)         │  │
│ │ ⚠️  +2.3km vs direct route             │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ ⚠️  Route B (DIRECT) 🟡                      │
│ ┌────────────────────────────────────────┐  │
│ │ Distance: 2.5 km                       │  │
│ │ Travel Time: 4 minutes                 │  │
│ │ Threat Level: CAUTION                  │  │
│ │                                        │  │
│ │ ✅ Shortest distance                   │  │
│ │ ❌ Partisan activity @ E5-E7 (15min)   │  │
│ │ ❌ Recommend: Clear partisans first    │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ ❌ Route C (FASTEST) 🔴                      │
│ ┌────────────────────────────────────────┐  │
│ │ Distance: 3.1 km                       │  │
│ │ Travel Time: 3 minutes                 │  │
│ │ Threat Level: DANGER                   │  │
│ │                                        │  │
│ │ ✅ Highway (very fast)                 │  │
│ │ ❌ Enemy artillery range @ F2-F4       │  │
│ │ ❌ Not recommended                     │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 💡 Suggestion: Assign Squad Charlie to      │
│    clear partisans @ E5-E7, then use Route B│
│                                              │
│ [📍 Mark Route A on Op Plan]                 │
│ [🎯 Create Task: Clear E5-E7]                │
└──────────────────────────────────────────────┘
```

---

## 👥 Squad Task Management

**The Problem**:
- Manual task assignment via Discord
- No dependency tracking
- Hard to visualize who's doing what
- No timeline coordination

**The Solution**: Dependency-Aware Task System

```typescript
/**
 * Squad Task Management
 * Graph theory for dependency resolution
 * Ancient algorithm: Topological sort
 */

interface Squad {
  id: string
  name: string // Alpha, Bravo, Charlie
  leader: User
  members: User[]
  role: 'infantry' | 'armor' | 'artillery' | 'logistics'

  // Current state
  status: 'staging' | 'en_route' | 'engaged' | 'complete'
  position?: LatLng
  casualties?: number
  ammoStatus?: number // 0-100%
}

interface Task {
  id: string
  objective: Objective
  assignedSquad: Squad

  // Dependencies
  dependencies: Task[] // Must complete these first
  dependents: Task[] // These wait for this

  // Timing
  startTime: 'H-15' | 'H+0' | 'H+30' | timestamp
  estimatedDuration: number // minutes

  // Status
  status: 'pending' | 'in_progress' | 'completed' | 'blocked'
  completionTime?: timestamp
}

class TaskManager {

  /**
   * Validate task dependencies
   * Detect circular dependencies
   * Ancient algorithm: Topological sort
   */
  validateTasks(tasks: Task[]): ValidationResult {
    // Build dependency graph
    const graph = this.buildDependencyGraph(tasks)

    // Topological sort to detect cycles
    try {
      const sorted = this.topologicalSort(graph)
      return {
        valid: true,
        executionOrder: sorted
      }
    } catch (e) {
      return {
        valid: false,
        error: 'Circular dependency detected',
        problematicTasks: e.cycle
      }
    }
  }

  /**
   * Topological sort
   * Zero dependencies, pure graph theory
   */
  private topologicalSort(graph: Graph): Task[] {
    const sorted: Task[] = []
    const visited = new Set<string>()
    const recursionStack = new Set<string>()

    const visit = (taskId: string) => {
      if (recursionStack.has(taskId)) {
        throw new CyclicDependencyError(taskId)
      }

      if (visited.has(taskId)) {
        return
      }

      recursionStack.add(taskId)

      const dependencies = graph.getDependencies(taskId)
      for (const dep of dependencies) {
        visit(dep)
      }

      recursionStack.delete(taskId)
      visited.add(taskId)
      sorted.push(graph.getTask(taskId))
    }

    for (const task of graph.getAllTasks()) {
      visit(task.id)
    }

    return sorted.reverse()
  }

  /**
   * Calculate critical path
   * Identify bottlenecks
   */
  calculateCriticalPath(tasks: Task[]): CriticalPath {
    // Ancient algorithm: Critical Path Method (CPM)
    // Used in project management since 1950s

    const sorted = this.topologicalSort(this.buildGraph(tasks))

    // Forward pass: Calculate earliest start times
    const earliestStart = new Map<string, number>()
    for (const task of sorted) {
      let maxDep = 0
      for (const dep of task.dependencies) {
        maxDep = Math.max(
          maxDep,
          earliestStart.get(dep.id) + dep.estimatedDuration
        )
      }
      earliestStart.set(task.id, maxDep)
    }

    // Backward pass: Calculate latest start times
    const latestStart = new Map<string, number>()
    const projectDuration = Math.max(...earliestStart.values())

    for (const task of sorted.reverse()) {
      if (task.dependents.length === 0) {
        latestStart.set(task.id, projectDuration - task.estimatedDuration)
      } else {
        let minDependent = Infinity
        for (const dep of task.dependents) {
          minDependent = Math.min(
            minDependent,
            latestStart.get(dep.id)
          )
        }
        latestStart.set(task.id, minDependent - task.estimatedDuration)
      }
    }

    // Identify critical tasks (zero slack)
    const criticalTasks = sorted.filter(task =>
      earliestStart.get(task.id) === latestStart.get(task.id)
    )

    return {
      criticalTasks,
      projectDuration,
      bottlenecks: this.identifyBottlenecks(criticalTasks)
    }
  }

  /**
   * Auto-assign tasks to squads
   * Optimization problem
   */
  autoAssignTasks(
    tasks: Task[],
    squads: Squad[]
  ): Assignment[] {
    // Ancient algorithm: Hungarian algorithm
    // Or greedy heuristic for simplicity

    const assignments: Assignment[] = []
    const availableSquads = [...squads]

    // Sort tasks by priority
    const sortedTasks = this.sortByPriority(tasks)

    for (const task of sortedTasks) {
      // Find best squad for this task
      const bestSquad = this.findBestSquad(
        task,
        availableSquads
      )

      if (bestSquad) {
        assignments.push({
          task,
          squad: bestSquad
        })

        // Mark squad as busy if parallel tasks not allowed
        if (!task.allowParallel) {
          availableSquads = availableSquads.filter(
            s => s.id !== bestSquad.id
          )
        }
      }
    }

    return assignments
  }
}
```

**Squad Task UI**:
```
┌──────────────────────────────────────────────┐
│ 👥 Squad Task Management                     │
├──────────────────────────────────────────────┤
│                                              │
│ Operation Timeline (H-Hour: 20:00)           │
│ ├─ H-15: Artillery setup                     │
│ ├─ H+0: Infantry assault begins              │
│ ├─ H+15: Armor support                       │
│ └─ H+30: Consolidation                       │
│                                              │
│ Squad Alpha (Infantry - 12 members) 🟢       │
│ ┌────────────────────────────────────────┐  │
│ │ ✓ COMPLETED: Secure Position E8        │  │
│ │ ⏳ IN PROGRESS: Assault Enemy BB F9    │  │
│ │ ☐ PENDING: Clear garrison structures   │  │
│ │   └─ Waits for: Artillery prep (Delta) │  │
│ │                                        │  │
│ │ Status: Engaged @ F9                   │  │
│ │ Casualties: 2 KIA, 3 WIA               │  │
│ │ Ammo: 65%                              │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ Squad Bravo (Armor - 4 tanks) 🟡             │
│ ┌────────────────────────────────────────┐  │
│ │ ⏳ IN PROGRESS: Stage at D4            │  │
│ │ ☐ HOLD: Assault when artillery done    │  │
│ │   └─ Waits for: Squad Delta (H+0)     │  │
│ │                                        │  │
│ │ Status: Staging                        │  │
│ │ Fuel: 80%                              │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ Squad Charlie (Infantry - 10 members) 🟢     │
│ ┌────────────────────────────────────────┐  │
│ │ ✓ COMPLETED: Clear partisans @ E5-E7   │  │
│ │ ☐ PENDING: Provide flank security      │  │
│ │   └─ Starts: H+15                      │  │
│ │                                        │  │
│ │ Status: Complete, resting              │  │
│ │ Casualties: 1 WIA                      │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ Squad Delta (Artillery - 12 crew) 🟡         │
│ ┌────────────────────────────────────────┐  │
│ │ ⏳ IN PROGRESS: Fire on target F9      │  │
│ │   Progress: 52/92 shells (57%)         │  │
│ │   ETA Complete: 18 minutes             │  │
│ │                                        │  │
│ │ Status: Firing from C8                 │  │
│ │ ⚠️  Under Storm Cannon threat          │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 📊 Operation Progress:                       │
│ ├─ Phase 1 (Prep): 85% complete              │
│ ├─ Phase 2 (Assault): 40% complete           │
│ └─ Estimated completion: H+47 (20:47)        │
│                                              │
│ ⚠️  Critical Path: Squad Delta → Squad Alpha │
│    Artillery must finish before infantry can │
│    clear garrisons safely.                   │
│                                              │
│ [🎯 Reassign Task] [➕ Add Task]             │
└──────────────────────────────────────────────┘
```

---

## 📡 Intel Management System

**The Problem**:
- Intel shared via voice only
- Hard to track what's confirmed vs rumor
- Intel goes stale but still shown
- No central tracking system

**The Solution**: Structured Intel Feed with Confidence Scoring

```typescript
/**
 * Intel Management System
 * NLP parsing + confidence scoring
 * Zero external NLP libraries, rule-based
 */

interface IntelReport {
  id: string
  timestamp: timestamp

  // Classification
  type: 'structure' | 'partisan' | 'reinforcement' | 'casualty'
  priority: 'critical' | 'high' | 'medium' | 'low'

  // Content
  location: LatLng
  description: string
  originalMessage: string // Voice/text from user

  // Validation
  source: User | 'scout' | 'drone'
  confidence: number // 0-100
  verified: boolean

  // Lifecycle
  expiresAt: timestamp
  supersededBy?: IntelReport
}

class IntelManager {

  /**
   * Parse intel from natural language
   * Rule-based NLP (zero dependencies)
   */
  parseIntelReport(message: string): ParsedIntel {
    // Example: "Enemy bunker at E5 with 2 AT garrisons"

    const parsed: ParsedIntel = {
      confidence: 50 // Base confidence
    }

    // Extract location
    const locationMatch = message.match(/at ([A-Z]\d+)/i)
    if (locationMatch) {
      parsed.location = this.parseGridLocation(locationMatch[1])
      parsed.confidence += 20
    }

    // Extract structure type
    const structureTypes = [
      'bunker', 'garrison', 'storm cannon', 'artillery'
    ]
    for (const type of structureTypes) {
      if (message.toLowerCase().includes(type)) {
        parsed.structureType = type
        parsed.confidence += 15
      }
    }

    // Extract quantity
    const quantityMatch = message.match(/(\d+)\s*(x\s*)?(\w+)/i)
    if (quantityMatch) {
      parsed.quantity = parseInt(quantityMatch[1])
      parsed.confidence += 10
    }

    // Determine priority
    if (message.includes('storm cannon') || message.includes('critical')) {
      parsed.priority = 'critical'
      parsed.confidence += 10
    }

    return parsed
  }

  /**
   * Multi-source verification
   * Bayesian updating of confidence
   */
  verifyIntel(
    report: IntelReport,
    additionalReports: IntelReport[]
  ): VerificationResult {
    // Ancient algorithm: Bayesian inference

    let confidence = report.confidence

    // Each additional report increases confidence
    for (const additional of additionalReports) {
      if (this.reportsMatch(report, additional)) {
        // Bayesian update
        const priorOdds = confidence / (100 - confidence)
        const likelihoodRatio = 2.0 // Two sources agree
        const posteriorOdds = priorOdds * likelihoodRatio
        confidence = (posteriorOdds / (1 + posteriorOdds)) * 100
      }
    }

    // Cap at 95% (never 100% certain)
    confidence = Math.min(95, confidence)

    return {
      verified: confidence >= 80,
      confidence,
      sourceCount: additionalReports.length + 1
    }
  }

  /**
   * Intel expiration
   * Decay confidence over time
   */
  updateIntelFreshness(reports: IntelReport[]): void {
    const now = Date.now()

    for (const report of reports) {
      const ageMinutes = (now - report.timestamp) / 60000

      // Decay confidence based on type
      let decayRate: number

      switch (report.type) {
        case 'partisan':
          decayRate = 5 // 5% per minute (fast moving)
          break
        case 'structure':
          decayRate = 0.5 // 0.5% per minute (static)
          break
        case 'reinforcement':
          decayRate = 10 // 10% per minute (very dynamic)
          break
      }

      report.confidence = Math.max(
        0,
        report.confidence - (ageMinutes * decayRate)
      )

      // Mark expired if confidence drops below threshold
      if (report.confidence < 20) {
        report.expired = true
      }
    }
  }
}
```

**Intel Feed UI**:
```
┌──────────────────────────────────────────────┐
│ 🧠 Tactical Intelligence Feed                │
├──────────────────────────────────────────────┤
│                                              │
│ [🎤 Voice Report] [✍️ Text Report]           │
│                                              │
│ 🔴 CRITICAL (2 minutes ago) 95% ✓           │
│ ┌────────────────────────────────────────┐  │
│ │ Storm Cannon @ G2 firing on C8         │  │
│ │ Source: Squad Delta                    │  │
│ │ Verified by: Scout Team                │  │
│ │ Action: Artillery relocating to B7     │  │
│ │ [📍 View on Map] [✓ Confirm]           │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 🟡 HIGH (15 minutes ago) 85% ✓              │
│ ┌────────────────────────────────────────┐  │
│ │ Enemy reinforcements @ G3              │  │
│ │ Estimate: 20+ infantry, 2 tanks        │  │
│ │ Source: Alpha Squad                    │  │
│ │ Trending: Moving toward F9             │  │
│ │ [📍 View on Map] [🎯 Create Task]      │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 🟢 MEDIUM (1 hour ago) 40% ⏳               │
│ ┌────────────────────────────────────────┐  │
│ │ Partisan activity @ E5-E7              │  │
│ │ Source: Logistics report               │  │
│ │ Status: Stale (need update)            │  │
│ │ Action: Squad Charlie cleared zone     │  │
│ │ [🗑️ Mark Outdated] [🔄 Request Update]│  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 🟢 LOW (2 hours ago) 70% ✓                  │
│ ┌────────────────────────────────────────┐  │
│ │ Enemy concrete bunker @ F9             │  │
│ │ Layout: 3 bunkers, 5 garrisons         │  │
│ │ Source: Recon drone                    │  │
│ │ Status: Confirmed, under assault       │  │
│ │ [📷 View Screenshot] [✓ Verified]      │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ 📊 Intel Summary:                            │
│ ├─ 12 active reports                         │
│ ├─ 7 verified (>80% confidence)              │
│ ├─ 3 need verification                       │
│ └─ 2 expired (marked stale)                  │
│                                              │
│ [🔍 Filter] [📥 Export] [🗺️ Map View]       │
└──────────────────────────────────────────────┘
```

---

## 🔄 Real-Time Collaboration

**WebSocket Protocol** (Custom, Lightweight):

```typescript
/**
 * Real-Time Sync Protocol
 * Custom binary protocol for bandwidth optimization
 * Zero external WebSocket libraries beyond native
 */

interface SyncMessage {
  type: 'cursor' | 'drawing' | 'status' | 'intel' | 'ping'
  timestamp: number
  userId: string
  data: any
}

class RealTimeSync {
  private ws: WebSocket
  private cursors = new Map<string, CursorPosition>()

  /**
   * Connect to operation sync channel
   */
  connect(operationId: string): void {
    this.ws = new WebSocket(
      `wss://api.foxhole-ops.com/sync/${operationId}`
    )

    this.ws.binaryType = 'arraybuffer'

    this.ws.onmessage = (event) => {
      this.handleMessage(event.data)
    }
  }

  /**
   * Send cursor position (throttled)
   */
  sendCursorPosition = throttle((lat: number, lng: number) => {
    const message: SyncMessage = {
      type: 'cursor',
      timestamp: Date.now(),
      userId: this.userId,
      data: { lat, lng }
    }

    // Send as binary for efficiency
    this.ws.send(this.encode(message))
  }, 100) // Max 10 updates per second

  /**
   * Encode message to binary
   * Bandwidth optimization
   */
  private encode(message: SyncMessage): ArrayBuffer {
    // Custom binary protocol
    // 1 byte: message type
    // 8 bytes: timestamp
    // 16 bytes: userId (UUID)
    // N bytes: data (varies by type)

    const buffer = new ArrayBuffer(1024)
    const view = new DataView(buffer)

    let offset = 0

    // Type
    view.setUint8(offset, this.getTypeCode(message.type))
    offset += 1

    // Timestamp
    view.setBigUint64(offset, BigInt(message.timestamp))
    offset += 8

    // UserId (simplified, use UUID bytes)
    // ... encode userId

    // Data (JSON for now, could optimize further)
    const dataJson = JSON.stringify(message.data)
    const dataBytes = new TextEncoder().encode(dataJson)

    return buffer.slice(0, offset + dataBytes.length)
  }

  /**
   * Differential sync for drawings
   * Only send changes, not full state
   */
  syncDrawing(drawing: DrawingGeometry): void {
    // Calculate diff from previous state
    const diff = this.calculateDiff(
      this.previousDrawingState,
      drawing
    )

    if (diff.hasChanges) {
      this.send({
        type: 'drawing',
        data: diff
      })

      this.previousDrawingState = drawing
    }
  }
}
```

**Collaboration Features**:
- Live cursor positions (throttled to 10 Hz)
- Real-time drawing sync (differential updates)
- Squad status updates (push notifications)
- Intel feed updates (priority queue)
- Ping system (attention markers)
- Voice note annotations

---

## 🤖 Decision Support AI

**Probabilistic Planning Assistant**:

```typescript
/**
 * Tactical Decision Support
 * Bayesian inference for probability estimation
 * No ML frameworks, pure probability theory
 */

class TacticalAdvisor {

  /**
   * Assess operation success probability
   * Ancient algorithm: Bayesian network
   */
  predictSuccess(plan: OperationPlan): Probability {
    // Factors affecting success
    const factors = [
      this.assessForceRatio(plan),
      this.assessResourceSufficiency(plan),
      this.assessTimingQuality(plan),
      this.assessCoordination(plan),
      this.assessIntelQuality(plan)
    ]

    // Bayesian combination
    let probability = 0.5 // Prior: 50%

    for (const factor of factors) {
      probability = this.bayesianUpdate(
        probability,
        factor.likelihood,
        factor.evidence
      )
    }

    return {
      value: probability,
      confidence: this.calculateConfidence(factors),
      factors: factors.map(f => ({
        name: f.name,
        impact: f.impact,
        recommendation: f.recommendation
      }))
    }
  }

  /**
   * Identify risks in operation plan
   */
  identifyRisks(plan: OperationPlan): Risk[] {
    const risks: Risk[] = []

    // Check for common failure patterns

    // 1. Insufficient reserves
    if (plan.resources.reserve < 0.15) {
      risks.push({
        type: 'resource',
        severity: 'high',
        description: 'Less than 15% ammo reserve',
        recommendation: 'Increase shells by 20%',
        impact: 0.25 // Reduces success by 25%
      })
    }

    // 2. Single point of failure
    if (plan.criticalPath.length === 1) {
      risks.push({
        type: 'coordination',
        severity: 'medium',
        description: 'No backup for critical task',
        recommendation: 'Add contingency plan',
        impact: 0.15
      })
    }

    // 3. Artillery exposure
    const artyPositions = plan.artillery.positions
    for (const pos of artyPositions) {
      if (pos.safetyRating < 60) {
        risks.push({
          type: 'tactical',
          severity: 'high',
          description: 'Artillery position exposed',
          recommendation: 'Use backup position @ ' + pos.backup,
          impact: 0.20
        })
      }
    }

    // More risk checks...

    return risks.sort((a, b) => b.impact - a.impact)
  }

  /**
   * Suggest improvements
   */
  suggestImprovements(plan: OperationPlan): Suggestion[] {
    const suggestions: Suggestion[] = []

    // Historical pattern matching
    const similarOps = this.findSimilarOperations(plan)

    for (const op of similarOps) {
      if (op.successful && op.differsFrom(plan)) {
        suggestions.push({
          type: 'historical',
          description: `Similar op succeeded by ${op.keyDifference}`,
          improvement: op.suggestion,
          evidenceStrength: op.similarity
        })
      }
    }

    // Optimization suggestions
    // φ-ratio force distribution
    const forceDistribution = this.analyzeForceDistribution(plan)
    if (!this.isGoldenRatio(forceDistribution)) {
      suggestions.push({
        type: 'optimization',
        description: 'Force distribution not optimal',
        improvement: 'Redistribute squads using φ-ratio',
        expectedImprovement: 0.12
      })
    }

    return suggestions
  }

  /**
   * Historical learning
   * Local-only, privacy-first
   */
  learnFromOutcome(
    operation: Operation,
    outcome: Outcome
  ): void {
    // Store outcome locally
    const record: HistoricalRecord = {
      plan: this.sanitize(operation.plan),
      outcome: outcome.result,
      factors: outcome.factors,
      timestamp: Date.now()
    }

    // Update local database
    this.historyDB.add(record)

    // Update probability models
    this.updateModels(record)

    // Opt-in: Share anonymized data
    if (operation.shareForLearning) {
      this.shareAnonymized(record)
    }
  }
}
```

**AI Advisor UI**:
```
┌──────────────────────────────────────────────┐
│ 🤖 Tactical Advisor                          │
├──────────────────────────────────────────────┤
│                                              │
│ Operation: "Westgate Push"                   │
│ Success Probability: 67% 🟡                  │
│                                              │
│ 📊 Analysis:                                 │
│ ├─ Force Ratio: 1.8:1 (Good) ✓              │
│ ├─ Resources: Sufficient ✓                   │
│ ├─ Timing: Optimal (evening attack) ✓       │
│ ├─ Coordination: Complex dependencies ⚠️     │
│ └─ Intel: Good quality ✓                     │
│                                              │
│ ⚠️  Identified Risks:                        │
│ 1. [HIGH] Artillery exposed to SC            │
│    └─ Recommendation: Use backup position    │
│    └─ Impact: -20% success if not addressed  │
│                                              │
│ 2. [MEDIUM] Single critical path             │
│    └─ Recommendation: Add contingency        │
│    └─ Impact: -15% if primary fails          │
│                                              │
│ 3. [LOW] Limited reserves (12%)              │
│    └─ Recommendation: +15 shells             │
│    └─ Impact: -8% if ammo runs out           │
│                                              │
│ 💡 Suggestions:                              │
│ 1. Historical: Similar op (3 weeks ago)      │
│    succeeded by using 2 artillery positions  │
│    simultaneously.                           │
│    [📋 View Historical Op] [✓ Apply]         │
│                                              │
│ 2. Optimization: Redistribute squads using   │
│    φ-ratio (62% assault, 38% support)        │
│    Expected improvement: +12% success        │
│    [🔄 Auto-Redistribute]                    │
│                                              │
│ 3. Timing: Attack 30min later (20:30)        │
│    for better darkness cover.                │
│    Historical success rate: 78% vs 67%       │
│    [⏰ Adjust Timeline]                       │
│                                              │
│ [✓ Accept Suggestions] [🔧 Customize]        │
└──────────────────────────────────────────────┘
```

---

## 📚 Template System

**Operation Playbooks**:

```typescript
interface OperationTemplate {
  id: string
  name: string
  category: 'bunker_assault' | 'bridge_defense' | 'partisan_raid'
  scale: 'quick' | 'squad' | 'regiment'

  // Metadata
  author: User
  timesUsed: number
  successRate: number
  avgDuration: number
  lastUsed: timestamp

  // Template structure
  objectives: ObjectiveTemplate[]
  squads: SquadTemplate[]
  resources: ResourceTemplate[]
  timeline: PhaseTemplate[]

  // Customization
  variables: TemplateVariable[]
  notes: string
}

interface TemplateVariable {
  name: string
  type: 'location' | 'number' | 'squad_count' | 'resource'
  description: string
  defaultValue?: any
  required: boolean
}

class TemplateManager {

  /**
   * Apply template to new operation
   * User customizes variables
   */
  applyTemplate(
    template: OperationTemplate,
    customization: Record<string, any>
  ): Operation {
    // Clone template
    const operation = this.cloneTemplate(template)

    // Apply customizations
    for (const [key, value] of Object.entries(customization)) {
      this.applyVariable(operation, key, value)
    }

    // Validate
    if (!this.validate(operation)) {
      throw new Error('Invalid customization')
    }

    return operation
  }

  /**
   * Save successful operation as template
   */
  saveAsTemplate(
    operation: Operation,
    outcome: Outcome
  ): OperationTemplate {
    // Extract template structure
    const template: OperationTemplate = {
      id: generateId(),
      name: operation.name + ' Template',
      category: this.categorize(operation),
      scale: operation.mode,

      // Copy structure, replace specifics with variables
      objectives: this.extractObjectiveTemplates(operation),
      squads: this.extractSquadTemplates(operation),
      resources: this.extractResourceTemplates(operation),
      timeline: this.extractTimelineTemplates(operation),

      // Generate variables
      variables: this.generateVariables(operation),

      // Metadata
      author: operation.createdBy,
      timesUsed: 1,
      successRate: outcome.successful ? 1.0 : 0.0,
      avgDuration: operation.actualDuration,
      lastUsed: Date.now()
    }

    return template
  }

  /**
   * Template marketplace
   * Opt-in sharing with community
   */
  shareTemplate(
    template: OperationTemplate,
    visibility: 'private' | 'regiment' | 'public'
  ): void {
    // Anonymize sensitive data
    const shared = this.anonymize(template)

    // Upload to template store
    this.templateStore.upload(shared, visibility)

    // Award reputation points
    this.reputationSystem.award(template.author, 10)
  }
}
```

**Built-In Templates**:

1. **Partisan Raid Template** (Quick/Squad)
   - 3-10 people
   - Hit logi convoy or partisan harass
   - 15-30 minutes

2. **Bridge Defense Template** (Squad)
   - 10-30 people
   - Hold critical bridge against push
   - 30-120 minutes

3. **Bunker Base Assault Template** (Regiment)
   - 30-80 people
   - Assault concrete bunker base
   - 45-90 minutes
   - Includes artillery, infantry, armor coordination

4. **Town Siege Template** (Regiment)
   - 80+ people
   - Siege and capture town hall
   - 2-6 hours

**Template UI**:
```
┌──────────────────────────────────────────────┐
│ 📚 Operation Templates                       │
├──────────────────────────────────────────────┤
│                                              │
│ [🔍 Search] [➕ New] [📥 Import]             │
│                                              │
│ ⭐ Bunker Base Assault v3                    │
│ ┌────────────────────────────────────────┐  │
│ │ Category: Bunker Assault               │  │
│ │ Scale: Regiment (30-80 people)         │  │
│ │ Success Rate: 78% (23 uses)            │  │
│ │ Avg Duration: 67 minutes               │  │
│ │                                        │  │
│ │ Includes:                              │  │
│ │ ✓ Bunker assault planner               │  │
│ │ ✓ Artillery position calc              │  │
│ │ ✓ 4-squad coordination                 │  │
│ │ ✓ Logistics routing                    │  │
│ │ ✓ Contingency plans                    │  │
│ │                                        │  │
│ │ Customizable:                          │  │
│ │ • Target location                      │  │
│ │ • Number of squads                     │  │
│ │ • Artillery type                       │  │
│ │ • H-Hour timing                        │  │
│ │                                        │  │
│ │ [▶️ Use Template] [👁️ Preview]         │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ Bridge Defense v2                            │
│ Town Siege Standard                          │
│ Partisan Raid Quick                          │
│ ... [Show More]                              │
│                                              │
│ 🌍 Community Templates (Public):             │
│ │                                            │
│ │ "Urban Combat Doctrine" by [11e] CmdrX    │
│ │ ⭐⭐⭐⭐⭐ (127 uses, 82% success)           │
│ │ [👁️ Preview] [📥 Import]                  │
│ │                                            │
│ │ "Fast Artillery Strike" by [WNS] LeaderY  │
│ │ ⭐⭐⭐⭐ (45 uses, 71% success)             │
│ │ [👁️ Preview] [📥 Import]                  │
│ └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

---

## 🏛️ Ancient Algorithms Library

**Zero-Dependency Implementations**:

```
src/lib/ancient-algorithms/
├── combat-math.ts
│   ├── damageCalculation()
│   ├── armorReduction()
│   ├── shellsRequired()
│   └── timeEstimation()
│
├── geometry.ts
│   ├── distance() // Haversine formula
│   ├── bearing() // Great circle bearing
│   ├── pointInPolygon() // Ray casting
│   ├── lineIntersection() // Line segment intersection
│   ├── bresenhamLine() // Ray tracing for LOS
│   └── goldenRatioPoint() // φ-ratio calculations
│
├── pathfinding.ts
│   ├── aStarPathfinding() // A* implementation
│   ├── dijkstra() // Dijkstra's algorithm
│   ├── heuristic() // Admissible heuristic
│   └── reconstructPath() // Backtrack optimal path
│
├── graph-theory.ts
│   ├── topologicalSort() // Dependency ordering
│   ├── detectCycles() // Circular dependency detection
│   ├── criticalPathMethod() // CPM for scheduling
│   ├── findBottlenecks() // Critical resource identification
│   └── minimumSpanningTree() // Optimize connections
│
├── probability.ts
│   ├── bayesianUpdate() // Bayesian inference
│   ├── likelihoodRatio() // Evidence weighing
│   ├── confidenceInterval() // Uncertainty quantification
│   └── monteCarlo() // Monte Carlo simulation
│
├── optimization.ts
│   ├── linearProgramming() // Resource allocation
│   ├── hungarianAlgorithm() // Task assignment
│   ├── greedyHeuristic() // Fast approximation
│   └── phiOptimization() // Golden ratio optimization
│
└── fibonacci-scaling.ts
    ├── fibonacciSequence() // Generate sequence
    ├── goldenRatio() // φ = 1.618...
    ├── fibonacciSpacing() // UI spacing
    └── phiProportions() // Visual harmony

// All from first principles
// All tested with property-based testing
// All mathematically verified
```

**Testing Philosophy**:

```typescript
// Property-based testing for mathematical correctness

describe('Ancient Algorithms', () => {
  describe('Combat Math', () => {
    it('damage >= 0 and <= weapon damage', () => {
      fc.assert(
        fc.property(
          fc.integer(0, 20), // armor
          fc.integer(0, 30), // AP
          fc.integer(100, 1000), // damage
          (armor, ap, damage) => {
            const effective = calculateEffectiveDamage(
              damage, ap, armor
            )

            expect(effective).toBeGreaterThanOrEqual(0)
            expect(effective).toBeLessThanOrEqual(damage)
          }
        )
      )
    })

    it('more shells required for higher HP', () => {
      fc.assert(
        fc.property(
          fc.integer(1000, 20000), // HP
          (hp) => {
            const weapon = { damage: 500, ap: 15 }
            const structure = { health: hp, armor: 10 }

            const shells1 = calculateShells(structure, weapon)
            structure.health *= 2
            const shells2 = calculateShells(structure, weapon)

            expect(shells2).toBeGreaterThan(shells1)
          }
        )
      )
    })
  })

  describe('Pathfinding', () => {
    it('A* finds optimal path', () => {
      const graph = generateRandomGraph(100)
      const start = graph.nodes[0]
      const goal = graph.nodes[99]

      const astarPath = aStarPathfinding(start, goal, graph)
      const dijkstraPath = dijkstra(start, goal, graph)

      // A* should find same cost as Dijkstra
      expect(astarPath.cost).toBe(dijkstraPath.cost)

      // But should explore fewer nodes
      expect(astarPath.nodesExplored).toBeLessThan(
        dijkstraPath.nodesExplored
      )
    })
  })

  describe('φ-Ratio', () => {
    it('golden ratio converges to φ', () => {
      const phi = goldenRatio(100) // 100 iterations

      expect(phi).toBeCloseTo(1.618033988749895, 10)
    })

    it('fibonacci ratios approach φ', () => {
      const fib = fibonacciSequence(20)

      for (let i = 2; i < fib.length; i++) {
        const ratio = fib[i] / fib[i-1]

        if (i > 10) {
          // Later ratios very close to φ
          expect(ratio).toBeCloseTo(PHI, 3)
        }
      }
    })
  })
})
```

---

## 🏗️ Technical Architecture

### Frontend Stack

```typescript
// Core Framework
Next.js 15 (App Router)
React 19
TypeScript 5.3+

// Styling
TailwindCSS 4.0
φ-ratio design system
Framer Motion (animations)

// Map
Leaflet 1.9+
React-Leaflet 5.0+
Leaflet.Geoman (drawing)

// State Management
Zustand (lightweight global state)
React Query (server state)
IndexedDB (offline storage)

// Real-Time
Native WebSockets
Custom binary protocol
IndexedDB sync queue

// Testing
Jest (unit tests)
React Testing Library (components)
Playwright (e2e)
Vitest (algorithm validation)
MSW (API mocking)
```

### Backend Stack

```typescript
// API
Next.js API Routes
tRPC (type-safe APIs)

// Database
PostgreSQL 15+ (primary)
Prisma ORM
Redis (caching)

// Real-Time
WebSocket server (custom)
Redis Pub/Sub (scaling)

// Authentication
NextAuth.js
Discord OAuth

// Infrastructure
Vercel (frontend hosting)
Railway (database)
Cloudflare (CDN, DDoS protection)
```

### Database Schema

```sql
-- Operations
operations {
  id: UUID PRIMARY KEY
  name: VARCHAR(255)
  mode: ENUM('quick', 'squad', 'regiment')
  scheduled_at: TIMESTAMP
  status: ENUM('planning', 'active', 'completed')
  created_by: UUID REFERENCES users(id)
  created_at: TIMESTAMP
  updated_at: TIMESTAMP
}

-- Bunker structures (for assault planning)
bunker_layouts {
  id: UUID PRIMARY KEY
  operation_id: UUID REFERENCES operations(id)
  structures: JSONB -- Array of placed structures
  intel_timestamp: TIMESTAMP
  intel_confidence: INTEGER -- 0-100
}

-- Squads
squads {
  id: UUID PRIMARY KEY
  operation_id: UUID REFERENCES operations(id)
  name: VARCHAR(50) -- Alpha, Bravo, etc
  leader_id: UUID REFERENCES users(id)
  role: ENUM('infantry', 'armor', 'artillery', 'logistics')
  status: ENUM('staging', 'en_route', 'engaged', 'complete')
  position_lat: DECIMAL(10, 7)
  position_lng: DECIMAL(10, 7)
}

-- Tasks
tasks {
  id: UUID PRIMARY KEY
  operation_id: UUID REFERENCES operations(id)
  squad_id: UUID REFERENCES squads(id)
  objective_id: UUID -- Reference to objective in JSONB
  status: ENUM('pending', 'in_progress', 'completed', 'blocked')
  dependencies: UUID[] -- Array of task IDs
  start_time: TIMESTAMP
  estimated_duration: INTEGER -- minutes
}

-- Intel reports
intel_reports {
  id: UUID PRIMARY KEY
  operation_id: UUID REFERENCES operations(id)
  type: ENUM('structure', 'partisan', 'reinforcement', 'casualty')
  location_lat: DECIMAL(10, 7)
  location_lng: DECIMAL(10, 7)
  description: TEXT
  confidence: INTEGER -- 0-100
  verified: BOOLEAN
  expires_at: TIMESTAMP
  reported_by: UUID REFERENCES users(id)
  created_at: TIMESTAMP
}

-- Templates
operation_templates {
  id: UUID PRIMARY KEY
  name: VARCHAR(255)
  category: VARCHAR(50)
  scale: ENUM('quick', 'squad', 'regiment')
  template_data: JSONB -- Full template structure
  author_id: UUID REFERENCES users(id)
  times_used: INTEGER
  success_rate: DECIMAL(4, 2) -- 0.00 to 1.00
  visibility: ENUM('private', 'regiment', 'public')
  created_at: TIMESTAMP
}

-- Historical learning (opt-in)
operation_history {
  id: UUID PRIMARY KEY
  plan_summary: JSONB -- Anonymized plan
  outcome: JSONB -- Result data
  success: BOOLEAN
  duration_minutes: INTEGER
  participants_count: INTEGER
  created_at: TIMESTAMP
}
```

---

## 📅 Implementation Roadmap

### **Phase 1: Foundation (Weeks 1-2)**
- ✅ Set up Next.js 15 + TypeScript + TailwindCSS
- ✅ Leaflet map integration
- ✅ Basic drawing tools (existing)
- ✅ Ancient algorithms library setup
- ✅ TDD infrastructure
- ✅ Component architecture

**Deliverable**: Solid foundation with tests

---

### **Phase 2: Bunker Assault Planner (Weeks 3-4)**
**Priority**: HIGHEST VALUE

**Week 3**:
- Structure library (bunkers, garrisons)
- Visual structure placement (drag & drop)
- Structure data model
- Tests for structure placement

**Week 4**:
- Combat calculator (ancient algorithms)
- Weapon database
- Damage calculation from first principles
- Shell requirement calculator
- Multi-weapon comparison
- Tests for all combat math

**Deliverable**: Working bunker planner with combat calculations

---

### **Phase 3: Artillery Planner (Weeks 5-6)**

**Week 5**:
- Artillery position calculator
- Range circle overlays
- Position evaluation algorithm
- Safety rating system

**Week 6**:
- Line-of-sight ray tracing
- Threat assessment
- Escape route finder
- Spotter position suggestions

**Deliverable**: Complete artillery planning system

---

### **Phase 4: Logistics Routing (Weeks 7-8)**

**Week 7**:
- A* pathfinding implementation
- Threat-aware routing
- Route comparison UI
- Travel time estimation

**Week 8**:
- Dynamic rerouting
- Partisan threat tracking
- Convoy management
- Alternative route suggestions

**Deliverable**: Smart logistics routing

---

### **Phase 5: Squad Management (Weeks 9-10)**

**Week 9**:
- Squad creation and organization
- Task assignment system
- Dependency graph builder
- Topological sort implementation

**Week 10**:
- Critical path analysis
- Task timeline visualization
- Auto-assignment algorithm
- Squad status tracking

**Deliverable**: Complete squad task management

---

### **Phase 6: Real-Time Collaboration (Weeks 11-12)**

**Week 11**:
- WebSocket infrastructure
- Custom binary protocol
- Live cursor positions
- Drawing sync (differential)

**Week 12**:
- Squad status updates
- Intel feed real-time
- Ping system
- Mobile optimization

**Deliverable**: Real-time multi-user collaboration

---

### **Phase 7: Intel System (Weeks 13-14)**

**Week 13**:
- Intel report model
- NLP parsing (rule-based)
- Confidence scoring
- Multi-source verification

**Week 14**:
- Intel expiration/decay
- Priority system
- Map integration
- Voice notes

**Deliverable**: Complete intel management

---

### **Phase 8: Decision Support AI (Weeks 15-16)**

**Week 15**:
- Success probability calculator
- Bayesian inference implementation
- Risk identification
- Historical pattern matching

**Week 16**:
- Improvement suggestions
- Template learning
- Optimization algorithms
- Privacy-first data handling

**Deliverable**: AI tactical advisor

---

### **Phase 9: Templates & Polish (Weeks 17-18)**

**Week 17**:
- Template system
- Save/load operations as templates
- Built-in templates (4 types)
- Template marketplace

**Week 18**:
- Performance optimization
- Mobile refinement
- Accessibility improvements
- Final polish

**Deliverable**: Production-ready platform

---

## ✅ Success Metrics

### Technical Metrics
- **Test Coverage**: 100% for ancient algorithms, 90%+ overall
- **Performance**: Page load <2s, map interactions 60fps
- **Uptime**: 99.9% availability
- **Mobile**: Works on 4G with <10MB initial load

### User Metrics
- **Adoption**: 50+ active regiments within 3 months
- **Retention**: 70%+ monthly retention
- **Success Rate**: 85%+ operations fully staffed
- **Time Savings**: 50%+ reduction in planning time vs Google Forms

### Business Metrics
- **Revenue**: Break-even within 6 months
- **Growth**: 25% month-over-month user growth
- **Satisfaction**: 4.5+ stars average rating
- **Referrals**: 30%+ organic growth from referrals

---

## 🎯 THE VISION

We're not building "another tool."

We're building **THE STANDARD** for Foxhole tactical operations.

**Zero compromises. Ancient algorithms. Production quality. Gentree excellence.**

Every OP leader will ask: "Is it on Foxhole Ops?"

Every regiment will plan their assaults with our bunker planner.

Every squad will coordinate in real-time through our platform.

**One link. One interface. One source of truth.**

**This is how we win.** 🚀

---

*Built with ancient algorithms by Gentree*
*Production quality from day one*
*European privacy-first values*
