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
    <header className="h-14 bg-[#0f172a] border-b border-slate-800 flex items-center px-5 gap-4 shrink-0 z-10">
      {/* Brand */}
      <div className="flex items-center gap-3 mr-4">
        <span className="text-[#60a5fa] text-xl">◈</span>
        <span className="text-lg font-bold text-white tracking-tight">
          HR Workflow
        </span>
        <span className="text-xs text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono">
          Designer
        </span>
      </div>

      <div className="w-px h-5 bg-slate-700" />

      {/* Stats */}
      <span className="text-xs text-slate-400 font-mono">
        {nodes.length} nodes · {edges.length} edges
      </span>

      <div className="flex-1" />

      {/* Validation feedback */}
      {validMsg && (
        <span
          className={`text-sm font-medium ${validMsg.ok ? "text-green-400" : "text-amber-400"}`}
        >
          {validMsg.text}
        </span>
      )}

      {/* Actions */}
      <ToolbarBtn onClick={onValidate} accent="#60a5fa">
        ✓ Validate
      </ToolbarBtn>

      <ToolbarBtn onClick={undo} disabled={undoStack.length === 0}>
        ↺ Undo
      </ToolbarBtn>

      <ToolbarBtn onClick={redo} disabled={redoStack.length === 0}>
        ↻ Redo
      </ToolbarBtn>

      <ToolbarBtn onClick={handleExport}>↑ Export</ToolbarBtn>

      <ToolbarBtn onClick={handleImport}>↓ Import</ToolbarBtn>

      <ToolbarBtn onClick={onClear} accent="#ef4444">
        ✕ Clear
      </ToolbarBtn>
    </header>
  );
}

interface ToolbarBtnProps {
  onClick: () => void;
  accent?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

function ToolbarBtn({ onClick, accent, disabled, children }: ToolbarBtnProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        text-xs font-medium px-3 py-1.5 rounded-lg border transition-all duration-150
        ${
          disabled
            ? "opacity-30 cursor-not-allowed border-slate-700 text-slate-600"
            : "border-slate-700 text-slate-300 bg-[#111827] hover:border-slate-500 hover:text-white"
        }
      `}
      style={
        accent && !disabled ? { color: accent, borderColor: `${accent}44` } : {}
      }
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
      className="shrink-0 border-t border-slate-800 bg-[#0f172a] transition-all duration-200 flex flex-col"
      style={{ height: open ? 220 : 36 }}
    >
      <button
        className="flex items-center gap-2 h-9 px-4 w-full text-left hover:bg-slate-800 transition-colors"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Simulation
        </span>
        <span className="ml-auto text-slate-400 text-xs">
          {open ? "▾" : "▴"}
        </span>
      </button>
      {open && (
        <div className="flex-1 overflow-hidden border-t border-slate-800">
          <SimulationPanel />
        </div>
      )}
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div className="w-screen h-screen flex flex-col bg-[#0f172a] text-slate-200 font-sans overflow-hidden">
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
