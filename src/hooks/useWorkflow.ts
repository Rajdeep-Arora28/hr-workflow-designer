import { useCallback } from 'react';
import type { Connection, NodeDragHandler, OnNodesDelete, OnEdgesDelete } from 'reactflow';
import { useWorkflowStore } from '@/store/workflowStore';
import type { WorkflowEdge } from '@/types/workflowTypes';
import { exportAsJSON, importFromFile } from '@/utils/serializer';

// ─── useWorkflow: encapsulates all canvas-level interactions ──────────────────

export function useWorkflow() {
  const store = useWorkflowStore();

  // Called by React Flow when user connects two nodes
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
      store.addEdge(edge);
    },
    [store]
  );

  // Called by React Flow on node drag end — persist new position
  const onNodeDragStop: NodeDragHandler = useCallback(
    (_event, node) => {
      store.updateNodePosition(node.id, node.position);
    },
    [store]
  );

  // Called when user deletes nodes via keyboard
  const onNodesDelete: OnNodesDelete = useCallback(
    nodes => {
      nodes.forEach(n => store.deleteNode(n.id));
    },
    [store]
  );

  // Called when user deletes edges via keyboard
  const onEdgesDelete: OnEdgesDelete = useCallback(
    edges => {
      edges.forEach(e => store.deleteEdge(e.id));
    },
    [store]
  );

  // Export workflow to JSON file
  const handleExport = useCallback(() => {
    exportAsJSON(store.nodes, store.edges);
  }, [store.nodes, store.edges]);

  // Import workflow from JSON file
  const handleImport = useCallback(async () => {
    try {
      const { nodes, edges } = await importFromFile();
      store.loadWorkflow(nodes, edges);
    } catch (err) {
      console.error('Import failed:', err);
      alert(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }, [store]);

  // Run validation and return result
  const handleValidate = useCallback(() => {
    return store.validateWorkflow();
  }, [store]);

  return {
    nodes: store.nodes,
    edges: store.edges,
    selectedNodeId: store.selectedNodeId,
    validationResult: store.validationResult,
    undoStack: store.undoStack,
    redoStack: store.redoStack,
    // Actions
    addNode: store.addNode,
    selectNode: store.selectNode,
    updateNodeConfig: store.updateNodeConfig,
    deleteNode: store.deleteNode,
    clearWorkflow: store.clearWorkflow,
    clearValidation: store.clearValidation,
    undo: store.undo,
    redo: store.redo,
    setNodes: store.setNodes,
    setEdges: store.setEdges,
    // Derived handlers
    onConnect,
    onNodeDragStop,
    onNodesDelete,
    onEdgesDelete,
    handleExport,
    handleImport,
    handleValidate,
  };
}
