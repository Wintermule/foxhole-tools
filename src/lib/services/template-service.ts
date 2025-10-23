import type { SquadTemplate } from '@/components/templates/types';

export interface TemplateServiceConfig {
  tenantId: string;
  userId: string;
}

export class TemplateService {
  private templates: Map<string, SquadTemplate> = new Map();
  private idCounter = 1;
  private static readonly STORAGE_KEY = 'foxhole_custom_templates';
  private static defaultsInitialized = false;

  constructor(private config: TemplateServiceConfig) {
    if (!TemplateService.defaultsInitialized) {
      this.initializeDefaultTemplates();
      TemplateService.defaultsInitialized = true;
    }
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(TemplateService.STORAGE_KEY);
      if (stored) {
        const customTemplates = JSON.parse(stored) as SquadTemplate[];
        customTemplates.forEach(template => {
          if (!template.isSystemDefault && template.tenantId === this.config.tenantId) {
            this.templates.set(template.id!, template);
          }
        });
      }
    } catch (error) {
      console.error('Failed to load templates from localStorage:', error);
    }
  }

  private saveToLocalStorage() {
    if (typeof window === 'undefined') return;

    try {
      const customTemplates = Array.from(this.templates.values())
        .filter(template => !template.isSystemDefault);
      localStorage.setItem(TemplateService.STORAGE_KEY, JSON.stringify(customTemplates));

      window.dispatchEvent(new CustomEvent('templatesChanged'));
    } catch (error) {
      console.error('Failed to save templates to localStorage:', error);
    }
  }

  private initializeDefaultTemplates() {
    const defaultTemplates: SquadTemplate[] = [
      {
        id: 'infantry_assault',
        name: 'Infantry Assault',
        description: 'Standard infantry squad for assault operations',
        criticalRoles: [
          { id: 'sl', roleType: 'Squad Leader', description: 'Leads the squad', priority: 'critical' },
          { id: 'medic', roleType: 'Medic', description: 'Field medic', priority: 'critical' },
        ],
        recommendedRoles: [
          { id: 'at', roleType: 'Anti-Tank', description: 'AT specialist', priority: 'recommended' },
          { id: 'mg', roleType: 'Machine Gunner', description: 'Support fire', priority: 'recommended' },
          { id: 'grenadier', roleType: 'Grenadier', description: 'Explosives', priority: 'recommended' },
        ],
        fillerRole: {
          roleType: 'Rifleman',
          description: 'Standard infantry',
        },
        recommendedMinSize: 8,
        recommendedOptimalSize: '8-12',
        visibility: 'public',
        isSystemDefault: true,
      },
      {
        id: 'tank_crew',
        name: 'Tank Crew',
        description: 'Armored vehicle crew',
        criticalRoles: [
          { id: 'commander', roleType: 'Tank Commander', description: 'Commands the tank', priority: 'critical' },
          { id: 'driver', roleType: 'Driver', description: 'Drives the tank', priority: 'critical' },
          { id: 'gunner', roleType: 'Gunner', description: 'Main gunner', priority: 'critical' },
        ],
        recommendedRoles: [
          { id: 'engineer', roleType: 'Engineer', description: 'Repairs', priority: 'recommended' },
          { id: 'spotter', roleType: 'Spotter', description: 'Recon', priority: 'recommended' },
        ],
        fillerRole: {
          roleType: 'Crew',
          description: 'Additional crew member',
        },
        recommendedMinSize: 5,
        recommendedOptimalSize: '5-8',
        visibility: 'public',
        isSystemDefault: true,
      },
      {
        id: 'logistics',
        name: 'Logistics',
        description: 'Supply and logistics operations',
        criticalRoles: [
          { id: 'logi-lead', roleType: 'Logistics Lead', description: 'Coordinates supplies', priority: 'critical' },
        ],
        recommendedRoles: [
          { id: 'driver1', roleType: 'Driver', description: 'Truck driver', priority: 'recommended' },
          { id: 'driver2', roleType: 'Driver', description: 'Truck driver', priority: 'recommended' },
          { id: 'builder', roleType: 'Builder', description: 'Construction', priority: 'recommended' },
        ],
        fillerRole: {
          roleType: 'Logi',
          description: 'Logistics support',
        },
        recommendedMinSize: 5,
        recommendedOptimalSize: '5-10',
        visibility: 'public',
        isSystemDefault: true,
      },
      {
        id: 'custom',
        name: 'Custom Squad',
        description: 'Build your own squad',
        criticalRoles: [
          { id: 'leader', roleType: 'Squad Leader', description: 'Leads the squad', priority: 'critical' },
        ],
        recommendedRoles: [
          { id: 'member1', roleType: 'Member', description: '', priority: 'recommended' },
          { id: 'member2', roleType: 'Member', description: '', priority: 'recommended' },
        ],
        fillerRole: {
          roleType: 'Member',
          description: 'Squad member',
        },
        recommendedMinSize: 3,
        recommendedOptimalSize: '5-8',
        visibility: 'private',
        isSystemDefault: false,
      },
    ];

    defaultTemplates.forEach(template => {
      this.templates.set(template.id!, template);
    });
  }

  async getAll(): Promise<SquadTemplate[]> {
    return Array.from(this.templates.values())
      .filter(t => !t.isDraft)
      .sort((a, b) => {
        if (a.isSystemDefault && !b.isSystemDefault) return -1;
        if (!a.isSystemDefault && b.isSystemDefault) return 1;
        return a.name.localeCompare(b.name);
      });
  }

  async getById(id: string): Promise<SquadTemplate | null> {
    return this.templates.get(id) || null;
  }

  async create(template: SquadTemplate): Promise<SquadTemplate> {
    const id = template.id || `template-${this.idCounter++}`;
    const newTemplate: SquadTemplate = {
      ...template,
      id,
      tenantId: this.config.tenantId,
      createdBy: this.config.userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.templates.set(id, newTemplate);
    this.saveToLocalStorage();
    return newTemplate;
  }

  async update(id: string, updates: Partial<SquadTemplate>): Promise<SquadTemplate | null> {
    const existing = this.templates.get(id);
    if (!existing) return null;

    const updated: SquadTemplate = {
      ...existing,
      ...updates,
      id,
      updatedAt: new Date(),
    };

    this.templates.set(id, updated);
    this.saveToLocalStorage();
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const result = this.templates.delete(id);
    if (result) {
      this.saveToLocalStorage();
    }
    return result;
  }

  async getPublic(): Promise<SquadTemplate[]> {
    return Array.from(this.templates.values())
      .filter(t => t.visibility === 'public' && !t.isDraft);
  }

  async getRegiment(regimentId: string): Promise<SquadTemplate[]> {
    return Array.from(this.templates.values())
      .filter(t =>
        (t.visibility === 'regiment' || t.visibility === 'public') &&
        !t.isDraft &&
        (t.tenantId === regimentId || t.isSystemDefault)
      );
  }
}

export const createTemplateService = (config: TemplateServiceConfig): TemplateService => {
  return new TemplateService(config);
};
