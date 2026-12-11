import { useEffect, useMemo, useState } from 'react';
import {
  assessmentContractTypeOptions,
  assessmentItemTypes,
  assessmentTypeStyle,
  filterAssessmentItems,
  formatAssessmentAmount,
  formatAssessmentContractTypes,
  getAssessmentItems,
  toContractAssessmentAgreement,
  type AssessmentItemType,
  type ContractAssessmentAgreement,
} from '@/mocks/assessmentItemMocks';

interface Props {
  open: boolean;
  /** 打开时默认筛选的合同类型（一般为当前合同类型）；为空则默认展示全部 */
  contractType?: string;
  selected: ContractAssessmentAgreement[];
  onClose: () => void;
  onConfirm: (rows: ContractAssessmentAgreement[]) => void;
}

export default function AssessmentSelectModal({
  open,
  contractType = '',
  selected,
  onClose,
  onConfirm,
}: Props) {
  const allItems = useMemo(() => getAssessmentItems(), [open]);
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState<AssessmentItemType | ''>('');
  const [contractTypeFilter, setContractTypeFilter] = useState('');
  const [checked, setChecked] = useState<ContractAssessmentAgreement[]>(selected);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!open) return;
    setChecked(selected);
    setKeyword('');
    setTypeFilter('');
    setContractTypeFilter(contractType || '');
  }, [open, selected, contractType]);

  const matched = useMemo(
    () => filterAssessmentItems(allItems, keyword, typeFilter, contractTypeFilter),
    [allItems, keyword, typeFilter, contractTypeFilter],
  );
  const hasFilter = !!keyword.trim() || !!typeFilter || !!contractTypeFilter;
  const display = matched.length > 0 || !hasFilter ? matched : allItems;
  const emptyMatched = matched.length === 0 && hasFilter;

  if (!open) return null;

  const isChecked = (id: string) => checked.some((c) => c.id === id);

  const toggle = (id: string) => {
    const item = allItems.find((i) => i.id === id);
    if (!item) return;
    setChecked((prev) => {
      if (prev.some((c) => c.id === id)) return prev.filter((c) => c.id !== id);
      return [...prev, toContractAssessmentAgreement(item)];
    });
  };

  const toggleAllPage = () => {
    const ids = display.map((i) => i.id);
    const allOn = ids.length > 0 && ids.every((id) => isChecked(id));
    if (allOn) {
      setChecked((prev) => prev.filter((c) => !ids.includes(c.id)));
      return;
    }
    const map = new Map(checked.map((c) => [c.id, c]));
    display.forEach((i) => map.set(i.id, toContractAssessmentAgreement(i)));
    setChecked([...map.values()]);
  };

  const handleSearchHint = () => {
    if (emptyMatched) {
      setToast('未匹配到考核事项，已展示全部考核事项');
      setTimeout(() => setToast(''), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[1080px] max-w-[96vw] max-h-[90vh] flex flex-col overflow-hidden border border-steel-200">
        <div className="flex items-center justify-between px-5 py-3 bg-sky-50 border-b border-sky-100">
          <div>
            <h3 className="text-base font-semibold text-steel-800">从考核库中选择</h3>
            <p className="text-xs text-steel-400 mt-0.5">
              可按合同类型、考核类型筛选；列表展示适用合同类型；支持多选
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-sm text-steel-500 hover:text-steel-700 cursor-pointer">
            关闭
          </button>
        </div>

        <div className="px-5 py-3 border-b border-steel-100 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">模糊搜索</label>
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearchHint();
                }}
                className="w-full px-2 py-1.5 text-sm border border-steel-200 rounded-md"
                placeholder="考核事项 / 类型 / 详情 / 编号"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">合同类型</label>
              <select
                value={contractTypeFilter}
                onChange={(e) => setContractTypeFilter(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer"
              >
                <option value="">全部</option>
                {assessmentContractTypeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-steel-600 whitespace-nowrap w-[72px] text-right">考核类型</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as AssessmentItemType | '')}
                className="w-full px-2 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer"
              >
                <option value="">全部</option>
                {assessmentItemTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {emptyMatched && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded px-3 py-2">
              未匹配到筛选结果，已回退展示全部 {allItems.length} 条考核事项
            </p>
          )}
        </div>

        <div className="flex-1 overflow-auto px-5 py-3">
          <table className="w-full text-sm min-w-[980px]">
            <thead className="bg-slate-50 sticky top-0">
              <tr className="border-b border-steel-200">
                <th className="px-2 py-2 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={display.length > 0 && display.every((i) => isChecked(i.id))}
                    onChange={toggleAllPage}
                    className="cursor-pointer"
                  />
                </th>
                <th className="px-2 py-2 text-left text-xs font-semibold text-steel-600">编号</th>
                <th className="px-2 py-2 text-left text-xs font-semibold text-steel-600">考核事项</th>
                <th className="px-2 py-2 text-left text-xs font-semibold text-steel-600">考核类型</th>
                <th className="px-2 py-2 text-left text-xs font-semibold text-steel-600">合同类型</th>
                <th className="px-2 py-2 text-right text-xs font-semibold text-steel-600">考核金额（元）</th>
                <th className="px-2 py-2 text-left text-xs font-semibold text-steel-600">考核事项详情</th>
              </tr>
            </thead>
            <tbody>
              {display.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-sm text-steel-400">
                    暂无考核事项，请先在「考核事项配置」中配置
                  </td>
                </tr>
              ) : (
                display.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                    onClick={() => toggle(row.id)}
                  >
                    <td className="px-2 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isChecked(row.id)}
                        onChange={() => toggle(row.id)}
                        className="cursor-pointer"
                      />
                    </td>
                    <td className="px-2 py-2 font-mono text-steel-700 whitespace-nowrap">{row.code}</td>
                    <td className="px-2 py-2 font-medium text-steel-800">{row.shortName}</td>
                    <td className="px-2 py-2">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                          assessmentTypeStyle[row.assessmentType]
                        }`}
                      >
                        {row.assessmentType}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-steel-600 max-w-[180px]">
                      <span className="line-clamp-2" title={row.contractTypes.join('、')}>
                        {formatAssessmentContractTypes(row.contractTypes)}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-right font-mono whitespace-nowrap">
                      {formatAssessmentAmount(row.amountYuan)}
                    </td>
                    <td className="px-2 py-2 max-w-[220px]">
                      <span className="line-clamp-2 text-steel-600" title={row.detail}>
                        {row.detail}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-steel-200 flex items-center justify-between bg-slate-50/80">
          <span className="text-sm text-steel-500">已选 {checked.length} 项</span>
          <div className="flex items-center gap-2">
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

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[130] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
