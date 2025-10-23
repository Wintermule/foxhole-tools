export interface Role {
  id?: string;
  name: string;
  description: string;
  category: 'combat' | 'support' | 'logistics' | 'vehicle';
  isSystemDefault: boolean;
  icon?: string;
  tenantId?: string;
  createdBy?: string;
}

export interface RoleLibraryServiceConfig {
  tenantId: string;
  userId: string;
}

export class RoleLibraryService {
  private static roles: Map<string, Role> = new Map();
  private static systemRolesInitialized = false;
  private static idCounter = 1;
  private static readonly STORAGE_KEY = 'foxhole_custom_roles';

  constructor(private config: RoleLibraryServiceConfig) {
    if (!RoleLibraryService.systemRolesInitialized) {
      this.initializeSystemRoles();
      this.loadFromLocalStorage();
      RoleLibraryService.systemRolesInitialized = true;
    }
  }

  private loadFromLocalStorage() {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(RoleLibraryService.STORAGE_KEY);
      if (stored) {
        const customRoles = JSON.parse(stored) as Role[];
        customRoles.forEach(role => {
          if (!role.isSystemDefault) {
            RoleLibraryService.roles.set(role.id!, role);
          }
        });
      }
    } catch (error) {
      console.error('Failed to load roles from localStorage:', error);
    }
  }

  private saveToLocalStorage() {
    if (typeof window === 'undefined') return;

    try {
      const customRoles = Array.from(RoleLibraryService.roles.values())
        .filter(role => !role.isSystemDefault);
      localStorage.setItem(RoleLibraryService.STORAGE_KEY, JSON.stringify(customRoles));

      window.dispatchEvent(new CustomEvent('rolesChanged'));
    } catch (error) {
      console.error('Failed to save roles to localStorage:', error);
    }
  }

  public refreshFromStorage(): void {
    if (typeof window === 'undefined') return;

    const customRoleIds = Array.from(RoleLibraryService.roles.keys())
      .filter(id => {
        const role = RoleLibraryService.roles.get(id);
        return role && !role.isSystemDefault;
      });

    customRoleIds.forEach(id => RoleLibraryService.roles.delete(id));

    this.loadFromLocalStorage();
  }

  private initializeSystemRoles() {
    const systemRoles: Role[] = [
      {
        id: 'squad_leader',
        name: 'Squad Leader',
        description: 'Leads squad operations and coordinates team',
        category: 'combat',
        isSystemDefault: true,
        icon: '⚔️',
      },
      {
        id: 'squad_officer',
        name: 'Squad Officer',
        description: 'Second-in-command, assists squad leader',
        category: 'combat',
        isSystemDefault: true,
        icon: '🎖️',
      },
      {
        id: 'rifleman',
        name: 'Rifleman',
        description: 'Standard infantry, most flexible role',
        category: 'combat',
        isSystemDefault: true,
        icon: '🔫',
      },
      {
        id: 'anti_tank',
        name: 'Anti-Tank',
        description: 'Destroys enemy armor and strong defenses',
        category: 'combat',
        isSystemDefault: true,
        icon: '💥',
      },
      {
        id: 'machine_gunner_hmg',
        name: 'Machine Gunner (HMG)',
        description: 'Heavy support fire, suppresses defenses',
        category: 'combat',
        isSystemDefault: true,
        icon: '🔫',
      },
      {
        id: 'machine_gunner_lmg',
        name: 'Machine Gunner (LMG)',
        description: 'Light support fire, mobile suppression',
        category: 'combat',
        isSystemDefault: true,
        icon: '🔫',
      },
      {
        id: 'grenadier',
        name: 'Grenadier',
        description: 'Explosive specialist, clears bunkers',
        category: 'combat',
        isSystemDefault: true,
        icon: '💣',
      },
      {
        id: 'medic',
        name: 'Medic',
        description: 'Field medical support, heals wounded',
        category: 'combat',
        isSystemDefault: true,
        icon: '💉',
      },
      {
        id: 'mortar_operator',
        name: 'Mortar Operator',
        description: 'Indirect fire, hits entrenched positions',
        category: 'combat',
        isSystemDefault: true,
        icon: '🎯',
      },
      {
        id: 'sniper',
        name: 'Sniper',
        description: 'Long-range precision fire',
        category: 'combat',
        isSystemDefault: true,
        icon: '🎯',
      },
      {
        id: 'scout',
        name: 'Scout',
        description: 'Reconnaissance and intelligence gathering',
        category: 'combat',
        isSystemDefault: true,
        icon: '🔭',
      },
      {
        id: 'spotter',
        name: 'Spotter',
        description: 'Forward observer, adjusts fire',
        category: 'combat',
        isSystemDefault: true,
        icon: '🔭',
      },
      {
        id: 'radio_operator',
        name: 'Radio Operator',
        description: 'Communications specialist, coordinates teams',
        category: 'combat',
        isSystemDefault: true,
        icon: '📻',
      },
      {
        id: 'engineer',
        name: 'Engineer',
        description: 'Repairs vehicles and structures, demolitions',
        category: 'support',
        isSystemDefault: true,
        icon: '🔧',
      },
      {
        id: 'builder',
        name: 'Builder',
        description: 'Construction specialist, builds fortifications',
        category: 'support',
        isSystemDefault: true,
        icon: '🔨',
      },
      {
        id: 'sapper',
        name: 'Sapper',
        description: 'Defensive structures and trenches',
        category: 'support',
        isSystemDefault: true,
        icon: '🛠️',
      },
      {
        id: 'satchel_specialist',
        name: 'Satchel Specialist',
        description: 'Structure demolition expert',
        category: 'support',
        isSystemDefault: true,
        icon: '💥',
      },
      {
        id: 'wrench_specialist',
        name: 'Wrench Specialist',
        description: 'Vehicle repair and maintenance',
        category: 'support',
        isSystemDefault: true,
        icon: '🔧',
      },
      {
        id: 'hammer_specialist',
        name: 'Hammer Specialist',
        description: 'Building construction and fortification',
        category: 'support',
        isSystemDefault: true,
        icon: '🔨',
      },
      {
        id: 'trench_fighter',
        name: 'Trench Fighter',
        description: 'Close quarters combat specialist',
        category: 'support',
        isSystemDefault: true,
        icon: '⚔️',
      },
      {
        id: 'partisan',
        name: 'Partisan',
        description: 'Guerrilla operations behind enemy lines',
        category: 'support',
        isSystemDefault: true,
        icon: '🎭',
      },
      {
        id: 'flanker',
        name: 'Flanker',
        description: 'Side attacks and ambushes',
        category: 'support',
        isSystemDefault: true,
        icon: '↔️',
      },
      {
        id: 'defender',
        name: 'Defender',
        description: 'Holds defensive positions',
        category: 'support',
        isSystemDefault: true,
        icon: '🛡️',
      },
      {
        id: 'logistics_lead',
        name: 'Logistics Lead',
        description: 'Coordinates supply operations',
        category: 'logistics',
        isSystemDefault: true,
        icon: '📦',
      },
      {
        id: 'driver',
        name: 'Driver',
        description: 'Vehicle operator, transports supplies',
        category: 'logistics',
        isSystemDefault: true,
        icon: '🚚',
      },
      {
        id: 'scrapper',
        name: 'Scrapper',
        description: 'Resource gathering from salvage',
        category: 'logistics',
        isSystemDefault: true,
        icon: '⚒️',
      },
      {
        id: 'supplier',
        name: 'Supplier',
        description: 'Delivers materials to frontline',
        category: 'logistics',
        isSystemDefault: true,
        icon: '📦',
      },
      {
        id: 'refinery_worker',
        name: 'Refinery Worker',
        description: 'Processes raw resources',
        category: 'logistics',
        isSystemDefault: true,
        icon: '⚙️',
      },
      {
        id: 'factory_worker',
        name: 'Factory Worker',
        description: 'Manufacturing and production',
        category: 'logistics',
        isSystemDefault: true,
        icon: '🏭',
      },
      {
        id: 'porter',
        name: 'Porter',
        description: 'Manual transport of supplies',
        category: 'logistics',
        isSystemDefault: true,
        icon: '🎒',
      },
      {
        id: 'quartermaster',
        name: 'Quartermaster',
        description: 'Inventory management and distribution',
        category: 'logistics',
        isSystemDefault: true,
        icon: '📋',
      },
      {
        id: 'convoy_leader',
        name: 'Convoy Leader',
        description: 'Escorts and protects supply convoys',
        category: 'logistics',
        isSystemDefault: true,
        icon: '🚛',
      },
      {
        id: 'route_planner',
        name: 'Route Planner',
        description: 'Plans efficient logistics routes',
        category: 'logistics',
        isSystemDefault: true,
        icon: '🗺️',
      },
      {
        id: 'tank_commander',
        name: 'Tank Commander',
        description: 'Commands armored vehicle operations',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '🎖️',
      },
      {
        id: 'tank_driver',
        name: 'Tank Driver',
        description: 'Operates and maneuvers tank',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '🚜',
      },
      {
        id: 'tank_gunner',
        name: 'Tank Gunner',
        description: 'Main weapon operator for tank',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '🎯',
      },
      {
        id: 'artillery_gunner',
        name: 'Artillery Gunner',
        description: 'Operates field artillery',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '🎯',
      },
      {
        id: 'artillery_spotter',
        name: 'Artillery Spotter',
        description: 'Adjusts artillery fire for accuracy',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '🔭',
      },
      {
        id: 'boat_captain',
        name: 'Boat Captain',
        description: 'Commands naval operations',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '⚓',
      },
      {
        id: 'boat_crew',
        name: 'Boat Crew',
        description: 'Naval support and operations',
        category: 'vehicle',
        isSystemDefault: true,
        icon: '⚓',
      },
    ];

    systemRoles.forEach(role => {
      RoleLibraryService.roles.set(role.id!, role);
    });
  }

  getAllSync(): Role[] {
    return Array.from(RoleLibraryService.roles.values()).filter(role => {
      if (role.isSystemDefault) return true;
      return role.tenantId === this.config.tenantId;
    });
  }

  async getAll(): Promise<Role[]> {
    return Promise.resolve(this.getAllSync());
  }

  async getById(id: string): Promise<Role | null> {
    const role = RoleLibraryService.roles.get(id);
    if (!role) return null;
    if (role.isSystemDefault || role.tenantId === this.config.tenantId) {
      return role;
    }
    return null;
  }

  async getByCategory(category: Role['category']): Promise<Role[]> {
    const allRoles = await this.getAll();
    return allRoles.filter(role => role.category === category);
  }

  async search(query: string): Promise<Role[]> {
    const lowerQuery = query.toLowerCase();
    const allRoles = await this.getAll();
    return allRoles.filter(role => {
      return (
        role.name.toLowerCase().includes(lowerQuery) ||
        role.description.toLowerCase().includes(lowerQuery)
      );
    });
  }

  async create(role: Role): Promise<Role> {
    if (role.isSystemDefault) {
      throw new Error('Cannot create system default roles');
    }

    if (!role.name || role.name.trim() === '') {
      throw new Error('Role name is required');
    }

    const id = role.id || `custom_role_${RoleLibraryService.idCounter++}_${Date.now()}`;
    const newRole: Role = {
      ...role,
      id,
      tenantId: this.config.tenantId,
      createdBy: this.config.userId,
      isSystemDefault: false,
    };

    RoleLibraryService.roles.set(id, newRole);
    this.saveToLocalStorage();
    return newRole;
  }

  async update(id: string, role: Partial<Role>): Promise<Role> {
    const existing = await this.getById(id);

    if (!existing) {
      throw new Error('Role not found');
    }

    if (existing.isSystemDefault) {
      throw new Error('Cannot modify system default roles');
    }

    if (existing.tenantId !== this.config.tenantId) {
      throw new Error('Cannot modify roles from other tenants');
    }

    const updated: Role = {
      ...existing,
      ...role,
      id,
      tenantId: this.config.tenantId,
      createdBy: existing.createdBy,
      isSystemDefault: false,
    };

    RoleLibraryService.roles.set(id, updated);
    this.saveToLocalStorage();
    return updated;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.getById(id);

    if (!existing) {
      throw new Error('Role not found');
    }

    if (existing.isSystemDefault) {
      throw new Error('Cannot delete system default roles');
    }

    if (existing.tenantId !== this.config.tenantId) {
      throw new Error('Cannot delete roles from other tenants');
    }

    RoleLibraryService.roles.delete(id);
    this.saveToLocalStorage();
  }

  static resetForTesting(): void {
    RoleLibraryService.roles.clear();
    RoleLibraryService.systemRolesInitialized = false;
    RoleLibraryService.idCounter = 1;
  }
}

export function createRoleLibraryService(config: RoleLibraryServiceConfig): RoleLibraryService {
  return new RoleLibraryService(config);
}
