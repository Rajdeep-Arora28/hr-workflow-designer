import { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { BaseNode } from './BaseNode';
import { NODE_CONFIG } from '@/types/nodeConfig';
import type { WorkflowNode } from '@/types/workflowTypes';

type ApprovalNodeProps = NodeProps<WorkflowNode['data']>;

export const ApprovalNode = memo(function ApprovalNode({ id, selected, data }: ApprovalNodeProps) {
  const cfg = NODE_CONFIG['approval'];
  const title = (data.config['title'] as string) || 'Approval Required';
  const approver = (data.config['approver'] as string) || '';
  const subtitle = approver ? `Approver: ${approver}` : 'No approver set';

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
