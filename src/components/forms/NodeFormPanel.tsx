import { useCallback, useEffect, useState } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { NODE_CONFIG } from '@/types/nodeConfig';
import { DynamicForm } from './DynamicForm';

export function NodeFormPanel() {
  const selectedNodeId = useWorkflowStore(s => s.selectedNodeId);
  const nodes = useWorkflowStore(s => s.nodes);
  const updateNodeConfig = useWorkflowStore(s => s.updateNodeConfig);
  const deleteNode = useWorkflowStore(s => s.deleteNode);
  const selectNode = useWorkflowStore(s => s.selectNode);

  const node = nodes.find(n => n.id === selectedNodeId) ?? null;

  // Local form state — synced from store on node change
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (node) {
      setFormValues(node.data.config ?? {});
    }
  }, [node?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = useCallback(
    (name: string, value: string) => {
      if (!node) return;
      const updated = { ...formValues, [name]: value };
      setFormValues(updated);
      updateNodeConfig(node.id, updated);
    },
    [node, formValues, updateNodeConfig]
  );

  const handleDelete = useCallback(() => {
    if (!node) return;
    deleteNode(node.id);
  }, [node, deleteNode]);

  // ─── Empty state ─────────────────────────────────────────────────────────────
  if (!node) {
    return (
      <aside className="w-64 bg-panel border-l border-border flex flex-col items-center justify-center text-center p-6 gap-3 animate-fade-in">
        <div className="text-4xl opacity-20">◈</div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Select a node on the canvas to configure its properties
        </p>
      </aside>
    );
  }

  const cfg = NODE_CONFIG[node.type];
  const errors = node.data.validationErrors ?? [];

  return (
    <aside className="w-64 bg-panel border-l border-border flex flex-col overflow-hidden animate-slide-in">
      {/* ── Header ── */}
      <div
        className="px-4 py-3 border-b border-border flex items-start gap-3"
        style={{ borderLeftColor: cfg.color, borderLeftWidth: 3 }}
      >
        <span className="text-xl mt-0.5" style={{ color: cfg.color }}>
          {cfg.icon}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: cfg.color }}>
            {cfg.label}
          </p>
          <p className="text-[10px] text-slate-600 font-mono truncate mt-0.5">{node.id}</p>
        </div>
        <button
          onClick={() => selectNode(null)}
          className="text-slate-600 hover:text-slate-400 text-lg leading-none mt-0.5 transition-colors"
          title="Close panel"
        >
          ×
        </button>
      </div>

      {/* ── Validation errors ── */}
      {errors.length > 0 && (
        <div className="mx-3 mt-3 p-2 rounded-lg bg-red-950/40 border border-red-900/60">
          {errors.map((err, i) => (
            <p key={i} className="text-[10px] text-red-400 leading-snug">
              ⚠ {err}
            </p>
          ))}
        </div>
      )}

      {/* ── Form fields ── */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <DynamicForm
          fields={cfg.fields}
          values={formValues}
          onChange={handleChange}
        />
      </div>

      {/* ── Footer ── */}
      <div className="px-4 py-3 border-t border-border">
        <button
          onClick={handleDelete}
          className="w-full text-xs font-semibold text-red-400 border border-red-900/60 rounded-lg py-2 hover:bg-red-950/50 transition-colors"
        >
          Delete Node
        </button>
      </div>
    </aside>
  );
}
