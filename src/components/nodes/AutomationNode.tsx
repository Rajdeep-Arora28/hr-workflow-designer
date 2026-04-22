import { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';
import { NODE_CONFIG } from '@/types/nodeConfig';
import type { WorkflowNode } from '@/types/workflowTypes';

type AutomationNodeProps = NodeProps<WorkflowNode['data']>;

export const AutomationNode = memo(function AutomationNode({ id, selected, data }: AutomationNodeProps) {
  const cfg = NODE_CONFIG['automation'];
  const title = (data.config['title'] as string) || 'Automation';
  const action = (data.config['action'] as string) || '';
  const subtitle = action ? `Action: ${action}` : 'No action configured';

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
