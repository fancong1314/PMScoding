import { useEffect, useMemo, useState } from 'react';
import { pricingStatusMap, type PricingApplication } from '@/mocks/pricings';
import { getPricingsForDocumentContract, type RelatedPricingRef } from '@/mocks/contractSupplementMocks';

interface Props {
  open: boolean;
  documentContractId: string;
  contractNo?: string;
  selected: RelatedPricingRef[];
  onClose: () => void;
  onConfirm: (rows: RelatedPricingRef[]) => void;
}

export default function PricingSelectModal({
  open,
  documentContractId,
  contractNo,
  selected,
  onClose,
  onConfirm,
}: Props) {
  const [keyword, setKeyword] = useState('');
  const [checked, setChecked] = useState<RelatedPricingRef[]>(selected);

  useEffect(() => {
    if (!open) return;
    setChecked(selected);
    setKeyword('');
  }, [open, selected]);

  const allRows = useMemo(
    () => getPricingsForDocumentContract(documentContractId, contractNo),
    [documentContractId, contractNo],
  );

  const rows = useMemo(() => {
    const kw = keyword.trim();
    if (!kw) return allRows;
    return allRows.filter(
      (r) =>
        r.applyNumber.includes(kw) ||
        r.contentBrief.includes(kw) ||
        r.initiator.includes(kw),
    );
  }, [allRows, keyword]);

  if (!open) return null;

  const displayRows = rows.length > 0 ? rows : allRows;
  const emptyMatched = rows.length === 0 && !!keyword.trim();

  const isChecked = (id: string) => checked.some((c) => c.id === id);

  const toggle = (row: PricingApplication) => {
    setChecked((prev) => {
      if (prev.some((c) => c.id === row.id)) return prev.filter((c) => c.id !== row.id);
      return [...prev, { id: row.id, applyNumber: row.applyNumber }];
    });
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[920px] max-w-[96vw] max-h-[90vh] flex flex-col overflow-hidden border border-steel-200">
        <div className="flex items-center justify-between px-5 py-3 bg-sky-50 border-b border-sky-100">
          <div>
            <h3 className="text-base font-semibold text-steel-800">选择认价单</h3>
            <p className="text-xs text-steel-400 mt-0.5">仅展示当前合同下的认价申请</p>
          </div>
          <button type="button" onClick={onClose} className="text-sm text-steel-500 hover:text-steel-700 cursor-pointer">
            关闭
          </button>
        </div>

        <div className="px-5 py-3 border-b border-steel-100 flex items-center gap-2">
          <label className="text-sm text-steel-600 whitespace-nowrap">申请单号/内容</label>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="输入认价申请单号或内容简述"
            className="flex-1 px-3 py-1.5 text-sm border border-steel-200 rounded-md"
          />
          <button
            type="button"
            onClick={() => setKeyword('')}
            className="px-3 py-1.5 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-slate-50 cursor-pointer"
          >
            重置
          </button>
        </div>

        {emptyMatched && (
          <div className="px-5 py-2 text-xs text-amber-600 bg-amber-50 border-b border-amber-100">
            未匹配到认价单，已回退展示本合同全部认价申请
          </div>
        )}

        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 z-[1]">
              <tr className="text-xs text-steel-600">
                <th className="px-4 py-2.5 text-left font-semibold w-12">选择</th>
                <th className="px-4 py-2.5 text-left font-semibold">认价申请单号</th>
                <th className="px-4 py-2.5 text-left font-semibold">认价内容简述</th>
                <th className="px-4 py-2.5 text-right font-semibold">认价金额(元)</th>
                <th className="px-4 py-2.5 text-left font-semibold">状态</th>
                <th className="px-4 py-2.5 text-left font-semibold">发起人</th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((row) => {
                const st = pricingStatusMap[row.status];
                return (
                  <tr
                    key={row.id}
                    className="border-t border-steel-100 hover:bg-sky-50/40 cursor-pointer"
                    onClick={() => toggle(row)}
                  >
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked(row.id)}
                        onChange={() => toggle(row)}
                        onClick={(e) => e.stopPropagation()}
                        className="cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-sky-700">{row.applyNumber}</td>
                    <td className="px-4 py-2.5 text-steel-800">{row.contentBrief}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      {row.budgetAmount.toLocaleString('zh-CN')}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${st.color} ${st.bg}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-steel-600">{row.initiator}</td>
                  </tr>
                );
              })}
              {displayRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-steel-400">
                    当前合同暂无认价申请
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-steel-200 flex items-center justify-between bg-slate-50/80">
          <span className="text-xs text-steel-500">已选 {checked.length} 条</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-white cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => onConfirm(checked)}
              className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              确定
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
