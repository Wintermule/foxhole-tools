import { PrismaClient } from '@prisma/client';

export interface OperationType {
  id: string;
  name: string;
  description: string;
  icon: string;
  defaultTemplateId: string;
  category: 'combat' | 'support' | 'specialized';
  isSystemDefault: boolean;
  isActive: boolean;
  tenantId: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface OperationTypeCreateInput {
  name: string;
  description: string;
  icon: string;
  defaultTemplateId: string;
  category: 'combat' | 'support' | 'specialized';
  sortOrder?: number;
}

export interface OperationTypeUpdateInput {
  name?: string;
  description?: string;
  icon?: string;
  defaultTemplateId?: string;
  category?: 'combat' | 'support' | 'specialized';
  sortOrder?: number;
}

export interface UserContext {
  userId: string;
  isAdmin: boolean;
  tenantId: string;
}

export interface OperationTypeResult {
  success: boolean;
  operationType?: OperationType;
  errors?: string[];
}

export interface OperationTypeListResult {
  success: boolean;
  operationTypes: OperationType[];
  totalCount: number;
}

export interface OperationTypeListFilters {
  includeInactive?: boolean;
  category?: 'combat' | 'support' | 'specialized';
  isSystemDefault?: boolean;
}

export interface ReorderInput {
  id: string;
  sortOrder: number;
}

export class OperationTypeManager {
  private operationTypes: Map<string, OperationType> = new Map();
  private idCounter = 1;

  constructor(private prisma: PrismaClient) {}

  async create(
    input: OperationTypeCreateInput,
    context: UserContext
  ): Promise<OperationTypeResult> {
    try {
      if (!context.isAdmin) {
        return {
          success: false,
          errors: ['Admin permission required for system defaults'],
        };
      }

      const id = `operation-type-${this.idCounter++}`;
      const now = new Date();

      const operationType: OperationType = {
        id,
        name: input.name,
        description: input.description,
        icon: input.icon,
        defaultTemplateId: input.defaultTemplateId,
        category: input.category,
        isSystemDefault: context.tenantId === 'system',
        isActive: true,
        tenantId: context.tenantId,
        sortOrder: input.sortOrder ?? this.operationTypes.size + 1,
        createdAt: now,
        updatedAt: now,
      };

      this.operationTypes.set(id, operationType);

      return {
        success: true,
        operationType,
      };
    } catch (error) {
      return {
        success: false,
        errors: [`Failed to create operation type: ${error instanceof Error ? error.message : 'Unknown error'}`],
      };
    }
  }

  async getById(id: string): Promise<OperationTypeResult> {
    const operationType = this.operationTypes.get(id);

    if (!operationType) {
      return {
        success: false,
        errors: ['Operation type not found'],
      };
    }

    return {
      success: true,
      operationType,
    };
  }

  async list(filters: OperationTypeListFilters): Promise<OperationTypeListResult> {
    try {
      let operationTypes = Array.from(this.operationTypes.values());

      if (!filters.includeInactive) {
        operationTypes = operationTypes.filter(ot => ot.isActive);
      }

      if (filters.category) {
        operationTypes = operationTypes.filter(ot => ot.category === filters.category);
      }

      if (filters.isSystemDefault !== undefined) {
        operationTypes = operationTypes.filter(ot => ot.isSystemDefault === filters.isSystemDefault);
      }

      operationTypes.sort((a, b) => a.sortOrder - b.sortOrder);

      return {
        success: true,
        operationTypes,
        totalCount: operationTypes.length,
      };
    } catch (error) {
      return {
        success: false,
        operationTypes: [],
        totalCount: 0,
      };
    }
  }

  async update(
    id: string,
    updates: OperationTypeUpdateInput,
    context: UserContext
  ): Promise<OperationTypeResult> {
    try {
      const existing = this.operationTypes.get(id);

      if (!existing) {
        return {
          success: false,
          errors: ['Operation type not found'],
        };
      }

      if (existing.isSystemDefault && !context.isAdmin) {
        return {
          success: false,
          errors: ['Admin permission required'],
        };
      }

      const updated: OperationType = {
        ...existing,
        ...updates,
        updatedAt: new Date(),
      };

      this.operationTypes.set(id, updated);

      return {
        success: true,
        operationType: updated,
      };
    } catch (error) {
      return {
        success: false,
        errors: [`Failed to update operation type: ${error instanceof Error ? error.message : 'Unknown error'}`],
      };
    }
  }

  async disable(id: string): Promise<OperationTypeResult> {
    const operationType = this.operationTypes.get(id);

    if (!operationType) {
      return {
        success: false,
        errors: ['Operation type not found'],
      };
    }

    const disabled: OperationType = {
      ...operationType,
      isActive: false,
      updatedAt: new Date(),
    };

    this.operationTypes.set(id, disabled);

    return {
      success: true,
      operationType: disabled,
    };
  }

  async enable(id: string): Promise<OperationTypeResult> {
    const operationType = this.operationTypes.get(id);

    if (!operationType) {
      return {
        success: false,
        errors: ['Operation type not found'],
      };
    }

    const enabled: OperationType = {
      ...operationType,
      isActive: true,
      updatedAt: new Date(),
    };

    this.operationTypes.set(id, enabled);

    return {
      success: true,
      operationType: enabled,
    };
  }

  async reorder(
    reorderInputs: ReorderInput[],
    context: UserContext
  ): Promise<OperationTypeResult> {
    try {
      if (!context.isAdmin) {
        return {
          success: false,
          errors: ['Admin permission required'],
        };
      }

      for (const input of reorderInputs) {
        const operationType = this.operationTypes.get(input.id);
        if (operationType) {
          const updated = {
            ...operationType,
            sortOrder: input.sortOrder,
            updatedAt: new Date(),
          };
          this.operationTypes.set(input.id, updated);
        }
      }

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        errors: [`Failed to reorder: ${error instanceof Error ? error.message : 'Unknown error'}`],
      };
    }
  }
}
