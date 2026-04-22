import { useState, useCallback } from "react";
import { WorkflowCanvas } from "@/components/canvas/WorkflowCanvas";
import { NodeSidebar } from "@/components/sidebar/NodeSidebar";
import { NodeFormPanel } from "@/components/forms/NodeFormPanel";
import { SimulationPanel } from "@/components/sandbox/SimulationPanel";
import { useWorkflow } from "@/hooks/useWorkflow";

// ─── Toolbar ──────────────────────────────────────────────────────────────────

function Toolbar() {
  const {
    nodes,
    edges,
    undoStack,
    redoStack,
    handleExport,
    handleImport,
    handleValidate,
    clearWorkflow,
    undo,
    redo,
    clearValidation,
  } = useWorkflow();

  const [validMsg, setValidMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  const onValidate = useCallback(() => {
    const result = handleValidate();
    if (result.valid) {
      setValidMsg({ text: "✓ Workflow is valid", ok: true });
    } else {
      const count =
        Object.keys(result.errors).length + result.globalErrors.length;
      setValidMsg({ text: `⚠ ${count} issue(s) found`, ok: false });
    }
    setTimeout(() => setValidMsg(null), 3000);
  }, [handleValidate]);

  const onClear = useCallback(() => {
    if (nodes.length === 0 || confirm("Clear all nodes and edges?")) {
      clearWorkflow();
      clearValidation();
    }
  }, [nodes.length, clearWorkflow, clearValidation]);

  return (
    <header className="h-12 bg-[#050810] border-b border-border flex items-center px-4 gap-3 shrink-0 z-10">
      {/* Brand */}
      <div className="flex items-center gap-2.5 mr-3">
        <span className="text-[#60a5fa] text-lg">◈</span>
        <span className="text-2xl font-bold text-slate-200 tracking-tight font-sans">
          HR Workflow
        </span>
        <span className="text-[10px] text-slate-600 bg-[#0f172a] px-2 py-0.5 rounded border border-border font-mono">
          Designer
        </span>
      </div>

      <div className="w-px h-5 bg-border" />

      {/* Stats */}
      <span className="text-[10px] text-slate-700 font-mono">
        {nodes.length} nodes · {edges.length} edges
      </span>

      <div className="flex-1" />

      {/* Validation feedback */}
      {validMsg && (
        <span
          className={`text-xs font-medium transition-opacity ${validMsg.ok ? "text-green-400" : "text-amber-400"}`}
        >
          {validMsg.text}
        </span>
      )}

      {/* Actions */}
      <ToolbarBtn
        onClick={onValidate}
        accent="#60a5fa"
        title="Validate workflow"
      >
        ✓ Validate
      </ToolbarBtn>

      <ToolbarBtn onClick={undo} disabled={undoStack.length === 0} title="Undo">
        ↺ Undo
      </ToolbarBtn>

      <ToolbarBtn onClick={redo} disabled={redoStack.length === 0} title="Redo">
        ↻ Redo
      </ToolbarBtn>

      <ToolbarBtn onClick={handleExport} title="Export workflow as JSON">
        ↑ Export
      </ToolbarBtn>

      <ToolbarBtn onClick={handleImport} title="Import workflow from JSON">
        ↓ Import
      </ToolbarBtn>

      <ToolbarBtn onClick={onClear} accent="#ef4444" title="Clear canvas">
        ✕ Clear
      </ToolbarBtn>
    </header>
  );
}

interface ToolbarBtnProps {
  onClick: () => void;
  accent?: string;
  disabled?: boolean;
  title?: string;
  children: React.ReactNode;
}

function ToolbarBtn({
  onClick,
  accent,
  disabled,
  title,
  children,
}: ToolbarBtnProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        text-[11px] font-medium px-3 py-1.5 rounded-lg border transition-all duration-150
        ${
          disabled
            ? "opacity-30 cursor-not-allowed border-border text-slate-600"
            : "border-border text-slate-500 bg-surface hover:border-slate-600 hover:text-slate-300"
        }
      `}
      style={
        accent && !disabled ? { color: accent, borderColor: `${accent}44` } : {}
      }
      onMouseEnter={(e) => {
        if (!disabled && accent)
          (e.currentTarget as HTMLButtonElement).style.borderColor = accent;
      }}
      onMouseLeave={(e) => {
        if (!disabled && accent)
          (e.currentTarget as HTMLButtonElement).style.borderColor =
            `${accent}44`;
      }}
    >
      {children}
    </button>
  );
}

// ─── Bottom Panel ─────────────────────────────────────────────────────────────

function BottomPanel() {
  const [open, setOpen] = useState(true);

  return (
    <div
      className="shrink-0 border-t border-border bg-panel transition-all duration-200 flex flex-col"
      style={{ height: open ? 220 : 36 }}
    >
      <button
        className="flex items-center gap-2 h-9 px-4 w-full text-left hover:bg-white/[0.01] transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
          Simulation
        </span>
        <span className="ml-auto text-slate-700 text-xs">
          {open ? "▾" : "▴"}
        </span>
      </button>
      {open && (
        <div className="flex-1 overflow-hidden border-t border-border">
          <SimulationPanel />
        </div>
      )}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div className="w-screen h-screen flex flex-col bg-canvas text-slate-300 font-sans overflow-hidden">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        <NodeSidebar />
        <WorkflowCanvas />
        <NodeFormPanel />
      </div>
      <BottomPanel />
    </div>
  );
}
