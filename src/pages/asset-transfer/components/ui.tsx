import { useState, type ReactNode } from 'react';
import { FormField, FormViewItem, formInputCls, formRow2Cls } from '@/components/feature/FormLayout';

export function statusCls(st: string) {
  if (/已通过|已确认|已批复|已调卡|已建卡|正式卡片|成功/.test(st)) return 'bg-emerald-50 text-emerald-700';
  if (/待|审核中|审批中|编制中|暂估/.test(st)) return 'bg-amber-50 text-amber-700';
  if (/驳回|失败/.test(st)) return 'bg-red-50 text-red-600';
  if (/草稿|未/.test(st)) return 'bg-slate-100 text-slate-600';
  if (/锁定/.test(st)) return 'bg-violet-50 text-violet-700';
  return 'bg-sky-50 text-sky-700';
}

export function StatusTag({ text }: { text: string }) {
  return <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${statusCls(text)}`}>{text || '—'}</span>;
}

export function PageHead({ title, desc, extra }: { title: string; desc: string; extra?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <h1 className="text-lg font-semibold text-steel-900">{title}</h1>
        <p className="text-xs text-steel-400 mt-0.5">{desc}</p>
      </div>
      {extra}
    </div>
  );
}

export function PrimaryBtn({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="px-4 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap" style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}>
      {children}
    </button>
  );
}

export function GhostBtn({ children, onClick, tone = 'slate' }: { children: ReactNode; onClick: () => void; tone?: 'slate' | 'sky' | 'red' }) {
  const cls = tone === 'red'
    ? 'text-red-600 border-red-200 hover:bg-red-50'
    : tone === 'sky'
      ? 'text-sky-700 border-sky-200 hover:bg-sky-50'
      : 'text-steel-600 border-steel-200 hover:bg-slate-50';
  return (
    <button type="button" onClick={onClick} className={`px-2 py-1 text-xs border rounded cursor-pointer ${cls}`}>{children}</button>
  );
}

const th = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap bg-slate-50';
const td = 'px-3 py-2.5 text-xs text-steel-700 whitespace-nowrap bg-white group-hover:bg-slate-50';

export function WideTable({
  headers,
  rows,
  renderCells,
  minWidth = 1280,
}: {
  headers: string[];
  rows: { id: string }[];
  renderCells: (row: { id: string }, index: number) => ReactNode[];
  minWidth?: number;
}) {
  return (
    <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth }}>
          <thead>
            <tr className="border-b border-steel-200">
              {headers.map((h, i) => (
                <th
                  key={h}
                  className={`${th} ${i === 0 ? 'sticky left-0 z-20' : ''} ${i === headers.length - 1 ? 'sticky right-0 z-20 text-center' : ''}`}
                  style={i === headers.length - 1 ? { boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.08)' } : i === 0 ? { boxShadow: '2px 0 6px -2px rgba(0,0,0,0.04)' } : undefined}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const cells = renderCells(row, idx);
              return (
                <tr key={row.id} className="group border-b border-steel-100">
                  {cells.map((cell, i) => (
                    <td
                      key={i}
                      className={`${td} ${i === 0 ? 'sticky left-0 z-10 font-medium' : ''} ${i === cells.length - 1 ? 'sticky right-0 z-10 text-center' : ''}`}
                      style={i === cells.length - 1 ? { boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.06)' } : undefined}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function DetailModal({
  title,
  pairs,
  onClose,
}: {
  title: string;
  pairs: { label: string; value: ReactNode }[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[860px] max-w-[96vw] max-h-[88vh] flex flex-col border border-steel-200">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
          <h3 className="text-base font-semibold text-steel-900">{title}</h3>
          <button type="button" onClick={onClose} className="w-8 h-8 text-steel-400 hover:text-steel-700 cursor-pointer"><i className="ri-close-line text-lg" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <div className={formRow2Cls}>
            {pairs.map((p) => (
              <FormViewItem key={p.label} label={p.label} value={p.value || '—'} />
            ))}
          </div>
        </div>
        <div className="px-5 py-3 border-t border-steel-100 flex justify-end">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm border border-steel-200 rounded-md cursor-pointer">关闭</button>
        </div>
      </div>
    </div>
  );
}

export function SimpleFormModal({
  title,
  fields,
  onClose,
  onSubmit,
}: {
  title: string;
  fields: { key: string; label: string; required?: boolean; full?: boolean }[];
  onClose: () => void;
  onSubmit: (values: Record<string, string>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = () => {
    const e: Record<string, string> = {};
    fields.forEach((f) => {
      if (f.required && !(values[f.key] || '').trim()) e[f.key] = `请填写${f.label}`;
    });
    setErrors(e);
    if (Object.keys(e).length) return;
    onSubmit(values);
  };
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[860px] max-w-[96vw] max-h-[88vh] flex flex-col border border-steel-200">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
          <h3 className="text-base font-semibold text-steel-900">{title}</h3>
          <button type="button" onClick={onClose} className="w-8 h-8 text-steel-400 cursor-pointer"><i className="ri-close-line text-lg" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <div className={formRow2Cls}>
            {fields.map((f) => (
              <FormField key={f.key} label={f.label} required={f.required} error={errors[f.key]} fullWidth={f.full}>
                <input
                  value={values[f.key] || ''}
                  onChange={(ev) => setValues((p) => ({ ...p, [f.key]: ev.target.value }))}
                  className={formInputCls(errors[f.key])}
                  placeholder={`请输入${f.label}`}
                />
              </FormField>
            ))}
          </div>
        </div>
        <div className="px-5 py-3 border-t border-steel-100 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm border border-steel-200 rounded-md cursor-pointer">取消</button>
          <button type="button" onClick={save} className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}>保存</button>
        </div>
      </div>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState('');
  const show = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };
  const node = toast ? (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">{toast}</div>
  ) : null;
  return { show, node };
}
