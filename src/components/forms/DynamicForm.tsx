import { memo } from 'react';
import type { FormField } from '@/types/workflowTypes';

interface DynamicFormProps {
  fields: FormField[];
  values: Record<string, unknown>;
  onChange: (name: string, value: string) => void;
}

const inputBase =
  'w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg text-slate-300 text-xs ' +
  'px-3 py-2 outline-none transition-colors duration-150 font-mono ' +
  'focus:border-slate-500 focus:ring-1 focus:ring-slate-600 placeholder:text-slate-600';

export const DynamicForm = memo(function DynamicForm({
  fields,
  values,
  onChange,
}: DynamicFormProps) {
  return (
    <div className="flex flex-col gap-4">
      {fields.map(field => (
        <FieldRow
          key={field.name}
          field={field}
          value={(values[field.name] as string) ?? ''}
          onChange={v => onChange(field.name, v)}
        />
      ))}
    </div>
  );
});

// ─── Individual Field ─────────────────────────────────────────────────────────

interface FieldRowProps {
  field: FormField;
  value: string;
  onChange: (v: string) => void;
}

function FieldRow({ field, value, onChange }: FieldRowProps) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
        {field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {field.type === 'select' ? (
        <select
          className={inputBase}
          value={value}
          onChange={e => onChange(e.target.value)}
        >
          <option value="">Select…</option>
          {field.options?.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea
          className={`${inputBase} min-h-[72px] resize-y`}
          value={value}
          placeholder={field.placeholder}
          onChange={e => onChange(e.target.value)}
        />
      ) : (
        <input
          type={field.type}
          className={inputBase}
          value={value}
          placeholder={field.placeholder}
          onChange={e => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
