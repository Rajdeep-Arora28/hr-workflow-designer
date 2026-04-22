import { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';
import { NODE_CONFIG } from '@/types/nodeConfig';
import type { WorkflowNode } from '@/types/workflowTypes';

type StartNodeProps = NodeProps<WorkflowNode['data']>;

export const StartNode = memo(function StartNode({ id, selected, data }: StartNodeProps) {
  const cfg = NODE_CONFIG['start'];
  const subtitle = (data.config['triggerName'] as string) || 'Not configured';

  return (
    <BaseNode
      id={id}
      selected={selected}
      cfg={cfg}
      label={data.label}
      subtitle={subtitle}
      hasInput={false}
      hasOutput={true}
      validationErrors={data.validationErrors}
    />
  );
});
