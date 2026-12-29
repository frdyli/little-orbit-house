import type { Curriculum,LearningEntry } from './domain/learning';
import type { VillageState } from './domain/village';
import type { CodeRun } from './domain/campus/labs';
import type { ToolTrial } from './domain/curation';
export interface Growth {
  stars: number;
  hours: number;
  from: string;
  to: string;
}
export interface Inspection {
  commit_sha: string;
  pushed_at?: string;
  checked_at: string;
  stale?: boolean;
  note: string;
  files: {
    path: string;
    url: string;
  }[];
  dependencies: string[];
  scripts: Record<string, string>;
  entry_points: string[];
  readme_excerpt: string;
}
export interface Item {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  kind?: string;
  resource_type?: string;
  repo?: string;
  stars?: number;
  forks?: number;
  language?: string;
  topics?: string[];
  created_at?: string;
  published_at?: string;
  pushed_at?: string;
  collected_at?: string;
  checked_at?: string;
  date_note?: string;
  publisher?: string;
  license?: string;
  growth_24h?: Growth | null;
  growth_7d?: Growth | null;
  inspection?: Inspection;
  quest?: string;
  curated?: boolean;
  archived?: boolean;
}
export interface Feed {
  last_success?: string;
  last_attempt?: string;
  sources: {
    name: string;
    status: string;
    error?: string;
    items?: number;
  }[];
  items: Item[];
  ranking?: Record<string, string>;
}
export interface Track {
  id: string;
  title: string;
  icon: string;
  subtitle: string;
  steps: string[];
}
export interface Project {
  id: string;
  title: string;
  icon: string;
  category: string;
  description: string;
  steps: string[];
}
export interface Learning {
  tracks: Track[];
  projects: Project[];
  categories: string[];
}
export interface Lesson {
  id: string;
  title: string;
  topic: string;
  minutes: number;
  outcome: string;
  prerequisites: string[];
  explanation: string;
  example: {
    input: string;
    code: string;
    output: string;
    why: string;
  };
  prediction: {
    question: string;
    answer: string;
  };
  failure: string;
  exercise: string;
  lab: 'webhooks' | 'workflow' | 'latency';
  recall: string;
  rubric: string[];
  sources: {
    label: string;
    url: string;
  }[];
}
export interface District {
  route: string;
  icon: string;
  visual: string;
  portal?: boolean;
  x?: number;
  z?: number;
  r?: number;
  id: string;
  title: string;
  identity: string;
  question: string;
  relativeAnchor: number[];
  expansionWave: number;
  landmarks: {
    title: string;
    status: string;
  }[];
  learnerOutput: string;
}
export interface Atlas {
  districts: District[];
  connections: {
    from: string;
    to: string;
    kind: string;
  }[];
}
export interface Progress {
  schemaVersion: number;
  journal: Record<string, LearningEntry>;
  saved: string[];
  savedSources?: Record<string, Item>;
  briefingFocus?: string;
  steps: Record<string, boolean>;
  lessons: Record<string, boolean>;
  notes: Record<string, string>;
  habits: Record<string, Record<string, boolean>>;
  projects: Record<string, string>;
  draft: Record<string, string>;
  interests: string[];
  village?: VillageState;
  codeRuns?: Record<string,CodeRun>;
  practiceDays?: string[];
  toolTrials?: Record<string, ToolTrial>;
  lastActivity?: {
    kind: string;
    id: string;
    title: string;
  };
  [key: string]: unknown;
}
export interface Data {
  feed: Feed;
  items: Item[];
  learning: Learning;
  lessons: Lesson[];
  atlas: Atlas;
  errors: string[];
  curriculum: Curriculum;
}
