export type Language = 'id' | 'en';

export type HotspotId = 'camera' | 'microcontroller' | 'audio' | 'battery' | 'frame';

export interface HotspotInfo {
  id: HotspotId;
  name: string;
  nameEn: string;
  category: string;
  position: [number, number, number];
  description: string;
  descriptionEn: string;
  specs: { label: string; value: string }[];
}

export type SimulationCategory = 'navigation' | 'environment' | 'system';

export type SimulationScenarioId = 
  | 'stairs'
  | 'obstacle'
  | 'direction'
  | 'emergency'
  | 'rupiah'
  | 'ocr'
  | 'color'
  | 'surroundings'
  | 'battery_status'
  | 'speed_tuning';

export interface SimulationScenario {
  id: SimulationScenarioId;
  category: SimulationCategory;
  title: string;
  titleEn: string;
  badge: string;
  description: string;
  descriptionEn: string;
  voiceAudioTextId: string;
  voiceAudioTextEn: string;
  aiDetections: {
    label: string;
    confidence: number;
    distance?: string;
    action: string;
  }[];
  spatialHighlight: 'stairs' | 'obstacle' | 'sign' | 'banknote' | 'clothing' | 'sos' | 'normal';
}

export interface TeamMember {
  name: string;
  role: string;
  roleEn: string;
  contribution: string;
  contributionEn: string;
  avatarInitials: string;
  tags: string[];
}
