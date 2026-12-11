import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import {
  FormField,
  FormSection,
  formInputCls,
  formRow2Cls,
} from '@/components/feature/FormLayout';
import {
  assessmentContractTypeOptions,
  assessmentItemTypes,
  assessmentTypeStyle,
  countAssessmentItemsByContractType,
  createEmptyAssessmentItem,
  deleteAssessmentItem,
  filterAssessmentItems,
  formatAssessmentAmount,
  getAssessmentItems,
  upsertAssessmentItem,
  type AssessmentItem,
  type AssessmentItemType,
} from '@/mocks/assessmentItemMocks';

function shortTypeLabel(full: string) {
  return full.replace(/^工程项目类-/, '');
}

export default function AssessmentItemConfigPage() {
  const [list, setList] = useState<AssessmentItem[]>(() => getAssessmentItems());
  const [selectedContractType, setSelectedContractType] = useState(
    () => assessmentContractTypeOptions[0] || '',
  );
  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState<AssessmentItemType | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState<AssessmentItem | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filterFallback, setFilterFallback] = useState(false);

  const typeCounts = useMemo(() => countAssessmentItemsByContractType(), [list]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const typeScoped = useMemo(
    () => list.filter((i) => i.contractTypes.includes(selectedContractType)),
    [list, selectedContractType],
  );

  const matched = useMemo(
    () => filterAssessmentItems(typeScoped, keyword, typeFilter),
    [typeScoped, keyword, typeFilter],
  );
  const display = matched.length > 0 ? matched : typeScoped;
  const totalPages = Math.max(1, Math.ceil(display.length / pageSize));
  const pageData = display.slice((page - 1) * pageSize, page * pageSize);

  const handleSearch = () => {
    setPage(1);
    if (matched.length === 0 && (keyword.trim() || typeFilter)) {
      setFilterFallback(true);
      showToast('未匹配到考核事项，已展示当前合同类型全部数据');
    } else {
      setFilterFallback(false);
    }
  };

  const handleReset = () => {
    setKeyword('');
    setTypeFilter('');
    setPage(1);
    setFilterFallback(false);
  };

  const openCreate = () => {
    setErrors({});
    setModal(createEmptyAssessmentItem(selectedContractType));
  };

  const openEdit = (row: AssessmentItem) => {
    setErrors({});
    setModal({ ...row, contractTypes: [...row.contractTypes] });
  };

  const toggleContractTypeInModal = (type: string) => {
    if (!modal) return;
    const exists = modal.contractTypes.includes(type);
    if (exists && modal.contractTypes.length === 1) {
      showToast('至少保留一种合同类型');
      return;
    }
    setModal({
      ...modal,
      contractTypes: exists
        ? modal.contractTypes.filter((t) => t !== type)
        : [...modal.contractTypes, type],
    });
  };

  const validate = (row: AssessmentItem) => {
    const next: Record<string, string> = {};
    if (!row.shortName.trim()) next.shortName = '请输入考核事项';
    else if (row.shortName.trim().length > 50) next.shortName = '考核事项最多50字';
    if (!row.assessmentType) next.assessmentType = '请选择考核类型';
    if (!row.contractTypes.length) next.contractTypes = '请至少选择一种合同类型';
    if (row.amountYuan === undefined || row.amountYuan === null || Number.isNaN(Number(row.amountYuan))) {
      next.amountYuan = '请输入考核金额';
    } else if (Number(row.amountYuan) < 0) {
      next.amountYuan = '考核金额不能为负数';
    }
    if (!row.detail.trim()) next.detail = '请填写考核事项详情';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!modal) return;
    if (!validate(modal)) {
      showToast('请完善必填项后再保存');
      return;
    }
    const saved = upsertAssessmentItem(modal);
    setList(getAssessmentItems());
    setModal(null);
    setPage(1);
    showToast(modal.id ? '考核事项已更新' : `已新增考核事项 ${saved.code}`);
  };

  const handleDelete = (row: AssessmentItem) => {
    const ok = window.confirm(`确认删除考核事项「${row.shortName}」（${row.code}）？`);
    if (!ok) return;
    deleteAssessmentItem(row.id);
    setList(getAssessmentItems());
    showToast('已删除');
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-steel-700';

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg font-semibold text-steel-900">考核事项配置</h1>
            <p className="text-xs text-steel-400 mt-0.5">
              按合同类型维护考核事项，供合同资料「合同考核约定」自动带入与引用
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="px-3 py-1.5 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
          >
            <i className="ri-add-line mr-1" />
            新增考核事项
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 items-start">
          <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-steel-100 bg-slate-50/80">
              <p className="text-xs font-semibold text-steel-600">合同类型</p>
            </div>
            <div className="p-2 space-y-1 max-h-[calc(100vh-220px)] overflow-y-auto">
              {assessmentContractTypeOptions.map((type) => {
                const active = selectedContractType === type;
                const count = typeCounts[type] || 0;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setSelectedContractType(type);
                      setPage(1);
                      setFilterFallback(false);
                    }}
                    className={`flex items-center justify-between gap-2 w-full px-3 py-2.5 rounded-lg text-left cursor-pointer transition-colors border ${
                      active
                        ? 'bg-sky-50 border-sky-200'
                        : 'hover:bg-slate-50 border-transparent'
                    }`}
                  >
                    <span
                      className={`text-sm font-medium ${
                        active ? 'text-sky-800' : 'text-steel-800'
                      }`}
                    >
                      {shortTypeLabel(type)}
                    </span>
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                        active
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-slate-100 text-steel-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-steel-200 p-5 space-y-4 min-h-[480px]">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-base font-semibold text-steel-800">
                  {shortTypeLabel(selectedContractType)}
                </h2>
                <p className="text-xs text-steel-400 mt-0.5">{selectedContractType}</p>
              </div>
              <span className="text-xs text-steel-400">
                本类型共 {typeScoped.length} 条考核事项
              </span>
            </div>

            <div className="rounded-lg border border-steel-200 bg-slate-50/60 p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="flex items-center gap-2 md:col-span-2">
                  <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">
                    模糊搜索
                  </label>
                  <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white"
                    placeholder="考核事项 / 类型 / 详情 / 编号"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-600 whitespace-nowrap w-20 text-right">
                    考核类型
                  </label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as AssessmentItemType | '')}
                    className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-md bg-white cursor-pointer"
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
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleSearch}
                  className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
                >
                  查询
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
                >
                  重置
                </button>
                {filterFallback && (
                  <span className="text-xs text-amber-700">未匹配到数据，已展示当前类型全部事项</span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto border border-steel-200 rounded-lg">
              <table className="w-full text-sm min-w-[1000px]">
                <thead className="bg-slate-50">
                  <tr className="border-b border-steel-200">
                    <th className={`${thCls} w-14`}>序号</th>
                    <th className={thCls}>编号</th>
                    <th className={thCls}>考核事项</th>
                    <th className={thCls}>考核类型</th>
                    <th className={`${thCls} text-right`}>考核金额（元）</th>
                    <th className={thCls}>考核事项详情</th>
                    <th className={thCls}>更新时间</th>
                    <th className={`${thCls} text-center`}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-3 py-10 text-center text-sm text-steel-400">
                        当前合同类型暂无考核事项，请点击「新增考核事项」
                      </td>
                    </tr>
                  ) : (
                    pageData.map((row, idx) => (
                      <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className={`${tdCls} text-steel-500`}>
                          {(page - 1) * pageSize + idx + 1}
                        </td>
                        <td className={`${tdCls} font-mono whitespace-nowrap`}>{row.code}</td>
                        <td className={`${tdCls} font-medium max-w-[180px]`}>
                          <span className="line-clamp-1" title={row.shortName}>
                            {row.shortName}
                          </span>
                        </td>
                        <td className={tdCls}>
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                              assessmentTypeStyle[row.assessmentType]
                            }`}
                          >
                            {row.assessmentType}
                          </span>
                        </td>
                        <td className={`${tdCls} text-right font-mono whitespace-nowrap`}>
                          {formatAssessmentAmount(row.amountYuan)}
                        </td>
                        <td className={`${tdCls} max-w-[280px]`}>
                          <span className="line-clamp-2" title={row.detail}>
                            {row.detail}
                          </span>
                        </td>
                        <td className={`${tdCls} whitespace-nowrap text-steel-500`}>
                          {row.updatedAt || '—'}
                        </td>
                        <td className={`${tdCls} text-center whitespace-nowrap`}>
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            className="text-sm text-sky-600 hover:underline cursor-pointer mr-3"
                          >
                            编辑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(row)}
                            className="text-sm text-red-600 hover:underline cursor-pointer"
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {display.length > 0 && (
              <div className="flex items-center justify-between text-sm text-steel-500">
                <span>
                  共 {display.length} 条 · 第 {page}/{totalPages} 页
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
                  >
                    上一页
                  </button>
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
                  >
                    下一页
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-[110] flex items-start justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-3xl my-8 border border-steel-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-steel-200">
              <h2 className="text-base font-semibold text-steel-900">
                {modal.id ? '编辑考核事项' : '新增考核事项'}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer text-steel-500"
              >
                <i className="ri-close-line text-lg" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <FormSection
                title="考核事项信息"
                icon="ri-file-list-3-line"
                subtitle="编号自动生成；考核事项限50字；可多选适用合同类型"
              >
                <div className={formRow2Cls}>
                  <FormField label="编号">
                    <input value={modal.code} readOnly className={formInputCls('', { readonly: true })} />
                  </FormField>
                  <FormField label="考核类型" required error={errors.assessmentType}>
                    <select
                      value={modal.assessmentType}
                      onChange={(e) =>
                        setModal({ ...modal, assessmentType: e.target.value as AssessmentItemType })
                      }
                      className={formInputCls(errors.assessmentType) + ' cursor-pointer'}
                    >
                      {assessmentItemTypes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="考核事项" required fullWidth error={errors.shortName}>
                    <input
                      value={modal.shortName}
                      maxLength={50}
                      onChange={(e) => setModal({ ...modal, shortName: e.target.value.slice(0, 50) })}
                      className={formInputCls(errors.shortName)}
                      placeholder="请输入考核事项"
                    />
                    <p className="text-xs text-steel-400 text-right mt-1">{modal.shortName.length}/50</p>
                  </FormField>
                  <FormField label="考核金额(元)" required error={errors.amountYuan}>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={modal.amountYuan || ''}
                      onChange={(e) =>
                        setModal({
                          ...modal,
                          amountYuan: e.target.value === '' ? 0 : Number(e.target.value) || 0,
                        })
                      }
                      className={formInputCls(errors.amountYuan)}
                      placeholder="请输入"
                    />
                  </FormField>
                  <FormField
                    label="合同类型"
                    required
                    fullWidth
                    topAlign
                    error={errors.contractTypes}
                  >
                    <div className="rounded-md border border-steel-200 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                      {assessmentContractTypeOptions.map((type) => {
                        const checked = modal.contractTypes.includes(type);
                        return (
                          <label
                            key={type}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded-md cursor-pointer border ${
                              checked
                                ? 'bg-sky-50 border-sky-200'
                                : 'border-transparent hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleContractTypeInModal(type)}
                              className="w-4 h-4 rounded border-steel-300 text-sky-600 cursor-pointer"
                            />
                            <span className="text-sm text-steel-700">{type}</span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="text-xs text-steel-400 mt-1.5">
                      已选 {modal.contractTypes.length} 种 · 新增合同时将按合同类型自动带入
                    </p>
                  </FormField>
                  <FormField label="考核事项详情" required topAlign fullWidth error={errors.detail}>
                    <textarea
                      rows={4}
                      value={modal.detail}
                      onChange={(e) => setModal({ ...modal, detail: e.target.value })}
                      className={`${formInputCls(errors.detail)} resize-none`}
                      placeholder="请输入考核事项详情说明"
                    />
                  </FormField>
                </div>
              </FormSection>
            </div>
            <div className="px-5 py-3.5 border-t border-steel-200 flex justify-end gap-2 bg-slate-50/80">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="px-4 py-2 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-white cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
