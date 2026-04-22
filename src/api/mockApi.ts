import type { Automation, SimulationStep, WorkflowNode, WorkflowEdge } from '@/types/workflowTypes';
import { NODE_CONFIG } from '@/types/nodeConfig';

const SIMULATED_DELAY = 120; // ms per step

// ─── Helpers ───────────────────────────────────────────────────────────────────

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function buildAdjacency(edges: WorkflowEdge[]): Record<string, string[]> {
  const adj: Record<string, string[]> = {};
  edges.forEach(e => {
    if (!adj[e.source]) adj[e.source] = [];
    adj[e.source].push(e.target);
  });
  return adj;
}

function buildSimulationMessage(node: WorkflowNode): string {
  const cfg = node.data.config;
  switch (node.type) {
    case 'start':
      return `Workflow triggered: "${cfg['triggerName'] as string ?? 'HR Process'}" via ${cfg['triggeredBy'] as string ?? 'Manual'}`;
    case 'task':
      return `Task "${cfg['title'] as string ?? 'Untitled'}" assigned to ${cfg['assignee'] as string ?? 'Unassigned'} [Priority: ${cfg['priority'] as string ?? 'Medium'}]`;
    case 'approval':
      return `Approval request "${cfg['title'] as string ?? 'Approval'}" sent to ${cfg['approver'] as string ?? 'Manager'} (timeout: ${cfg['timeout'] as string ?? '3'} days)`;
    case 'automation':
      return `Executing automation action: ${cfg['action'] as string ?? 'N/A'} — ${cfg['title'] as string ?? 'Untitled'}`;
    case 'end':
      return `Workflow completed with status: ${cfg['status'] as string ?? 'Completed'}`;
    default:
      return `Processing node: ${node.type}`;
  }
}

// ─── GET /automations ─────────────────────────────────────────────────────────

export async function getAutomations(): Promise<Automation[]> {
  await delay(200);
  return [
    { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
    { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
    { id: 'notify_slack', label: 'Notify Slack', params: ['channel', 'message'] },
    { id: 'update_hris', label: 'Update HRIS', params: ['employeeId', 'field', 'value'] },
    { id: 'create_account', label: 'Create Account', params: ['email', 'role', 'department'] },
  ];
}

// ─── POST /simulate ───────────────────────────────────────────────────────────

export async function simulateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  onStep: (step: SimulationStep) => void
): Promise<SimulationStep[]> {
  const steps: SimulationStep[] = [];
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const adj = buildAdjacency(edges);
  const startNode = nodes.find(n => n.type === 'start');

  if (!startNode) {
    const errStep: SimulationStep = {
      step: 0,
      nodeId: '',
      nodeType: 'error',
      label: 'Error',
      message: 'Cannot simulate: No Start node found.',
      status: 'error',
      timestamp: new Date().toISOString(),
    };
    onStep(errStep);
    return [errStep];
  }

  const queue: string[] = [startNode.id];
  const visited = new Set<string>();
  let stepNum = 0;

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    const node = nodeMap.get(id);
    if (!node) continue;

    await delay(SIMULATED_DELAY);

    const cfg = NODE_CONFIG[node.type];
    const step: SimulationStep = {
      step: ++stepNum,
      nodeId: id,
      nodeType: node.type,
      label: node.data.label ?? cfg.label,
      message: buildSimulationMessage(node),
      status: 'success',
      timestamp: new Date().toISOString(),
    };

    steps.push(step);
    onStep(step);

    (adj[id] ?? []).forEach(next => queue.push(next));
  }

  // Final completion step
  await delay(SIMULATED_DELAY);
  const doneStep: SimulationStep = {
    step: ++stepNum,
    nodeId: '',
    nodeType: 'complete',
    label: 'Done',
    message: `✓ Simulation complete — ${stepNum - 1} node(s) executed successfully.`,
    status: 'success',
    timestamp: new Date().toISOString(),
  };
  steps.push(doneStep);
  onStep(doneStep);

  return steps;
}
