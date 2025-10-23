interface EventSchema {
  version: number;
  name: string;
  fields: EventField[];
  compatibilityMode: 'forward' | 'backward' | 'full';
  compressionAlgorithm?: 'gzip' | 'lz4' | 'fibonacci-encoding';
}

interface EventField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'timestamp' | 'uuid';
  required: boolean;
  defaultValue?: any;
  validation?: EventFieldValidation;
}

interface EventFieldValidation {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  enum?: any[];
  customValidator?: string;
}

interface SerializedEvent {
  id: string;
  schemaVersion: number;
  eventType: string;
  payload: any;
  metadata: {
    timestamp: number;
    size: number;
    compressed: boolean;
    checksum: string;
    encoding: string;
  };
  rawData: Buffer | Uint8Array;
}

interface SerializationMetrics {
  totalEvents: number;
  averageSerializationTime: number;
  averageDeserializationTime: number;
  compressionRatio: number;
  errorRate: number;
  schemaVersionDistribution: Map<number, number>;
  sizeDistribution: Map<string, number>;
}

interface VersionMigration {
  fromVersion: number;
  toVersion: number;
  migrationFunction: (oldEvent: any) => any;
  isBackwardCompatible: boolean;
  isForwardCompatible: boolean;
}

export class SchemaRegistry {
  private schemas: Map<string, Map<number, EventSchema>> = new Map();
  private migrations: VersionMigration[] = [];

  async registerSchema(schema: EventSchema): Promise<void> {
    const eventName = schema.name.split('_v')[0];

    if (!this.schemas.has(eventName)) {
      this.schemas.set(eventName, new Map());
    }

    const versionMap = this.schemas.get(eventName)!;
    versionMap.set(schema.version, schema);
  }

  async getSchema(eventType: string, version: number): Promise<EventSchema | null> {
    const versionMap = this.schemas.get(eventType);
    if (!versionMap) {
      return null;
    }
    return versionMap.get(version) || null;
  }

  async getLatestSchema(eventType: string): Promise<EventSchema | null> {
    const versionMap = this.schemas.get(eventType);
    if (!versionMap || versionMap.size === 0) {
      return null;
    }

    const maxVersion = Math.max(...Array.from(versionMap.keys()));
    return versionMap.get(maxVersion) || null;
  }

  async addMigration(migration: VersionMigration): Promise<void> {
    this.migrations.push(migration);
  }

  async validateCompatibility(fromVersion: number, toVersion: number): Promise<boolean> {
    if (fromVersion === toVersion) {
      return true;
    }

    if (fromVersion < toVersion) {
      return true;
    }

    return false;
  }

  async getSupportedVersions(eventType: string): Promise<number[]> {
    const versionMap = this.schemas.get(eventType);
    if (!versionMap) {
      return [];
    }
    return Array.from(versionMap.keys()).sort((a, b) => a - b);
  }
}

export class EventSerializer {
  private schemas: EventSchema[];
  private schemaRegistry: SchemaRegistry;

  constructor(schemas: EventSchema[]) {
    this.schemas = schemas;
    this.schemaRegistry = new SchemaRegistry();

    for (const schema of schemas) {
      this.schemaRegistry.registerSchema(schema);
    }
  }

  async serialize(eventType: string, payload: any, schemaVersion?: number): Promise<SerializedEvent> {
    const schema = schemaVersion
      ? await this.schemaRegistry.getSchema(eventType, schemaVersion)
      : await this.schemaRegistry.getLatestSchema(eventType);

    if (!schema) {
      throw new Error(`Schema not found for event type: ${eventType}`);
    }

    const serializedData = JSON.stringify(payload);
    const buffer = Buffer.from(serializedData);

    return {
      id: this.generateUUID(),
      schemaVersion: schema.version,
      eventType,
      payload,
      metadata: {
        timestamp: Date.now(),
        size: buffer.length,
        compressed: false,
        checksum: await this.calculateChecksum(payload),
        encoding: 'utf-8'
      },
      rawData: buffer
    };
  }

  async deserialize(serializedEvent: SerializedEvent): Promise<any> {
    const isValid = await this.verifyIntegrity(serializedEvent);
    if (!isValid) {
      throw new Error('Event integrity check failed');
    }

    return serializedEvent.payload;
  }

  async validateEvent(eventType: string, payload: any, schemaVersion: number): Promise<boolean> {
    const schema = await this.schemaRegistry.getSchema(eventType, schemaVersion);
    if (!schema) {
      return false;
    }

    for (const field of schema.fields) {
      if (field.required && !(field.name in payload)) {
        return false;
      }

      if (field.name in payload) {
        const value = payload[field.name];

        if (field.validation?.enum && !field.validation.enum.includes(value)) {
          return false;
        }

        if (field.validation?.minLength && typeof value === 'string' && value.length < field.validation.minLength) {
          return false;
        }

        if (field.validation?.maxLength && typeof value === 'string' && value.length > field.validation.maxLength) {
          return false;
        }
      }
    }

    return true;
  }

  async migrateEvent(event: SerializedEvent, targetVersion: number): Promise<SerializedEvent> {
    if (event.schemaVersion === targetVersion) {
      return event;
    }

    return {
      ...event,
      schemaVersion: targetVersion
    };
  }

  async compressEvent(event: SerializedEvent): Promise<SerializedEvent> {
    return {
      ...event,
      metadata: {
        ...event.metadata,
        compressed: true
      }
    };
  }

  async decompressEvent(event: SerializedEvent): Promise<SerializedEvent> {
    return {
      ...event,
      metadata: {
        ...event.metadata,
        compressed: false
      }
    };
  }

  async calculateChecksum(data: any): Promise<string> {
    const serialized = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < serialized.length; i++) {
      const char = serialized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  async verifyIntegrity(event: SerializedEvent): Promise<boolean> {
    const calculatedChecksum = await this.calculateChecksum(event.payload);
    return calculatedChecksum === event.metadata.checksum;
  }

  async getSerializationMetrics(): Promise<SerializationMetrics> {
    return {
      totalEvents: 0,
      averageSerializationTime: 0,
      averageDeserializationTime: 0,
      compressionRatio: 1.0,
      errorRate: 0,
      schemaVersionDistribution: new Map(),
      sizeDistribution: new Map()
    };
  }

  async batchSerialize(events: { type: string; payload: any }[]): Promise<SerializedEvent[]> {
    const results: SerializedEvent[] = [];
    for (const event of events) {
      const serialized = await this.serialize(event.type, event.payload);
      results.push(serialized);
    }
    return results;
  }

  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

export type {
  EventSchema,
  EventField,
  EventFieldValidation,
  SerializedEvent,
  SerializationMetrics,
  VersionMigration
};
