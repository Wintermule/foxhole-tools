export interface VoiceStatus {
  isConnected: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  channel: string | null;
}

export interface Participant {
  id: number;
  discordId: string;
  discordName: string;
  status: 'confirmed' | 'maybe' | 'declined';
  squadId: number | null;
  role: string | null;
  joinedAt: string;
  voiceStatus: VoiceStatus;
}

export interface RoleSlot {
  id: string;
  roleType: string;
  participantId: number | null;
  description: string;
}

export interface Squad {
  id: number;
  name: string;
  criticalRoles: RoleSlot[];
  recommendedRoles: RoleSlot[];
  fillerParticipants: number[];
  fillerRoleType: string;
  recommendedMinSize: number;
  recommendedOptimalSize: string | number;
}

export interface AssignmentPayload {
  participantId: number;
  squadId: number;
  roleId: string | null;
}

export type DeviceType = 'mobile' | 'desktop';
