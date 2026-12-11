import { useState } from 'react';
import { FormSection } from '@/components/feature/FormLayout';
import {
  LABOR_MEASURE_UNITS,
  createEmptyLaborPriceRow,
  type ContractLaborPriceRow,
} from '@/mocks/contractDocumentMocks';

interface LaborPriceSectionProps {
  rows: ContractLaborPriceRow[];
  onChange?: (next: ContractLaborPriceRow[]) => void;
  readonly?: boolean;
  sectionRef?: (el: HTMLDivElement | null) => void;
}

export default function LaborPriceSection({
  rows,
  onChange,
  readonly = false,
  sectionRef,
}: LaborPriceSectionProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const patchRow = (id: string, patch: Partial<ContractLaborPriceRow>) => {
    if (!onChange || readonly) return;
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    if (!onChange || readonly) return;
    onChange([...rows, createEmptyLaborPriceRow()]);
  };

  const removeSelected = () => {
    if (!onChange || readonly || selectedIds.length === 0) return;
    onChange(rows.filter((r) => !selectedIds.includes(r.id)));
    setSelectedIds([]);
  };

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? rows.map((r) => r.id) : []);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const allChecked = rows.length > 0 && selectedIds.length === rows.length;
  const inputCls =
    'w-full px-2 py-1.5 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white';

  return (
    <div ref={sectionRef} data-section="labor">
      <FormSection
        title="用工价格"
        icon="ri-user-settings-line"
        subtitle="非必填；可新增、编辑行，支持批量删除"
        bodyClassName="p-0"
      >
        {!readonly && (
          <div className="px-5 py-3 flex items-center gap-2 border-b border-steel-100">
            <button
              type="button"
              onClick={addRow}
              className="px-3 py-1.5 text-xs text-white rounded-md cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}
            >
              <i className="ri-add-line mr-1" />
              新增行
            </button>
            <button
              type="button"
              onClick={removeSelected}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 text-xs border border-red-200 text-red-600 rounded-md hover:bg-red-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <i className="ri-delete-bin-line mr-1" />
              批量删除{selectedIds.length > 0 ? `（${selectedIds.length}）` : ''}
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1100px]">
            <thead>
              <tr className="bg-slate-50 text-xs text-steel-600 border-b border-steel-200">
                {!readonly && (
                  <th className="px-3 py-2.5 w-10">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={(e) => toggleAll(e.target.checked)}
                      className="cursor-pointer accent-emerald-600"
                    />
                  </th>
                )}
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">工种</th>
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">计量方式</th>
                <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">单价</th>
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap min-w-[160px]">
                  包含内容
                </th>
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap min-w-[160px]">
                  技术等级\持证要求
                </th>
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">备注</th>
                {!readonly && (
                  <th className="px-3 py-2.5 text-center font-semibold whitespace-nowrap w-20">
                    操作
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={readonly ? 6 : 8}
                    className="px-4 py-10 text-center text-sm text-steel-400"
                  >
                    暂无用工价格，{readonly ? '—' : '可点击「新增行」添加'}
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 align-top">
                    {!readonly && (
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleOne(row.id)}
                          className="cursor-pointer accent-emerald-600"
                        />
                      </td>
                    )}
                    <td className="px-3 py-2">
                      {readonly ? (
                        <span className="text-steel-700">{row.jobType || '—'}</span>
                      ) : (
                        <input
                          value={row.jobType}
                          onChange={(e) => patchRow(row.id, { jobType: e.target.value })}
                          className={inputCls}
                          placeholder="如：电焊工"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readonly ? (
                        <span className="text-steel-700">{row.measureUnit || '—'}</span>
                      ) : (
                        <select
                          value={row.measureUnit}
                          onChange={(e) => patchRow(row.id, { measureUnit: e.target.value })}
                          className={`${inputCls} cursor-pointer`}
                        >
                          {LABOR_MEASURE_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readonly ? (
                        <span className="text-steel-700 font-mono">
                          {row.unitPrice === '' || row.unitPrice === undefined
                            ? '—'
                            : Number(row.unitPrice).toLocaleString('zh-CN')}
                        </span>
                      ) : (
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={row.unitPrice}
                          onChange={(e) =>
                            patchRow(row.id, {
                              unitPrice: e.target.value === '' ? '' : Number(e.target.value),
                            })
                          }
                          className={`${inputCls} text-right font-mono`}
                          placeholder="0.00"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readonly ? (
                        <span className="text-steel-700">{row.includeContent || '—'}</span>
                      ) : (
                        <input
                          value={row.includeContent}
                          onChange={(e) => patchRow(row.id, { includeContent: e.target.value })}
                          className={inputCls}
                          placeholder="工作内容说明"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readonly ? (
                        <span className="text-steel-700">{row.skillRequirement || '—'}</span>
                      ) : (
                        <input
                          value={row.skillRequirement}
                          onChange={(e) =>
                            patchRow(row.id, { skillRequirement: e.target.value })
                          }
                          className={inputCls}
                          placeholder="等级 / 持证要求"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {readonly ? (
                        <span className="text-steel-700">{row.remark || '—'}</span>
                      ) : (
                        <input
                          value={row.remark}
                          onChange={(e) => patchRow(row.id, { remark: e.target.value })}
                          className={inputCls}
                          placeholder="备注"
                        />
                      )}
                    </td>
                    {!readonly && (
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => onChange?.(rows.filter((r) => r.id !== row.id))}
                          className="text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          删除
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </FormSection>
    </div>
  );
}
