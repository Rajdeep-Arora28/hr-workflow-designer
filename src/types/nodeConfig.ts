import type { NodeVisualConfig } from './workflowTypes';

export const NODE_CONFIG: Record<string, NodeVisualConfig> = {
  start: {
    label: 'Start',
    color: '#22c55e',
    bgClass: 'bg-[#052e16]',
    borderClass: 'border-[#16a34a]',
    icon: '▶',
    fields: [
      { name: 'triggerName', label: 'Trigger Name', type: 'text', required: true, placeholder: 'e.g. New Employee Hired' },
      { name: 'triggeredBy', label: 'Triggered By', type: 'select', options: ['Manual', 'HRIS Event', 'Schedule', 'Webhook'] },
    ],
  },
  task: {
    label: 'Task',
    color: '#60a5fa',
    bgClass: 'bg-[#0c1a2e]',
    borderClass: 'border-[#2563eb]',
    icon: '✓',
    fields: [
      { name: 'title', label: 'Task Title', type: 'text', required: true, placeholder: 'e.g. Send welcome email' },
      { name: 'assignee', label: 'Assignee', type: 'text', placeholder: 'e.g. hr@company.com' },
      { name: 'dueDate', label: 'Due Date', type: 'date' },
      { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'Medium', 'High', 'Critical'] },
      { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Task details...' },
    ],
  },
  approval: {
    label: 'Approval',
    color: '#f59e0b',
    bgClass: 'bg-[#1c1206]',
    borderClass: 'border-[#d97706]',
    icon: '◈',
    fields: [
      { name: 'title', label: 'Approval Title', type: 'text', required: true, placeholder: 'e.g. Manager Sign-off' },
      { name: 'approver', label: 'Approver', type: 'text', required: true, placeholder: 'e.g. manager@company.com' },
      { name: 'timeout', label: 'Timeout (days)', type: 'number', placeholder: '3' },
      { name: 'escalateTo', label: 'Escalate To', type: 'text', placeholder: 'e.g. director@company.com' },
    ],
  },
  automation: {
    label: 'Automation',
    color: '#a78bfa',
    bgClass: 'bg-[#130c1f]',
    borderClass: 'border-[#7c3aed]',
    icon: '⚙',
    fields: [
      { name: 'title', label: 'Automation Title', type: 'text', required: true, placeholder: 'e.g. Send Offer Letter' },
      { name: 'action', label: 'Action', type: 'select', required: true, options: ['send_email', 'generate_doc', 'notify_slack', 'update_hris', 'create_account'] },
      { name: 'params', label: 'Parameters (JSON)', type: 'textarea', placeholder: '{"to": "{{employee.email}}"}' },
      { name: 'retryOnFail', label: 'Retry on Failure', type: 'select', options: ['No', 'Yes (1x)', 'Yes (3x)'] },
    ],
  },
  end: {
    label: 'End',
    color: '#f43f5e',
    bgClass: 'bg-[#1a0710]',
    borderClass: 'border-[#e11d48]',
    icon: '■',
    fields: [
      { name: 'status', label: 'Final Status', type: 'select', required: true, options: ['Completed', 'Rejected', 'Cancelled', 'Escalated'] },
      { name: 'notifyEmail', label: 'Notify Email', type: 'text', placeholder: 'e.g. hr@company.com' },
      { name: 'notes', label: 'Completion Notes', type: 'textarea', placeholder: 'Optional summary...' },
    ],
  },
};
