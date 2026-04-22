import { useCallback, useRef, useState, useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { simulateWorkflow } from '@/api/mockApi';
import type { SimulationStep } from '@/types/workflowTypes';
import { NODE_CONFIG } from '@/types/nodeConfig';

const STEP_ICONS: Record<string, string> = {
  start: '▶',
  task: '✓',
  approval: '◈',
  automation: '⚙',
  end: '■',
  error: '✗',
  complete: '✦',
};

function stepColor(step: SimulationStep): string {
  if (step.status === 'error') return '#ef4444';
  if (step.nodeType === 'complete') return '#22c55e';
  const cfg = NODE_CONFIG[step.nodeType as string];
  return cfg?.color ?? '#94a3b8';
}

export function SimulationPanel() {
  const nodes = useWorkflowStore(s => s.nodes);
  const edges = useWorkflowStore(s => s.edges);
  const validateWorkflow = useWorkflowStore(s => s.validateWorkflow);

  const [logs, setLogs] = useState<SimulationStep[]>([]);
  const [running, setRunning] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new log
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleRun = useCallback(async () => {
    // First validate
    const result = validateWorkflow();
    if (result.globalErrors.length > 0) {
      setValidationErrors(result.globalErrors);
      setLogs([]);
      return;
    }
    setValidationErrors([]);
    setRunning(true);
    setLogs([]);

    try {
      await simulateWorkflow(nodes, edges, step => {
        setLogs(prev => [...prev, step]);
      });
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setRunning(false);
    }
  }, [nodes, edges, validateWorkflow]);

  const handleClear = () => {
    setLogs([]);
    setValidationErrors([]);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
          Execution Log
        </span>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={running || nodes.length === 0}
            className={`
              flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border
              transition-all duration-150
              ${running || nodes.length === 0
                ? 'opacity-40 cursor-not-allowed border-green-900 text-green-600 bg-green-950/20'
                : 'border-green-700 text-green-400 bg-green-950/40 hover:bg-green-900/50 hover:border-green-600'
              }
            `}
          >
            {running ? (
              <>
                <span className="inline-block animate-spin">↻</span>
                Running…
              </>
            ) : (
              <>▶ Run Workflow</>
            )}
          </button>

          <button
            onClick={handleClear}
            className="text-xs text-slate-600 hover:text-slate-400 border border-border rounded-lg px-2 py-1.5 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="mx-3 mt-2 p-2 rounded-lg bg-red-950/40 border border-red-900/50 shrink-0">
          {validationErrors.map((err, i) => (
            <p key={i} className="text-[10px] text-red-400">
              ⚠ {err}
            </p>
          ))}
        </div>
      )}

      {/* Log list */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto py-1">
        {logs.length === 0 && !running && (
          <div className="flex items-center justify-center h-full text-[11px] text-slate-700">
            Press Run to execute the workflow
          </div>
        )}

        {logs.map((log, i) => {
          const color = stepColor(log);
          return (
            <div
              key={i}
              className="flex items-start gap-3 px-4 py-2 border-b border-[#0a0f1a] hover:bg-white/[0.01] transition-colors"
            >
              {/* Step number */}
              <span className="text-[10px] text-slate-700 font-mono w-4 shrink-0 pt-0.5">
                {log.nodeType !== 'complete' ? log.step : ''}
              </span>

              {/* Icon */}
              <span className="text-sm shrink-0" style={{ color }}>
                {STEP_ICONS[log.nodeType] ?? '•'}
              </span>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium" style={{ color }}>
                  {log.label}
                </p>
                <p className="text-[10px] text-slate-500 leading-snug mt-0.5">
                  {log.message}
                </p>
              </div>

              {/* Timestamp */}
              <span className="text-[9px] text-slate-700 font-mono shrink-0 pt-0.5">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          );
        })}

        {running && (
          <div className="flex items-center gap-2 px-4 py-3 text-[10px] text-slate-600">
            <span className="animate-pulse">●</span>
            Simulating…
          </div>
        )}
      </div>
    </div>
  );
}
