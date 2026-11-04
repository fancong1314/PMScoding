import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  techAgreementJointReviewRecords as initial,
  techAgreementMajorCategories,
  techAgreementDemandTypes,
  techAgreementDemandDepts,
  normalizePlanReviewStatus,
  defaultJointMeeting,
  TECH_AGREEMENT_JOINT_STORAGE_KEY,
  demandDetailPath,
} from '@/mocks/techAgreementReviewMocks';
import type {
  TechAgreementJointReviewRecord,
  PlanReviewStatus,
} from '@/mocks/techAgreementReviewMocks';
import { useColumnConfig } from '@/hooks/useColumnConfig';
import type { ColumnDef } from '@/hooks/useColumnConfig';
import JointReviewTable from './components/JointReviewTable';
import JointReviewNoticeModal from '@/pages/project-initiation/plan-review/components/JointReviewNoticeModal';
import JointReviewDetailModal from '@/pages/project-initiation/plan-review/components/JointReviewDetailModal';
import type { JointReviewDetailPayload } from '@/pages/project-initiation/plan-review/components/JointReviewDetailModal';
import type { PlanReviewRecord } from '@/mocks/planReviewMocks';

type JointTab = 'pending_joint' | 'reviewing';

function getDefaultColumns(): ColumnDef[] {
  return [
    { id: 'demandName', label: '需求名称', visible: true, width: 240 },
    { id: 'jointDetail', label: '会审人员', visible: true, width: 100 },
    { id: 'opinionDeadline', label: '会审意见截至时间', visible: true, width: 150 },
    { id: 'opinionSign', label: '意见签署', visible: true, width: 200 },
    { id: 'demandNo', label: '需求编号', visible: true, width: 130 },
    { id: 'approvalNo', label: '立项号', visible: true, width: 130 },
    { id: 'projectName', label: '项目名称', visible: true, width: 200 },
    { id: 'projectMajorCategory', label: '项目大类', visible: true, width: 90 },
    { id: 'demandType', label: '需求类型', visible: true, width: 100 },
    { id: 'demandDept', label: '需求部门', visible: true, width: 120 },
    { id: 'demandAmount', label: '需求金额（万元）', visible: true, width: 130 },
    { id: 'applicant', label: '申请人', visible: true, width: 90 },
    { id: 'applyTime', label: '申请时间', visible: true, width: 140 },
    { id: 'planBidDate', label: '计划招标时间', visible: true, width: 120 },
    { id: 'projectStatus', label: '状态', visible: true, width: 110 },
    { id: 'cancelReason', label: '退回/驳回理由', visible: false, width: 160 },
  ];
}

function normalizeRecord(r: TechAgreementJointReviewRecord): TechAgreementJointReviewRecord {
  const projectStatus = normalizePlanReviewStatus(r.projectStatus as string);
  let jointMeeting =
    r.jointMeeting ||
    (projectStatus === 'reviewing' || projectStatus === 'approved'
      ? defaultJointMeeting(Number(r.zsSortNo) || 0)
      : undefined);
  if (jointMeeting && !jointMeeting.opinionDeadline) {
    jointMeeting = {
      ...jointMeeting,
      opinionDeadline: jointMeeting.reviewTime
        ? `${jointMeeting.reviewTime.slice(0, 10)}T18:00`
        : defaultJointMeeting(Number(r.zsSortNo) || 0).opinionDeadline,
    };
  }
  return {
    ...r,
    projectStatus,
    planName: r.planName || r.demandName,
    businessUnit: r.businessUnit || r.demandDept,
    jointMeeting,
  };
}

function getStored(): TechAgreementJointReviewRecord[] {
  try {
    const s = localStorage.getItem(TECH_AGREEMENT_JOINT_STORAGE_KEY);
    if (s) return (JSON.parse(s) as TechAgreementJointReviewRecord[]).map(normalizeRecord);
  } catch { /* noop */ }
  return initial.map(normalizeRecord);
}

