import type { WorkflowNode, WorkflowEdge, ValidationResult } from '@/types/workflowTypes';

// ─── Cycle Detection (DFS) ─────────────────────────────────────────────────────

function hasCycle(nodes: WorkflowNode[], edges: WorkflowEdge[]): boolean {
  const adj: Record<string, string[]> = {};
  nodes.forEach(n => { adj[n.id] = []; });
  edges.forEach(e => { adj[e.source]?.push(e.target); });

  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color: Record<string, number> = {};
  nodes.forEach(n => { color[n.id] = WHITE; });

  function dfs(id: string): boolean {
    color[id] = GRAY;
    for (const neighbor of (adj[id] ?? [])) {
      if (color[neighbor] === GRAY) return true;
      if (color[neighbor] === WHITE && dfs(neighbor)) return true;
    }
    color[id] = BLACK;
    return false;
  }

  return nodes.some(n => color[n.id] === WHITE && dfs(n.id));
}

// ─── Disconnected Node Detection ───────────────────────────────────────────────

function findDisconnectedNodes(nodes: WorkflowNode[], edges: WorkflowEdge[]): Set<string> {
  if (nodes.length <= 1) return new Set();
  const connected = new Set<string>();
  edges.forEach(e => { connected.add(e.source); connected.add(e.target); });
  return new Set(nodes.map(n => n.id).filter(id => !connected.has(id)));
}

// ─── Main Validator ────────────────────────────────────────────────────────────

export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): ValidationResult {
  const errors: Record<string, string[]> = {};
  const globalErrors: string[] = [];

  const addNodeError = (id: string, msg: string) => {
    if (!errors[id]) errors[id] = [];
    errors[id].push(msg);
  };

  // Rule 1: Exactly one Start node
  const startNodes = nodes.filter(n => n.type === 'start');
  if (startNodes.length === 0) {
    globalErrors.push('Missing Start node — every workflow must begin with exactly one Start node.');
  } else if (startNodes.length > 1) {
    startNodes.forEach(n => addNodeError(n.id, 'Only one Start node is allowed.'));
    globalErrors.push('Multiple Start nodes detected.');
  }

  // Rule 2: At least one End node
  const endNodes = nodes.filter(n => n.type === 'end');
  if (endNodes.length === 0) {
    globalErrors.push('Missing End node — every workflow must have at least one End node.');
  }

  // Rule 3: Disconnected nodes
  const disconnected = findDisconnectedNodes(nodes, edges);
  disconnected.forEach(id => addNodeError(id, 'Node is not connected to any edge.'));

  // Rule 4: Cycles
  if (hasCycle(nodes, edges)) {
    globalErrors.push('Cycle detected — workflows must be acyclic (DAG).');
    // Try to identify which nodes are in the cycle
    nodes.forEach(n => {
      if (!disconnected.has(n.id)) {
        // Mark cycle participants (simplified — we mark all non-disconnected non-start/end nodes)
        // A more precise approach would trace DFS back edges
      }
    });
  }

  // Rule 5: Node-level field validation (required fields)
  nodes.forEach(n => {
    const config = n.data.config;
    // Validate required fields based on node type
    const requiredByType: Record<string, string[]> = {
      start: ['triggerName'],
      task: ['title'],
      approval: ['title', 'approver'],
      automation: ['title', 'action'],
      end: ['status'],
    };
    const required = requiredByType[n.type] ?? [];
    required.forEach(field => {
      const val = config[field];
      if (!val || (typeof val === 'string' && val.trim() === '')) {
        addNodeError(n.id, `Required field "${field}" is missing.`);
      }
    });
  });

  return {
    valid: Object.keys(errors).length === 0 && globalErrors.length === 0,
    errors,
    globalErrors,
  };
}

// ─── Apply validation errors back to nodes ────────────────────────────────────

export function applyValidationToNodes(
  nodes: WorkflowNode[],
  result: ValidationResult
): WorkflowNode[] {
  return nodes.map(n => ({
    ...n,
    data: {
      ...n.data,
      validationErrors: result.errors[n.id] ?? [],
    },
  }));
}
