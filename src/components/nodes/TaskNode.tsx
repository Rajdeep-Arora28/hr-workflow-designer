import { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';
import { NODE_CONFIG } from '@/types/nodeConfig';
import type { WorkflowNode } from '@/types/workflowTypes';

type TaskNodeProps = NodeProps<WorkflowNode['data']>;

export const TaskNode = memo(function TaskNode({ id, selected, data }: TaskNodeProps) {
  const cfg = NODE_CONFIG['task'];
  const title = (data.config['title'] as string) || 'Untitled Task';
  const assignee = (data.config['assignee'] as string) || '';
  const subtitle = assignee ? `→ ${assignee}` : 'Unassigned';

  return (
    <BaseNode
      id={id}
      selected={selected}
      cfg={cfg}
      label={title}
      subtitle={subtitle}
      hasInput={true}
      hasOutput={true}
      validationErrors={data.validationErrors}
    />
  );
});
