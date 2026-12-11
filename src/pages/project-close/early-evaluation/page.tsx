import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { FormField, formInputCls, formRow2Cls } from '@/components/feature/FormLayout';
import {
  initiationOverviewRecords as initial,
  overviewProjectTypes,
  overviewStatusOptions,
  overviewUnits,
  type InitiationOverviewRecord,
  type OverviewProjectStatus,
} from '@/mocks/initiationOverviewMocks';
import {
  earlyEvalStatusLabel,
  earlyEvalStatusStyle,
  getEarlyEvalApplyState,
  getEarlyEvaluationApprovalDetail,
  upsertEarlyEvalApplyState,
  type EarlyEvaluationApplyState,
} from '@/mocks/earlyEvaluationMocks';
import OverviewTable from '@/pages/project-initiation/overview/components/OverviewTable';

export default function EarlyEvaluationListPage() {
  const [records] = useState<InitiationOverviewRecord[]>(() => initial.map((r) => ({ ...r })));
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [, setEvalTick] = useState(0);

  const [filterName, setFilterName] = useState('');
  const [filterApprovalNo, setFilterApprovalNo] = useState('');
  const [filterPlanNo, setFilterPlanNo] = useState('');
  const [filterUnit, setFilterUnit] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState<OverviewProjectStatus | ''>('');
  const [filterManager, setFilterManager] = useState('');
  const [approvalFrom, setApprovalFrom] = useState('');
  const [approvalTo, setApprovalTo] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<InitiationOverviewRecord | null>(null);
  const [applyForm, setApplyForm] = useState({ reason: '', suggestion: '' });
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [toast, setToast] = useState('');

  const hasFilter = !!(
    filterName ||
    filterApprovalNo ||
    filterPlanNo ||
    filterUnit ||
    filterType ||
    filterStatus ||
    filterManager ||
    approvalFrom ||
    approvalTo
  );

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (filterName && !r.projectName.includes(filterName)) return false;
      if (filterApprovalNo && !r.approvalNo.includes(filterApprovalNo)) return false;
      if (filterPlanNo && !(r.annualPlanNo || '').includes(filterPlanNo)) return false;
      if (filterUnit && r.businessUnit !== filterUnit) return false;
      if (filterType && r.projectType !== filterType) return false;
      if (filterStatus && r.status !== filterStatus) return false;
      if (filterManager && !r.projectManager.includes(filterManager)) return false;
      if (approvalFrom && r.approvalDate < approvalFrom) return false;
      if (approvalTo && r.approvalDate > approvalTo) return false;
      return true;
    });
  }, [
    records,
    filterName,
    filterApprovalNo,
    filterPlanNo,
    filterUnit,
    filterType,
    filterStatus,
    filterManager,
    approvalFrom,
    approvalTo,
  ]);

  const displayList = filtered.length > 0 || !hasFilter ? filtered : records;
  const usedFallback = filtered.length === 0 && displayList.length > 0;
  const totalBudget = useMemo(() => displayList.reduce((s, r) => s + r.budgetAmount, 0), [displayList]);
  const totalActual = useMemo(() => displayList.reduce((s, r) => s + r.actualAmount, 0), [displayList]);
  const totalPages = Math.ceil(displayList.length / pageSize) || 1;
  const pageOffset = (currentPage - 1) * pageSize;
  const paginated = displayList.slice(pageOffset, pageOffset + pageSize);

  const handleReset = () => {
    setFilterName('');
    setFilterApprovalNo('');
    setFilterPlanNo('');
    setFilterUnit('');
    setFilterType('');
    setFilterStatus('');
    setFilterManager('');
    setApprovalFrom('');
    setApprovalTo('');
    setCurrentPage(1);
  };

  const openApplyModal = (p: InitiationOverviewRecord) => {
    const st = getEarlyEvalApplyState(p.id);
    setSelectedProject(p);
    setApplyForm({
      reason: st.applyReason || '',
      suggestion: st.applySuggestion || '',
    });
    setSubmitSuccess(false);
    setShowApplyModal(true);
  };

  const projectCompleted = !!(selectedProject?.completionDate);
  const projectCompletedLabel = projectCompleted ? '是' : '否';

  const openApprovalModal = (p: InitiationOverviewRecord) => {
    const st = getEarlyEvalApplyState(p.id);
    if (st.approvalStatus === '未申请') {
      setToast('该项目尚未发起提前后评价申请');
      setTimeout(() => setToast(''), 2200);
      return;
    }
    setSelectedProject(p);
    setShowApprovalModal(true);
  };

  const patchApplyState = (patch: Partial<EarlyEvaluationApplyState>) => {
    if (!selectedProject) return;
    const prev = getEarlyEvalApplyState(selectedProject.id);
    upsertEarlyEvalApplyState({ ...prev, ...patch, overviewId: selectedProject.id });
    setEvalTick((t) => t + 1);
  };

  const handleSubmit = () => {
    if (!applyForm.reason.trim()) {
      alert('请填写原因');
      return;
    }
    if (!applyForm.suggestion.trim()) {
      alert('请填写建议');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    patchApplyState({
      isFormalEval: projectCompletedLabel,
      applyReason: applyForm.reason,
      applySuggestion: applyForm.suggestion,
      approvalStatus: '审批中',
      currentReviewer: '本单位分管领导-刘志刚',
      applyDate: today,
      applicant: selectedProject?.projectManager || '',
    });
    setSubmitSuccess(true);
    setTimeout(() => {
      setShowApplyModal(false);
      setSubmitSuccess(false);
    }, 1500);
  };

  const selectedApply = selectedProject ? getEarlyEvalApplyState(selectedProject.id) : null;
  const approvalDetail = selectedProject
    ? getEarlyEvaluationApprovalDetail(selectedProject.id)
    : null;

  const renderPagination = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const inputCls =
    'w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-slate-50';

  return (
    <Layout>
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">项目提前后评价</h1>
          <p className="text-xs text-steel-400 mt-0.5">
            列表字段与项目总览一致；支持提前后评价申请与审批详情查看
          </p>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3.5">
          <div className="grid grid-cols-3 gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目名称
              </label>
              <input
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="根据项目名称模糊搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                立项号
              </label>
              <input
                value={filterApprovalNo}
                onChange={(e) => setFilterApprovalNo(e.target.value)}
                placeholder="根据立项号搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                年度计划号
              </label>
              <input
                value={filterPlanNo}
                onChange={(e) => setFilterPlanNo(e.target.value)}
                placeholder="根据年度计划号搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目提报单位
              </label>
              <select
                value={filterUnit}
                onChange={(e) => setFilterUnit(e.target.value)}
                className={inputCls + ' cursor-pointer'}
              >
                <option value="">全部单位</option>
                {overviewUnits.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目类型
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className={inputCls + ' cursor-pointer'}
              >
                <option value="">全部类型</option>
                {overviewProjectTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目状态
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as OverviewProjectStatus | '')}
                className={inputCls + ' cursor-pointer'}
              >
                {overviewStatusOptions.map((o) => (
                  <option key={o.label} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                项目负责人
              </label>
              <input
                value={filterManager}
                onChange={(e) => setFilterManager(e.target.value)}
                placeholder="根据负责人模糊搜索"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-24 text-right flex-shrink-0">
                立项日期
              </label>
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <input
                  type="date"
                  value={approvalFrom}
                  onChange={(e) => setApprovalFrom(e.target.value)}
                  className={inputCls + ' cursor-pointer'}
                  title="起始日期"
                />
                <span className="text-xs text-steel-400 flex-shrink-0">至</span>
                <input
                  type="date"
                  value={approvalTo}
                  onChange={(e) => setApprovalTo(e.target.value)}
                  className={inputCls + ' cursor-pointer'}
                  title="结束日期"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-steel-100">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-steel-500 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-refresh-line" />
              重置
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className="flex items-center gap-1.5 px-5 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}
            >
              <i className="ri-search-line" />
              查询
            </button>
          </div>
        </div>

        {usedFallback && (
          <p className="text-xs text-amber-600 -mt-2">当前筛选无匹配结果，已展示全部演示数据</p>
        )}

        <div className="flex items-center justify-end">
          <div className="flex items-center gap-1.5 text-sm text-steel-500 bg-white border border-steel-200 rounded-lg px-3 py-2">
            <i className="ri-bar-chart-box-line text-steel-400" />
            <span>共</span>
            <span className="font-semibold text-steel-800">{displayList.length}</span>
            <span>项</span>
          </div>
        </div>

        <OverviewTable
          records={paginated}
          selectedRows={selectedRows}
          pageOffset={pageOffset}
          totalCount={displayList.length}
          totalBudget={totalBudget}
          totalActual={totalActual}
          onToggleSelectAll={() => {
            const ids = paginated.map((r) => r.id);
            const allOnPage = ids.every((id) => selectedRows.includes(id));
            setSelectedRows((prev) =>
              allOnPage ? prev.filter((id) => !ids.includes(id)) : Array.from(new Set([...prev, ...ids])),
            );
          }}
          onToggleSelectRow={(id) =>
            setSelectedRows((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
          }
          onView={() => undefined}
          onViewLog={() => undefined}
          actionWidth={200}
          budgetAmountLabel="立项批复金额（万元）"
          showCompletionDate
          extraColumns={[
            {
              key: 'approvalStatus',
              title: '审批状态',
              width: 110,
              align: 'center',
              render: (r) => {
                const st = getEarlyEvalApplyState(r.id);
                return (
                  <span className={`inline-flex px-1.5 py-0.5 rounded text-xs ${earlyEvalStatusStyle(st.approvalStatus)}`}>
                    {earlyEvalStatusLabel(st.approvalStatus)}
                  </span>
                );
              },
            },
          ]}
          renderActions={(r) => {
            const st = getEarlyEvalApplyState(r.id);
            return (
              <div className="inline-flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => openApplyModal(r)}
                  className="px-2 py-1 text-xs text-white rounded cursor-pointer whitespace-nowrap"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
                >
                  提前后评价申请
                </button>
                {st.approvalStatus !== '未申请' && (
                  <button
                    type="button"
                    onClick={() => openApprovalModal(r)}
                    className="px-2 py-1 text-xs text-emerald-600 border border-emerald-200 rounded cursor-pointer whitespace-nowrap hover:bg-emerald-50"
                  >
                    审批详情
                  </button>
                )}
              </div>
            );
          }}
        />

        {displayList.length > 0 && (
          <div className="flex items-center justify-between bg-white rounded-lg border border-steel-200 px-4 py-3">
            <div className="flex items-center gap-3 text-sm text-steel-500">
              <span>
                共 <span className="font-medium text-steel-700">{displayList.length}</span> 条记录
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 text-sm border border-steel-200 rounded-md cursor-pointer"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 text-steel-500 disabled:opacity-40 cursor-pointer"
              >
                <i className="ri-arrow-left-s-line" />
              </button>
              {renderPagination().map((page, i) =>
                page === '...' ? (
                  <span key={`dot-${i}`} className="w-8 h-8 flex items-center justify-center text-steel-400 text-sm">
                    ···
                  </span>
                ) : (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page as number)}
                    className={`w-8 h-8 flex items-center justify-center rounded-md text-sm cursor-pointer ${
                      currentPage === page ? 'text-white' : 'border border-steel-200 text-steel-600'
                    }`}
                    style={
                      currentPage === page
                        ? { background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }
                        : undefined
                    }
                  >
                    {page}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 text-steel-500 disabled:opacity-40 cursor-pointer"
              >
                <i className="ri-arrow-right-s-line" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showApplyModal && selectedProject && selectedApply && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]"
          onClick={() => setShowApplyModal(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl border border-slate-200 w-[720px] max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-800">提前后评价申请</h2>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer"
              >
                <i className="ri-close-line text-slate-500" />
              </button>
            </div>

            <div className="mx-5 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-800 leading-relaxed">
              <p className="font-medium mb-1">注意事项：</p>
              <p>
                1. 若项目竣工后提前达到预期效果，无需等待12个月，业主单位可提前和审计部沟通确认并发起提前后评价申请。
              </p>
              <p>
                2. 若项目因为不可抗力等原因，无法竣工，也可通过提前后评价申请功能，发起项目提前后评价。
              </p>
            </div>

            <div className="px-5 py-4 space-y-4">
              <div className={formRow2Cls}>
                <FormField label="立项号">
                  <input type="text" value={selectedProject.approvalNo} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="项目名称">
                  <input type="text" value={selectedProject.projectName} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="项目是否竣工">
                  <input type="text" value={projectCompletedLabel} readOnly className={formInputCls(undefined, { readonly: true })} />
                </FormField>
                <FormField label="状态">
                  <input
                    type="text"
                    value={earlyEvalStatusLabel(selectedApply.approvalStatus)}
                    readOnly
                    className={formInputCls(undefined, { readonly: true })}
                  />
                </FormField>
                {projectCompleted && (
                  <FormField label="竣工时间">
                    <input
                      type="text"
                      value={selectedProject.completionDate}
                      readOnly
                      className={formInputCls(undefined, { readonly: true })}
                    />
                  </FormField>
                )}
                <FormField label="原因" required topAlign fullWidth>
                  <textarea
                    value={applyForm.reason}
                    onChange={(e) => setApplyForm((prev) => ({ ...prev, reason: e.target.value }))}
                    rows={3}
                    placeholder="请输入申请提前后评价的原因"
                    className={`${formInputCls()} resize-none`}
                  />
                </FormField>
                <FormField label="建议" required topAlign fullWidth>
                  <textarea
                    value={applyForm.suggestion}
                    onChange={(e) => setApplyForm((prev) => ({ ...prev, suggestion: e.target.value }))}
                    rows={3}
                    placeholder="请输入建议"
                    className={`${formInputCls()} resize-none`}
                  />
                </FormField>
                <FormField label="验收附件上传">
                  <div className="flex items-center gap-2 px-3 py-2 border border-dashed border-steel-200 rounded-md cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
                    <i className="ri-upload-cloud-2-line text-steel-400" />
                    <span className="text-xs text-steel-400">点击上传验收附件</span>
                  </div>
                </FormField>
                <FormField label="附件上传" fullWidth>
                  <div className="flex items-center gap-2 px-3 py-2 border border-dashed border-steel-200 rounded-md cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
                    <i className="ri-upload-cloud-2-line text-steel-400" />
                    <span className="text-xs text-steel-400">点击上传其他附件</span>
                  </div>
                </FormField>
              </div>
            </div>

            {submitSuccess && (
              <div className="mx-5 mb-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-700 flex items-center gap-1">
                <i className="ri-check-line" />
                提交成功，审批已发起
              </div>
            )}

            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
              >
                提交
              </button>
            </div>
          </div>
        </div>
      )}

      {showApprovalModal && approvalDetail && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]"
          onClick={() => setShowApprovalModal(false)}
        >
          <div
            className="bg-white rounded-lg shadow-xl border border-slate-200 w-[600px] max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-800">审批详情 - 提前后评价申请</h2>
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer"
              >
                <i className="ri-close-line text-slate-500" />
              </button>
            </div>
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500">审批单号：</span>
                <span className="text-slate-800 font-medium">{approvalDetail.approvalNo}</span>
              </div>
              <div>
                <span className="text-slate-500">业务类型：</span>
                <span className="text-slate-800">提前后评价申请</span>
              </div>
              <div>
                <span className="text-slate-500">发起人：</span>
                <span className="text-slate-800">{approvalDetail.applicant}</span>
              </div>
              <div>
                <span className="text-slate-500">发起时间：</span>
                <span className="text-slate-800">{approvalDetail.applyTime}</span>
              </div>
            </div>
            <div className="px-5 py-4">
              <div className="relative pl-8">
                <div className="absolute left-3 top-1 bottom-1 w-0.5 bg-slate-200" />
                {approvalDetail.nodes.map((node, idx) => {
                  const statusColor =
                    node.status === 'approved'
                      ? 'bg-emerald-500'
                      : node.status === 'rejected'
                        ? 'bg-red-500'
                        : node.status === 'processing'
                          ? 'bg-amber-500'
                          : 'bg-slate-300';
                  const textColor =
                    node.status === 'approved'
                      ? 'text-emerald-600'
                      : node.status === 'rejected'
                        ? 'text-red-600'
                        : node.status === 'processing'
                          ? 'text-amber-600'
                          : 'text-slate-400';
                  const borderColor =
                    node.status === 'approved'
                      ? 'border-emerald-100'
                      : node.status === 'rejected'
                        ? 'border-red-100'
                        : node.status === 'processing'
                          ? 'border-amber-100'
                          : 'border-slate-100';
                  return (
                    <div key={idx} className={`relative mb-3 last:mb-0 p-3 rounded-md border ${borderColor}`}>
                      <div
                        className={`absolute -left-[22px] top-3 w-3 h-3 rounded-full border-2 border-white ${statusColor}`}
                      />
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-slate-800">
                          {node.seq}. {node.nodeName}
                        </span>
                        <span className={`text-xs font-medium ${textColor}`}>
                          {node.status === 'approved'
                            ? '已通过'
                            : node.status === 'rejected'
                              ? '已驳回'
                              : node.status === 'processing'
                                ? '审批中'
                                : '待审批'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">审批人：{node.reviewer}</p>
                      {node.opinion && <p className="text-xs text-slate-500 mt-1">意见：{node.opinion}</p>}
                      {node.time && <p className="text-xs text-slate-400 mt-1">时间：{node.time}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-end px-5 py-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
