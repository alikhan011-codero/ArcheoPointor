
export type CategoryIcons = Record<string, string>;

export interface Artifact {
  id: string;
  name: string;
  depth?: number;
  square: string;
  description: string;
  photo?: string;
  date: string;
  finder?: string;
  discoveryDate?: string;
  material: string;
  preservation: string;
  category?: string;
  type: 'artifact';
  lat?: number;
  lng?: number;
  museum?: string;
  model3d?: string;
}

export interface Sketch {
  id: string;
  name: string;
  image: string;
  date: string;
  type: 'sketch';
}

export type AppData = (Artifact | Sketch)[];

export enum View {
  DASHBOARD = 'DASHBOARD',
  FIXATION = 'FIXATION',
  SKETCH = 'SKETCH',
  DATABASE = 'DATABASE',
  LENS = 'LENS',
  JOURNAL = 'JOURNAL',
  MAP = 'MAP',
  AI_CHAT = 'AI_CHAT',
  SYSTEM = 'SYSTEM'
}

export interface TransformationResult {
  reactCode: string;
  explanation: string;
  suggestions: string[];
  components: string[];
}
