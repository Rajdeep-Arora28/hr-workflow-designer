import { create } from "zustand";
import type {
  WorkflowStore,
  WorkflowNode,
  WorkflowEdge,
  NodeType,
  ValidationResult,
  HistorySnapshot,
} from "@/types/workflowTypes";
import { NODE_CONFIG } from "@/types/nodeConfig";
import {
  validateWorkflow as runValidation,
  applyValidationToNodes,
} from "@/utils/validation";

const MAX_HISTORY = 50;

function snapshot(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): HistorySnapshot {
  return {
    nodes: JSON.parse(JSON.stringify(nodes)) as WorkflowNode[],
    edges: JSON.parse(JSON.stringify(edges)) as WorkflowEdge[],
  };
}

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  // ─── Initial State ───────────────────────────────────────────────────────────
  nodes: [],
  edges: [],
  selectedNodeId: null,
  validationResult: null,
  undoStack: [],
  redoStack: [],

  // ─── Snapshot helpers ────────────────────────────────────────────────────────
  // (internal, used inside actions below)

  // ─── Node Actions ────────────────────────────────────────────────────────────

  addNode: (type: NodeType, position: { x: number; y: number }) => {
    const { nodes, edges, undoStack } = get();

    if (type === "start" && nodes.some((n) => n.type === "start")) {
      console.warn("Only one Start node is allowed.");
      return;
    }

    const cfg = NODE_CONFIG[type];
    const newNode: WorkflowNode = {
      id: `${type}_${Date.now()}`,
      type,
      position,
      data: {
        label: cfg.label,
        config: {},
        validationErrors: [],
      },
    };

    set({
      nodes: [...nodes, newNode],
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
      validationResult: null,
    });
  },

  updateNodeConfig: (id: string, config: Record<string, unknown>) => {
    const { nodes, edges, undoStack } = get();
    set({
      nodes: nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, config } } : n,
      ),
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
      validationResult: null,
    });
  },

  updateNodePosition: (id: string, position: { x: number; y: number }) => {
    const { nodes, edges, undoStack } = get();
    set({
      nodes: nodes.map((n) => (n.id === id ? { ...n, position } : n)),
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
      validationResult: null,
    });
  },

  deleteNode: (id: string) => {
    const { nodes, edges, undoStack } = get();
    set({
      nodes: nodes.filter((n) => n.id !== id),
      edges: edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
      validationResult: null,
    });
  },

  setNodes: (nodes: WorkflowNode[]) => {
    set({ nodes });
  },

  // ─── Edge Actions ────────────────────────────────────────────────────────────

  addEdge: (edge: WorkflowEdge) => {
    const { edges, nodes, undoStack } = get();
    const duplicate = edges.some(
      (e) => e.source === edge.source && e.target === edge.target,
    );
    if (duplicate) return;
    set({
      edges: [...edges, edge],
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
      validationResult: null,
    });
  },

  deleteEdge: (id: string) => {
    const { edges, nodes, undoStack } = get();
    set({
      edges: edges.filter((e) => e.id !== id),
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
      validationResult: null,
    });
  },

  setEdges: (edges: WorkflowEdge[]) => {
    set({ edges });
  },

  // ─── Selection ───────────────────────────────────────────────────────────────

  selectNode: (id: string | null) => {
    set({ selectedNodeId: id });
  },

  // ─── Validation ──────────────────────────────────────────────────────────────

  validateWorkflow: (): ValidationResult => {
    const { nodes, edges } = get();
    const result = runValidation(nodes, edges);
    const updatedNodes = applyValidationToNodes(nodes, result);
    set({ nodes: updatedNodes, validationResult: result });
    return result;
  },

  clearValidation: () => {
    const { nodes } = get();
    set({
      validationResult: null,
      nodes: nodes.map((n) => ({
        ...n,
        data: { ...n.data, validationErrors: [] },
      })),
    });
  },

  // ─── Load / Clear ────────────────────────────────────────────────────────────

  loadWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
    set({
      nodes,
      edges,
      selectedNodeId: null,
      validationResult: null,
      undoStack: [],
      redoStack: [],
    });
  },

  clearWorkflow: () => {
    const { nodes, edges, undoStack } = get();
    set({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      validationResult: null,
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      redoStack: [],
    });
  },

  // ─── Undo / Redo ─────────────────────────────────────────────────────────────

  undo: () => {
    const { undoStack, nodes, edges, redoStack } = get();
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    set({
      nodes: prev.nodes,
      edges: prev.edges,
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      selectedNodeId: null,
      validationResult: null,
    });
  },

  redo: () => {
    const { redoStack, nodes, edges, undoStack } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    set({
      nodes: next.nodes,
      edges: next.edges,
      redoStack: redoStack.slice(0, -1),
      undoStack: [...undoStack.slice(-MAX_HISTORY), snapshot(nodes, edges)],
      selectedNodeId: null,
      validationResult: null,
    });
  },
}));
