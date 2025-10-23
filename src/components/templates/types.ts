export interface TemplateRole {
  id: string;
  roleId?: string;
  roleType: string;
  description: string;
  priority: 'critical' | 'recommended' | 'filler';
  requirements?: string[];
}

export interface SquadTemplate {
  id?: string;
  name: string;
  description: string;
  operationTypeId?: string;

  criticalRoles: TemplateRole[];
  recommendedRoles: TemplateRole[];
  fillerRoles: TemplateRole[];

  recommendedMinSize: number;
  recommendedOptimalSize: string | number;

  visibility: 'private' | 'regiment' | 'public';
  isSystemDefault: boolean;

  tenantId?: string;
  createdBy?: string;

  isDraft?: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserContext {
  userId: string;
  regimentId: string;
  isRegimentLeader: boolean;
}

export type TemplateEditorMode = 'system-default' | 'custom';

export interface TemplateEditorProps {
  mode: TemplateEditorMode;
  template?: SquadTemplate;
  userContext?: UserContext;
  availableTemplates?: SquadTemplate[];
  onSave: (template: SquadTemplate) => void;
  onCancel: () => void;
  onDelete?: (templateId: string) => void;
  onDuplicate?: (template: SquadTemplate) => void;
}
