import type { DragEvent } from "react";
import { NODE_CONFIG } from "@/types/nodeConfig";
import type { NodeType } from "@/types/workflowTypes";

const NODE_ORDER: NodeType[] = [
  "start",
  "task",
  "approval",
  "automation",
  "end",
];

const DESCRIPTIONS: Record<NodeType, string> = {
  start: "Entry point of the workflow",
  task: "Assign a manual task to a person",
  approval: "Require sign-off before continuing",
  automation: "Run an automated action",
  end: "Terminate the workflow",
};

export function NodeSidebar() {
  const onDragStart = (e: DragEvent<HTMLDivElement>, type: NodeType) => {
    e.dataTransfer.setData("application/workflow-node-type", type);
    e.dataTransfer.effectAllowed = "copy";
  };

  return (
    <aside className="w-52 bg-panel border-r border-border flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <p className="text-xs font-semibold uppercase tracking-wide text-white">
          Node Palette
        </p>
        <p className="text-xs text-slate-400 mt-1">Drag onto canvas to add</p>
      </div>

      {/* Node items */}
      <div className="flex flex-col gap-1.5 p-3">
        {NODE_ORDER.map((type) => {
          const cfg = NODE_CONFIG[type];
          return (
            <div
              key={type}
              draggable
              onDragStart={(e) => onDragStart(e, type)}
              className={`
                flex items-start gap-3 p-3 rounded-xl border cursor-grab active:cursor-grabbing
                transition-all duration-150 select-none group
                ${cfg.bgClass} ${cfg.borderClass}
              `}
              style={{
                ["--hover-glow" as string]: `${cfg.color}22`,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow =
                  `0 0 16px ${cfg.color}33`;
                (e.currentTarget as HTMLDivElement).style.transform =
                  "translateX(2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = "";
                (e.currentTarget as HTMLDivElement).style.transform = "";
              }}
            >
              <span
                className="text-base mt-0.5 leading-none"
                style={{ color: cfg.color }}
              >
                {cfg.icon}
              </span>
              <div className="min-w-0">
                <p
                  className="text-xs font-semibold"
                  style={{ color: cfg.color }}
                >
                  {cfg.label}
                </p>
                <p className="text-[10px] text-slate-600 leading-snug mt-0.5">
                  {DESCRIPTIONS[type]}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tips */}
      <div className="mt-auto px-4 pb-4 pt-2 border-t border-border">
        <p className="text-[11px] text-slate-200 leading-relaxed">
          <span className="text-white font-semibold">Tips:</span>
          <br />• Click a node to configure
          <br />• Drag output port → input port to connect
          <br />• Click an edge to delete it
          <br />• Del key removes selected nodes
        </p>
      </div>
    </aside>
  );
}
