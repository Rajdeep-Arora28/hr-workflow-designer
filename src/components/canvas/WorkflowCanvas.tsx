import { useCallback, useMemo, type DragEvent } from "react";
import ReactFlow, {
  BackgroundVariant,
  type NodeTypes,
  type EdgeTypes,
  type OnSelectionChangeParams,
  type NodeMouseHandler,
  type Connection,
  addEdge as rfAddEdge,
  type Edge,
  MarkerType,
} from "reactflow";
import { Background } from "@reactflow/background";
import { Controls } from "@reactflow/controls";
import { MiniMap } from "@reactflow/minimap";
// @ts-ignore
import "reactflow/dist/style.css";

import { useWorkflowStore } from "@/store/workflowStore";
import { useWorkflow } from "@/hooks/useWorkflow";
import { StartNode } from "@/components/nodes/StartNode";
import { TaskNode } from "@/components/nodes/TaskNode";
import { ApprovalNode } from "@/components/nodes/ApprovalNode";
import { AutomationNode } from "@/components/nodes/AutomationNode";
import { EndNode } from "@/components/nodes/EndNode";
import type { NodeType, WorkflowEdge } from "@/types/workflowTypes";
import { NODE_CONFIG } from "@/types/nodeConfig";

// ─── Register custom node types ───────────────────────────────────────────────

const nodeTypes: NodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automation: AutomationNode,
  end: EndNode,
};

// ─── Mini-map node color ──────────────────────────────────────────────────────

function minimapNodeColor(node: { type?: string }): string {
  return NODE_CONFIG[node.type ?? ""]?.color ?? "#334155";
}

// ─── WorkflowCanvas ──────────────────────────────────────────────────────────

export function WorkflowCanvas() {
  const {
    nodes,
    edges,
    onConnect: baseOnConnect,
    onNodeDragStop,
    onNodesDelete,
    onEdgesDelete,
    addNode,
    selectNode,
    setNodes,
    setEdges,
  } = useWorkflow();

  const addEdge = useWorkflowStore((s) => s.addEdge);

  // Convert store edges to React Flow edge format
  const rfEdges: Edge[] = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        type: "smoothstep",
        style: { stroke: "#334155", strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#475569" },
      })),
    [edges],
  );

  // Handle connections from React Flow
  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const edge: WorkflowEdge = {
        id: `edge_${connection.source}_${connection.target}_${Date.now()}`,
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle ?? undefined,
        targetHandle: connection.targetHandle ?? undefined,
      };
      addEdge(edge);
    },
    [addEdge],
  );

  // Handle edge changes from React Flow (deletions etc.)
  const onEdgesChange = useCallback(
    (changes: Parameters<typeof rfAddEdge>[1]) => {
      // Only handle remove changes here; adds are handled by onConnect
      const removals = (changes as Array<{ type: string; id?: string }>).filter(
        (c) => c.type === "remove",
      );
      removals.forEach((c) => {
        if (c.id) {
          setEdges(edges.filter((e) => e.id !== c.id));
        }
      });
    },
    [edges, setEdges],
  );

  // Handle node changes from React Flow (position, selection, remove)
  const onNodesChange = useCallback(
    (
      changes: Array<{
        type: string;
        id?: string;
        position?: { x: number; y: number };
      }>,
    ) => {
      const removals = changes.filter((c) => c.type === "remove");
      removals.forEach((c) => {
        if (c.id) onNodesDelete([{ id: c.id } as never]);
      });
    },
    [onNodesDelete],
  );

  // Node selection via React Flow
  const onSelectionChange = useCallback(
    ({ nodes: selected }: OnSelectionChangeParams) => {
      selectNode(selected.length === 1 ? selected[0].id : null);
    },
    [selectNode],
  );

  // Directly set selectedNodeId on click — reliable fix for panel not opening
  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      selectNode(node.id);
    },
    [selectNode],
  );

  // Drop from sidebar
  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const type = e.dataTransfer.getData(
        "application/workflow-node-type",
      ) as NodeType;
      if (!type || !NODE_CONFIG[type]) return;

      const bounds = (
        e.currentTarget as HTMLDivElement
      ).getBoundingClientRect();
      const position = {
        x: e.clientX - bounds.left - 80,
        y: e.clientY - bounds.top - 30,
      };
      addNode(type, position);
    },
    [addNode],
  );

  const onDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  return (
    <div className="flex-1 relative" onDrop={onDrop} onDragOver={onDragOver}>
      <ReactFlow
        nodes={nodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        onConnect={onConnect}
        onNodesChange={onNodesChange as never}
        onEdgesChange={onEdgesChange as never}
        onNodeDragStop={onNodeDragStop}
        onNodeClick={onNodeClick}
        onSelectionChange={onSelectionChange}
        deleteKeyCode="Delete"
        fitView
        proOptions={{ hideAttribution: true }}
        style={{ background: "#0f172a" }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={3}
          size={1}
          color="#1e293b"
        />
        <Controls
          className="!bg-panel !border-border !shadow-none"
          style={{ bottom: 16, left: 16 }}
        />
        <MiniMap
          nodeColor={minimapNodeColor}
          maskColor="rgba(8,12,18,0.85)"
          className="!bg-panel !border !border-border"
          style={{ bottom: 16, right: 16 }}
        />
      </ReactFlow>
    </div>
  );
}
