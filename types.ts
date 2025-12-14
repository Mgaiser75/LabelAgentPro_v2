export enum TaskStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PRE_LABELED = 'PRE_LABELED',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  REJECTED = 'REJECTED'
}

export enum AgentType {
  INTAKE = 'INTAKE',
  PRE_LABEL = 'PRE_LABEL',
  ROUTING = 'ROUTING',
  QA = 'QA',
  EXPORT = 'EXPORT',
  ACQUISITION = 'ACQUISITION'
}

export interface LabelingTask {
  id: string;
  data: string; // Text content or Image URL
  type: 'text' | 'image';
  status: TaskStatus;
  suggestedLabel?: string;
  confidence?: number;
  finalLabel?: string;
  assignedTo?: string; // User ID
  history: string[]; // Audit log
}

export interface Project {
  id: string;
  name: string;
  type: 'classification' | 'ner' | 'image_caption';
  totalTasks: number;
  completedTasks: number;
  accuracy: number;
  tasks: LabelingTask[];
}

export interface BackendFile {
  name: string;
  language: string;
  content: string;
  description: string;
}

export interface JobOpportunity {
  id: string;
  source: string; // Changed from strict union to string to support live search results
  title: string;
  type: 'RLHF' | 'Annotation' | 'Evaluation' | 'Other';
  payRate: string;
  matchScore: number;
  status: 'IDENTIFIED' | 'ANALYZING' | 'APPLYING' | 'APPLIED';
  url: string;
  discoveredAt: string;
  skills?: string[];
  experienceLevel?: string;
  tier?: 'Tier 1' | 'Tier 2' | 'Tier 3'; // Tier 1 = High Auto, Tier 2 = Moderate, Tier 3 = Manual
}

export interface Notification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: number;
}