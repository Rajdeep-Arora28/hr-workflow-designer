import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeVisualConfig } from '@/types/workflowTypes';

interface BaseNodeProps {
  id: string;
  selected: boolean;
  cfg: NodeVisualConfig;
  label: string;
  subtitle?: string;
  hasInput: boolean;
  hasOutput: boolean;
  validationErrors?: string[];
}

export const BaseNode = memo(function BaseNode({
  selected,
  cfg,
  label,
  subtitle,
  hasInput,
  hasOutput,
  validationErrors = [],
}: BaseNodeProps) {
  const hasErrors = validationErrors.length > 0;

  return (
    <div
      className={`
        relative rounded-xl border-2 min-w-[160px] max-w-[200px]
        transition-all duration-150 select-none
        ${cfg.bgClass}
        ${hasErrors
          ? 'border-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.2)]'
          : selected
          ? `border-2 shadow-[0_0_0_3px_rgba(255,255,255,0.08)]`
          : cfg.borderClass
        }
      `}
      style={{
        borderColor: hasErrors ? '#ef4444' : selected ? cfg.color : undefined,
        boxShadow: selected && !hasErrors
          ? `0 0 0 3px ${cfg.color}33, 0 8px 24px rgba(0,0,0,0.5)`
          : hasErrors
          ? '0 0 0 3px rgba(239,68,68,0.25)'
          : '0 4px 16px rgba(0,0,0,0.4)',
      }}
    >
      {/* Input Handle */}
      {hasInput && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !border-2 !bg-[#0f172a]"
          style={{ borderColor: cfg.color }}
        />
      )}

      {/* Node Body */}
      <div className="px-3 py-2.5">
        {/* Type badge row */}
        <div className="flex items-center gap-2 mb-1">
          <span style={{ color: cfg.color }} className="text-base leading-none">
            {cfg.icon}
          </span>
          <span
            className="text-[10px] font-bold tracking-widest uppercase"
            style={{ color: cfg.color }}
          >
            {cfg.label}
          </span>
        </div>

        {/* Label */}
        <p className="text-[12px] text-slate-300 font-medium truncate leading-tight">
          {label}
        </p>

        {/* Subtitle */}
        {subtitle && (
          <p className="text-[10px] text-slate-500 truncate mt-0.5">{subtitle}</p>
        )}

        {/* Validation errors */}
        {hasErrors && (
          <div className="mt-1.5 space-y-0.5">
            {validationErrors.slice(0, 2).map((err, i) => (
              <p key={i} className="text-[9px] text-red-400 leading-tight">
                ⚠ {err}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Output Handle */}
      {hasOutput && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-3 !h-3 !border-2"
          style={{ background: cfg.color, borderColor: '#0f172a' }}
        />
      )}
    </div>
  );
});