/** 复用立项会审弹窗所需最小字段 */
function asPlanReviewRecord(r: TechAgreementJointReviewRecord): PlanReviewRecord {
  return {
    id: r.id,
    linkedPlanId: r.demandId,
    buSortNo: 0,
    pdSortNo: 0,
    ceSortNo: 0,
    odSortNo: 0,
    bcSortNo: 0,
    zsSortNo: r.zsSortNo,
    priorityLevel: 'B',
    applyYear: (r.applyTime || '').slice(0, 4) || '2026',
    projectMajorCategory: r.projectMajorCategory,
    businessUnit: r.businessUnit || r.demandDept,
    projectCategory: r.demandType,
    planName: r.planName || r.demandName,
    budget: r.demandAmount,
    benefit: 0,
    payment1: 0,
    payment2: 0,
    payment3: 0,
    projectManager: r.applicant,
    latestStage: r.latestStage,
    projectStatus: r.projectStatus,
    startTime: r.planBidDate,
    endTime: '',
    applicant: r.applicant,
    applyDate: (r.applyTime || '').slice(0, 10),
    cancelReason: r.cancelReason,
    isCancelled: r.isCancelled,
    returnRestartNode: r.returnRestartNode,
    jointMeeting: r.jointMeeting,
  };
}

export default function TechAgreementJointReviewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const storageKey = TECH_AGREEMENT_JOINT_STORAGE_KEY;
  const colKey = 'tech-agreement-joint-review-cols-v1';

  const [records, setRecords] = useState<TechAgreementJointReviewRecord[]>(() => getStored());
  const [activeTab, setActiveTab] = useState<JointTab>('pending_joint');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [filterName, setFilterName] = useState('');
  const [filterDemandNo, setFilterDemandNo] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterDemandType, setFilterDemandType] = useState('');
  const [filterMajorCategory, setFilterMajorCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [headerSortField, setHeaderSortField] = useState<'demandAmount' | null>(null);
  const [headerSortDir, setHeaderSortDir] = useState<'none' | 'desc' | 'asc'>('none');
  const [pageSize, setPageSize] = useState(20);

  const [noticeOpen, setNoticeOpen] = useState(false);
  const [jointDetailTarget, setJointDetailTarget] = useState<TechAgreementJointReviewRecord | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  const { columns, resetColumns, toggleVisible, reorderColumns } =
    useColumnConfig(colKey, getDefaultColumns());

  useEffect(() => {
    if (location.state?.success) {
      showToast(location.state.message || '操作成功', 'success');
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(records));
  }, [records, storageKey]);

  useEffect(() => {
    setSelectedRows([]);
    setCurrentPage(1);
  }, [activeTab]);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const tabCounts = useMemo(() => ({
    pending_joint: records.filter((r) => r.projectStatus === 'pending_joint').length,
    reviewing: records.filter((r) => r.projectStatus === 'reviewing').length,
  }), [records]);

  const filtered = useMemo(() => {
    let list = records.filter((r) => {
      if (r.projectStatus !== activeTab) return false;
      if (filterName && !r.demandName.includes(filterName) && !r.projectName.includes(filterName)) return false;
      if (filterDemandNo && !r.demandNo.includes(filterDemandNo)) return false;
      if (filterDept && r.demandDept !== filterDept) return false;
      if (filterDemandType && r.demandType !== filterDemandType) return false;
      if (filterMajorCategory && r.projectMajorCategory !== filterMajorCategory) return false;
      return true;
    });
    if (headerSortField && headerSortDir !== 'none') {
      list = [...list].sort((a, b) => {
        const valA = a.demandAmount;
        const valB = b.demandAmount;
        return headerSortDir === 'desc' ? valB - valA : valA - valB;
      });
    }
    return list;
  }, [records, activeTab, filterName, filterDemandNo, filterDept, filterDemandType, filterMajorCategory, headerSortField, headerSortDir]);

  const displayList = useMemo(() => {
    if (filtered.length > 0) return filtered;
    return records.filter((r) => r.projectStatus === activeTab);
  }, [filtered, records, activeTab]);

  const usedFallback = filtered.length === 0 && displayList.length > 0 && !!(filterName || filterDemandNo || filterDept || filterDemandType || filterMajorCategory);

  const totalAmount = useMemo(() => displayList.reduce((s, r) => s + r.demandAmount, 0), [displayList]);
  const selectedAmount = useMemo(
    () => displayList.filter((r) => selectedRows.includes(r.id)).reduce((s, r) => s + r.demandAmount, 0),
    [displayList, selectedRows]
  );
  const selectedCount = selectedRows.length;
  const selectedPlans = useMemo(() => records.filter((r) => selectedRows.includes(r.id)), [records, selectedRows]);

  const totalPages = Math.ceil(displayList.length / pageSize) || 1;
  const pageOffset = (currentPage - 1) * pageSize;
  const paginated = displayList.slice(pageOffset, pageOffset + pageSize);

  const handleHeaderSort = (field: 'demandAmount') => {
    setHeaderSortField(field);
    setHeaderSortDir((prev) => {
      if (headerSortField !== field) return 'desc';
      if (prev === 'none') return 'desc';
      if (prev === 'desc') return 'asc';
      return 'none';
    });
  };

  const handleReset = () => {
    setFilterName('');
    setFilterDemandNo('');
    setFilterDept('');
    setFilterDemandType('');
    setFilterMajorCategory('');
    setHeaderSortField(null);
    setHeaderSortDir('none');
    setCurrentPage(1);
  };

  const handleView = (record: TechAgreementJointReviewRecord) => {
    navigate(demandDetailPath(record.projectId, record.demandId));
  };

  const handleModify = (record: TechAgreementJointReviewRecord) => {
    navigate(`/project-contract/requirement/form?projectId=${record.projectId}&id=${record.demandId}&mode=edit`);
  };

  const handleJointDetail = (record: TechAgreementJointReviewRecord) => setJointDetailTarget(record);

  const handleJointDetailSubmit = (payload: JointReviewDetailPayload) => {
    if (!jointDetailTarget) return;
    const prevMeeting = jointDetailTarget.jointMeeting;
    const meeting = {
      reviewTime: payload.reviewTime,
      location: payload.location,
      opinionDeadline: payload.opinionDeadline,
      participants: payload.participants.map((p) => {
        const old = prevMeeting?.participants.find(
          (x) => x.personId === p.personId || x.id === p.id
        );
        return {
          ...p,
          opinion: p.opinion || old?.opinion || '',
          signed: p.signed ?? old?.signed,
          signTime: p.signTime ?? old?.signTime,
          passResult: p.passResult ?? old?.passResult,
          attachments: p.attachments ?? old?.attachments,
        };
      }),
      opinionSummary: prevMeeting?.opinionSummary || '',
    };
    setRecords((prev) =>
      prev.map((r) => (r.id === jointDetailTarget.id ? { ...r, jointMeeting: meeting } : r))
    );
    setJointDetailTarget(null);
    showToast(payload.sendNotice ? '会审通知已修改并重新发送' : '会审通知已修改并提交');
  };

  const handleOpenNotice = () => {
    if (selectedRows.length === 0) {
      showToast('请先选择需要发起会审的需求', 'error');
      return;
    }
    setNoticeOpen(true);
  };

  const handleNoticeSubmit = (payload: {
    reviewTime: string;
    location: string;
    opinionDeadline: string;
    participants: { id: string; personId: string; personName: string; unit: string }[];
    sendNotice: boolean;
  }) => {
    const count = selectedRows.length;
    const meeting = {
      reviewTime: payload.reviewTime,
      location: payload.location,
      opinionDeadline: payload.opinionDeadline,
      participants: payload.participants.map((p) => ({
        ...p,
        opinion: '',
        signed: false,
        signTime: '',
        passResult: '' as const,
        attachments: [],
      })),
      opinionSummary: '',
    };
    setRecords((prev) =>
      prev.map((r) =>
        selectedRows.includes(r.id)
          ? {
              ...r,
              projectStatus: 'reviewing' as PlanReviewStatus,
              latestStage: '会审中',
              jointMeeting: meeting,
            }
          : r
      )
    );
    setSelectedRows([]);
    setNoticeOpen(false);
    setActiveTab('reviewing');
    showToast(
      payload.sendNotice
        ? `已提交并发送会审通知，${count} 条需求进入会审中`
        : `已提交会审，${count} 条需求进入会审中`
    );
  };

  const handleExportAll = () =>
    showToast(`正在导出 ${selectedRows.length > 0 ? selectedRows.length : displayList.length} 条数据...`, 'info');

  const renderPagination = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const inputCls = 'w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-slate-50';
  const paginationPages = renderPagination();

  return (
    <Layout>
      <div className="space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">技术协议会审</h1>
          <p className="text-xs text-steel-400 mt-0.5">
            对待会审需求计划发起专业会审通知，对会审中需求进行会审过程跟踪
          </p>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3.5">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">需求名称</label>
              <input value={filterName} onChange={(e) => setFilterName(e.target.value)} placeholder="需求/项目名称模糊匹配" className={inputCls} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">需求编号</label>
              <input value={filterDemandNo} onChange={(e) => setFilterDemandNo(e.target.value)} placeholder="模糊匹配" className={inputCls} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">需求部门</label>
              <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className={inputCls + ' cursor-pointer'}>
                <option value="">全部部门</option>
                {techAgreementDemandDepts.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">项目大类</label>
              <select value={filterMajorCategory} onChange={(e) => setFilterMajorCategory(e.target.value)} className={inputCls + ' cursor-pointer'}>
                <option value="">全部大类</option>
                {techAgreementMajorCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right flex-shrink-0">需求类型</label>
              <select value={filterDemandType} onChange={(e) => setFilterDemandType(e.target.value)} className={inputCls + ' cursor-pointer'}>
                <option value="">全部类型</option>
                {techAgreementDemandTypes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-steel-100">
            <button type="button" onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-steel-500 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap">
              <i className="ri-refresh-line" />重置
            </button>
            <button type="button" onClick={() => setCurrentPage(1)}
              className="flex items-center gap-1.5 px-5 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}>
              <i className="ri-search-line" />查询
            </button>
          </div>
        </div>

        {usedFallback && (
          <p className="text-xs text-amber-600">未匹配到记录，已展示当前 TAB 全部演示数据</p>
        )}

        <div className="bg-white rounded-lg border border-steel-200 px-1 py-1 inline-flex flex-wrap gap-0.5">
          {([
            { key: 'pending_joint' as const, label: '待会审' },
            { key: 'reviewing' as const, label: '会审中' },
          ]).map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2 text-sm rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-white font-medium' : 'text-steel-500 hover:text-steel-700'
                }`}
                style={active ? { background: 'linear-gradient(135deg, #10b981, #059669)' } : undefined}
              >
                {tab.label}
                <span className={`ml-1.5 text-xs ${active ? 'text-emerald-100' : 'text-steel-400'}`}>
                  ({tabCounts[tab.key]})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {activeTab === 'pending_joint' && (
              <button
                type="button"
                onClick={handleOpenNotice}
                className="flex items-center gap-1.5 px-4 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)' }}
              >
                <i className="ri-mail-send-line" />
                专业会审通知
                {selectedRows.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-xs bg-white/20 rounded-full">{selectedRows.length}</span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleExportAll}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-file-excel-2-line" />
              导出Excel
              {selectedRows.length > 0 && <span className="ml-1 text-xs text-steel-400">({selectedRows.length}条)</span>}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-steel-500 bg-white border border-steel-200 rounded-lg px-3 py-2">
            <i className="ri-bar-chart-box-line text-steel-400" />
            <span>总需求金额</span>
            <span className="font-semibold text-steel-800">{totalAmount.toFixed(2)}万元</span>
            <span className="text-steel-300">|</span>
            <span className="font-semibold text-steel-800">{displayList.length}</span>
            <span>项</span>
            {selectedCount > 0 && (
              <>
                <span className="text-steel-300 mx-1">|</span>
                <span>所选金额合计</span>
                <span className="font-semibold text-primary-600">{selectedAmount.toFixed(2)}万元</span>
                <span className="text-steel-300">|</span>
                <span className="font-semibold text-primary-600">{selectedCount}</span>
                <span>项</span>
              </>
            )}
          </div>
        </div>

        <JointReviewTable
          records={paginated}
          selectedRows={selectedRows}
          columns={columns}
          actionMode={activeTab}
          pageOffset={pageOffset}
          sortField={headerSortField}
          sortDir={headerSortDir}
          onHeaderSort={handleHeaderSort}
          onToggleSelectAll={() => setSelectedRows(selectedRows.length === paginated.length ? [] : paginated.map((r) => r.id))}
          onToggleSelectRow={(id) => setSelectedRows((prev) => prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id])}
          onView={handleView}
          onModify={handleModify}
          onJointDetail={handleJointDetail}
          onSmsToast={(msg) => showToast(msg, 'success')}
          onToggleVisible={toggleVisible}
          onReorder={reorderColumns}
          onResetColumns={resetColumns}
        />

        {displayList.length > 0 && (
          <div className="flex items-center justify-between bg-white rounded-lg border border-steel-200 px-4 py-3">
            <div className="flex items-center gap-3 text-sm text-steel-500">
              <span>共 <span className="font-medium text-steel-700">{displayList.length}</span> 条</span>
              <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                className="px-2 py-1 text-sm border border-steel-200 rounded-md cursor-pointer focus:outline-none">
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 text-steel-500 disabled:opacity-40 cursor-pointer">
                <i className="ri-arrow-left-s-line" />
              </button>
              {paginationPages.map((page, i) =>
                page === '...' ? (
                  <span key={`dot-${i}`} className="w-8 h-8 flex items-center justify-center text-steel-400 text-sm">···</span>
                ) : (
                  <button key={page} type="button" onClick={() => setCurrentPage(page as number)}
                    className={`w-8 h-8 flex items-center justify-center rounded-md text-sm cursor-pointer ${
                      currentPage === page ? 'text-white' : 'border border-steel-200 text-steel-600'
                    }`}
                    style={currentPage === page ? { background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' } : undefined}>
                    {page}
                  </button>
                )
              )}
              <button type="button" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 text-steel-500 disabled:opacity-40 cursor-pointer">
                <i className="ri-arrow-right-s-line" />
              </button>
            </div>
          </div>
        )}
      </div>

      <JointReviewNoticeModal
        open={noticeOpen}
        planNames={selectedPlans.map((p) => p.demandName)}
        businessUnits={selectedPlans.map((p) => p.demandDept)}
        onClose={() => setNoticeOpen(false)}
        onSubmit={handleNoticeSubmit}
      />

      <JointReviewDetailModal
        open={!!jointDetailTarget}
        record={jointDetailTarget ? asPlanReviewRecord(jointDetailTarget) : null}
        onClose={() => setJointDetailTarget(null)}
        onSubmit={handleJointDetailSubmit}
      />

      {toast && (
        <div className="fixed top-16 right-4 z-[9999]">
          <div className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border ${
            toast.type === 'success' ? 'bg-green-50 border-green-200' :
            toast.type === 'error' ? 'bg-red-50 border-red-200' : 'bg-sky-50 border-sky-200'
          }`}>
            <span className={`text-sm ${
              toast.type === 'success' ? 'text-green-700' :
              toast.type === 'error' ? 'text-red-700' : 'text-sky-700'
            }`}>{toast.msg}</span>
          </div>
        </div>
      )}
    </Layout>
  );
}
