import { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';
import { NODE_CONFIG } from '@/types/nodeConfig';
import type { WorkflowNode } from '@/types/workflowTypes';

type EndNodeProps = NodeProps<WorkflowNode['data']>;

export const EndNode = memo(function EndNode({ id, selected, data }: EndNodeProps) {
  const cfg = NODE_CONFIG['end'];
  const status = (data.config['status'] as string) || 'Not configured';
  const notify = (data.config['notifyEmail'] as string) || '';
  const subtitle = notify ? `Notify: ${notify}` : status;

  return (
    <BaseNode
      id={id}
      selected={selected}
      cfg={cfg}
      label={data.label}
      subtitle={subtitle}
      hasInput={true}
      hasOutput={false}
      validationErrors={data.validationErrors}
    />
  );
});
