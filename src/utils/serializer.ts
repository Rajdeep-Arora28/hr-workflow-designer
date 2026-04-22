import type { WorkflowNode, WorkflowEdge } from '@/types/workflowTypes';

export interface SerializedWorkflow {
  version: string;
  exportedAt: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── Export ────────────────────────────────────────────────────────────────────

export function serializeWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): SerializedWorkflow {
  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    nodes,
    edges,
  };
}

export function exportAsJSON(nodes: WorkflowNode[], edges: WorkflowEdge[]): void {
  const payload = serializeWorkflow(nodes, edges);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workflow-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Import ────────────────────────────────────────────────────────────────────

export function deserializeWorkflow(json: string): { nodes: WorkflowNode[]; edges: WorkflowEdge[] } {
  const parsed: unknown = JSON.parse(json);

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('nodes' in parsed) ||
    !('edges' in parsed)
  ) {
    throw new Error('Invalid workflow JSON: missing nodes or edges fields.');
  }

  const { nodes, edges } = parsed as SerializedWorkflow;

  if (!Array.isArray(nodes) || !Array.isArray(edges)) {
    throw new Error('Invalid workflow JSON: nodes and edges must be arrays.');
  }

  return { nodes, edges };
}

export function importFromFile(): Promise<{ nodes: WorkflowNode[]; edges: WorkflowEdge[] }> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return reject(new Error('No file selected'));
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const result = deserializeWorkflow(ev.target?.result as string);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
