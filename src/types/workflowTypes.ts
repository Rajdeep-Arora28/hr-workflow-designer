// ─── Core Domain Types ────────────────────────────────────────────────────────

export type NodeType = 'start' | 'task' | 'approval' | 'automation' | 'end';

export interface WorkflowNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: {
    label: string;
    config: Record<string, unknown>;
    validationErrors?: string[];
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

// ─── Form Field Config ─────────────────────────────────────────────────────────

export type FieldType = 'text' | 'textarea' | 'date' | 'number' | 'select';

export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  placeholder?: string;
}

// ─── Node Visual Config ────────────────────────────────────────────────────────

export interface NodeVisualConfig {
  label: string;
  color: string;       // accent color (text, borders)
  bgClass: string;     // tailwind bg class
  borderClass: string; // tailwind border class
  icon: string;
  fields: FormField[];
}

// ─── API Types ─────────────────────────────────────────────────────────────────

export interface Automation {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  step: number;
  nodeId: string;
  nodeType: NodeType | 'error' | 'complete';
  label: string;
  message: string;
  status: 'success' | 'error' | 'skipped';
  timestamp: string;
}

// ─── Store Types ───────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string[]>; // nodeId → error messages
  globalErrors: string[];
}

export interface HistorySnapshot {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  validationResult: ValidationResult | null;
  undoStack: HistorySnapshot[];
  redoStack: HistorySnapshot[];
}

export interface WorkflowActions {
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  updateNodeConfig: (id: string, config: Record<string, unknown>) => void;
  updateNodePosition: (id: string, position: { x: number; y: number }) => void;
  deleteNode: (id: string) => void;
  setNodes: (nodes: WorkflowNode[]) => void;
  addEdge: (edge: WorkflowEdge) => void;
  deleteEdge: (id: string) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  selectNode: (id: string | null) => void;
  validateWorkflow: () => ValidationResult;
  clearValidation: () => void;
  loadWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void;
  clearWorkflow: () => void;
  undo: () => void;
  redo: () => void;
}

export type WorkflowStore = WorkflowState & WorkflowActions;
