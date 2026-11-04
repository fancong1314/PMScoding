import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  getContractById, getContractApplies, formatCurrency, CommencementApply,
  getStopResumeApplies,
  StopResumeApply,
} from '@/mocks/contractExecutionMocks';
import { getDelaysByContractId, delayStatusMap, hasDelayApplication } from '@/mocks/delays';
import { getChangesByContractId, changeStatusMap } from '@/mocks/changes';
import { getPricingsByContractId, pricingStatusMap } from '@/mocks/pricings';
import {
  getHandoversByContractId,
  handoverStatusMap,
  reviewHandoverApplication,
  type HandoverApplication,
} from '@/mocks/handovers';
import { getCompletionsByContractId, completionStatusMap } from '@/mocks/completions';
import {
  getContractDocumentByNo,
  getContractTextFileName,
} from '@/mocks/contractDocumentMocks';
import ContractTextPreviewModal, {
  buildPreviewFromDocument,
} from '@/pages/project-contract/document/components/ContractTextPreviewModal';
import ApprovalDetailModal from '../components/ApprovalDetailModal';
import HandoverReviewModal, {
  type HandoverReviewResult,
} from '../components/HandoverReviewModal';
import PunchlistPanel from '../components/PunchlistPanel';

const tabs = [
  { key: 'commencement', label: '开工' },
  { key: 'stop-resume', label: '停复工' },
  { key: 'delay', label: '延期' },
  { key: 'change', label: '变更' },
  { key: 'pricing', label: '认价' },
  { key: 'handover', label: '完工' },
  { key: 'punchlist', label: '尾项清单' },
  { key: 'completion', label: '验收' },
];

export default function ContractExecutionCommencementPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const contractId = urlParams.get('contractId') || '';
  const tabFromUrl = urlParams.get('tab') || '';
  const contract = getContractById(contractId);
  const applies = getContractApplies(contractId);
  const stopResumeApplies = getStopResumeApplies(contractId);
  const delayApplies = useMemo(() => getDelaysByContractId(contractId), [contractId]);
  const changeApplies = useMemo(() => getChangesByContractId(contractId), [contractId]);
  const pricingApplies = useMemo(() => getPricingsByContractId(contractId), [contractId]);
  const [handoverTick, setHandoverTick] = useState(0);
  const handoverApplies = useMemo(
    () => getHandoversByContractId(contractId),
    [contractId, handoverTick],
  );
  const completionApplies = useMemo(() => getCompletionsByContractId(contractId), [contractId]);

  const validTabKeys = tabs.map((t) => t.key);
  const [activeTab, setActiveTab] = useState(() =>
    validTabKeys.includes(tabFromUrl) ? tabFromUrl : 'commencement',
  );
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  useEffect(() => {
    if (validTabKeys.includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
      setPage(1);
    }
  }, [tabFromUrl, contractId]);
  const [toast, setToast] = useState('');
  const [showApprovalDetail, setShowApprovalDetail] = useState(false);
  const [showContractTextPreview, setShowContractTextPreview] = useState(false);
  const [commencementFallback, setCommencementFallback] = useState(false);
  const [handoverReviewApp, setHandoverReviewApp] = useState<HandoverApplication | null>(null);

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';

  const linkedDocument = useMemo(
    () => (contract ? getContractDocumentByNo(contract.contractNo) : undefined),
    [contract]
  );
  const contractTextFileName = linkedDocument
    ? getContractTextFileName(linkedDocument)
    : contract
      ? `${contract.contractNo}-合同正本.pdf`
      : '';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2000); };

  // ---- 开工 Tab ----
  const commencementMatched = useMemo(
    () =>
      applies.filter((a) => {
        if (dateRange.start && a.applyTime < dateRange.start) return false;
        if (dateRange.end && a.applyTime > dateRange.end + ' 23:59:59') return false;
        return true;
      }),
    [applies, dateRange]
  );

  const commencementRows = useMemo(() => {
    if (commencementMatched.length > 0) return commencementMatched;
    return applies;
  }, [commencementMatched, applies]);

  useEffect(() => {
    if (dateRange.start || dateRange.end) {
      setCommencementFallback(commencementMatched.length === 0 && applies.length > 0);
    } else {
      setCommencementFallback(false);
    }
  }, [commencementMatched.length, applies.length, dateRange.start, dateRange.end]);

  const totalPages = Math.ceil(commencementRows.length / pageSize) || 1;
  const paginated = commencementRows.slice((page - 1) * pageSize, page * pageSize);

  const statusBg: Record<string, string> = {
    '待审批': 'bg-amber-50 text-amber-700',
    '已通过': 'bg-emerald-50 text-emerald-700',
    '已退回': 'bg-red-50 text-red-700',
    '已签发': 'bg-blue-50 text-blue-700',
    '已打印': 'bg-slate-100 text-slate-700',
  };

  const handleDetail = useCallback((apply: CommencementApply) => {
    navigate(`/project-contract/execution/detail?applyId=${apply.id}&contractId=${contractId}`);
  }, [navigate, contractId]);

  const handleExport = () => { showToast('数据导出成功'); };

  const handleHandoverReviewConfirm = useCallback(
    (payload: { result: HandoverReviewResult; remark: string }) => {
      if (!handoverReviewApp) return;
      const updated = reviewHandoverApplication(
        handoverReviewApp.id,
        contractId,
        payload.result,
        payload.remark,
      );
      setHandoverReviewApp(null);
      if (!updated) {
        showToast('仅「审批中」的完工申请可审核');
        return;
      }
      setHandoverTick((v) => v + 1);
      showToast(payload.result === 'pass' ? '审核通过' : '已驳回该完工申请');
    },
    [handoverReviewApp, contractId],
  );

  const currentTabData = useMemo(() => {
    switch (activeTab) {
      case 'commencement':
        return commencementRows;
      case 'stop-resume':
        return stopResumeApplies;
      case 'delay':
        return delayApplies;
      case 'change':
        return changeApplies;
      case 'pricing':
        return pricingApplies;
      case 'handover':
        return handoverApplies;
      case 'completion':
        return completionApplies;
      default:
        return [];
    }
  }, [
    activeTab,
    commencementRows,
    stopResumeApplies,
    delayApplies,
    changeApplies,
    pricingApplies,
    handoverApplies,
    completionApplies,
  ]);
  const tabTotalPages = Math.ceil(currentTabData.length / pageSize) || 1;
  const tabPaginated = currentTabData.slice((page - 1) * pageSize, page * pageSize);

  const renderTabPagination = () => (
    <div className="flex items-center justify-between mt-3">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span>共 {currentTabData.length} 条</span>
        <span>每页 {pageSize} 条</span>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">上一页</button>
        <span className="px-3 py-1 text-sm text-slate-700">{page} / {tabTotalPages}</span>
        <button onClick={() => setPage(Math.min(tabTotalPages, page + 1))} disabled={page === tabTotalPages || tabTotalPages === 0} className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">下一页</button>
      </div>
    </div>
  );

  const viewDetailBtn = (path: string) => (
    <button
      type="button"
      onClick={() => navigate(path)}
      className="px-2 py-1 text-xs text-slate-600 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap"
    >
      查看详情
    </button>
  );

  // Stop-resume status styles
  const stopResumeStatusBg: Record<string, string> = {
    '已通过': 'bg-emerald-50 text-emerald-700',
    '审批中': 'bg-amber-50 text-amber-700',
    '已退回': 'bg-red-50 text-red-700',
    '暂存': 'bg-slate-100 text-slate-600',
  };

  const stopResumeTypeBg: Record<string, string> = {
    '合同停工': 'bg-orange-50 text-orange-700',
    '合同复工': 'bg-sky-50 text-sky-700',
  };

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5">
        {/* Contract Info */}
        {contract && (
          <div className="mb-4 px-4 py-2.5 bg-slate-50 rounded-lg border border-steel-200 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap min-w-0 text-sm">
              <span className="font-semibold text-steel-900 whitespace-nowrap">{contract.contractNo}</span>
              <span className="text-steel-300">|</span>
              <span className="text-steel-800 truncate max-w-[280px]" title={contract.contractName}>{contract.contractName}</span>
              <span className="text-steel-400 text-xs whitespace-nowrap">{formatCurrency(contract.revisedAmount)} 元</span>
              <span className="text-steel-400 text-xs truncate max-w-[160px]" title={contract.contractorName}>{contract.contractorName}</span>
              <span className={`px-1.5 py-0.5 rounded text-xs ${contract.contractStatus === '执行中' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-steel-600'}`}>{contract.contractStatus}</span>
              <button
                type="button"
                onClick={() => setShowContractTextPreview(true)}
                className="inline-flex items-center gap-1 text-xs text-sky-600 hover:text-sky-700 hover:underline cursor-pointer max-w-[180px]"
                title="点击预览合同文本"
              >
                <i className="ri-file-text-line shrink-0" />
                <span className="truncate">{contractTextFileName}</span>
              </button>
            </div>
            <button type="button" onClick={() => navigate('/project-contract/execution')} className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer inline-flex items-center gap-1 whitespace-nowrap">
              <i className="ri-arrow-left-line" />
              返回列表
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-4 p-1 bg-slate-100 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setPage(1); }}
              className={`px-4 py-2 text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.key ? 'bg-white text-slate-800 font-medium shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ============ 开工 TAB ============ */}
        {activeTab === 'commencement' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm text-slate-600 whitespace-nowrap">时间段筛选</span>
                <input type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} className="px-3 py-1.5 text-sm border border-slate-300 rounded-md w-32 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                <span className="text-sm text-slate-400">至</span>
                <input type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} className="px-3 py-1.5 text-sm border border-slate-300 rounded-md w-32 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                {commencementFallback && (
                  <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">筛选无匹配，已展示本合同全部开工演示数据</span>
                )}
              </div>
              <button onClick={handleExport} className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer flex items-center gap-1 whitespace-nowrap">
                <div className="w-4 h-4 flex items-center justify-center"><i className="ri-download-line" /></div>
                导出数据
              </button>
            </div>

            <div className="overflow-x-auto border border-steel-200 rounded-lg">
              <table className="w-full text-sm min-w-[1280px]">
                <thead className="sticky top-0 z-20">
                  <tr className="bg-slate-50" style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <th className={`${thCls} sticky left-0 z-30 bg-slate-50 border-r border-steel-200`}>申请单号</th>
                    <th className={`${thCls} min-w-[180px]`}>合同名称</th>
                    <th className={`${thCls} min-w-[140px]`}>项目名称</th>
                    <th className={`${thCls} min-w-[140px]`}>供应商</th>
                    <th className={thCls}>监理单位</th>
                    <th className={thCls}>项目负责人</th>
                    <th className={thCls}>发起人</th>
                    <th className={thCls}>发起时间</th>
                    <th className={thCls}>合同计划开工时间</th>
                    <th className={thCls}>合同计划完工时间</th>
                    <th className={thCls}>状态</th>
                    <th className={`${thCls} sticky right-0 z-30 bg-slate-50 border-l border-steel-200`}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="px-3 py-8 text-center text-sm text-steel-400">暂无开工申请数据</td>
                    </tr>
                  ) : (
                  paginated.map((apply) => (
                    <tr key={apply.id} className="group hover:bg-slate-50 transition-colors" style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap" style={{ position: 'sticky', left: 0, zIndex: 10, backgroundColor: '#ffffff', borderRight: '1px solid #e2e8f0' }}>{apply.applyNo}</td>
                      <td className="px-3 py-2 text-sm text-slate-800 whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis" title={apply.contractName}>{apply.contractName}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap max-w-[160px] overflow-hidden text-ellipsis" title={apply.projectName}>{apply.projectName}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap max-w-[160px] overflow-hidden text-ellipsis" title={apply.supplierName}>{apply.supplierName}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{apply.supervisorUnit || '无'}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{apply.projectManager}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{apply.initiator}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{apply.initiateTime || apply.applyTime}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{apply.planStartDate}</td>
                      <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{apply.planEndDate}</td>
                      <td className="px-3 py-2 text-sm whitespace-nowrap"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBg[apply.status]}`}>{apply.status}</span></td>
                      <td className="px-3 py-2 text-sm whitespace-nowrap" style={{ position: 'sticky', right: 0, zIndex: 10, backgroundColor: '#ffffff', borderLeft: '1px solid #e2e8f0' }}>
                        <div className="flex items-center gap-1 flex-wrap">
                          <button type="button" onClick={() => handleDetail(apply)} className="px-2 py-1 text-xs text-slate-600 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap">详情</button>
                        </div>
                      </td>
                    </tr>
                  ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>共 {commencementRows.length} 条</span><span>每页 {pageSize} 条</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">上一页</button>
                <span className="px-3 py-1 text-sm text-slate-700">{page} / {totalPages || 1}</span>
                <button onClick={() => setPage(Math.min(totalPages || 1, page + 1))} disabled={page === totalPages || totalPages === 0} className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">下一页</button>
              </div>
            </div>
          </>
        )}

        {/* ============ 停复工 TAB ============ */}
        {activeTab === 'stop-resume' && (
          <>
            <div className="flex items-center justify-end mb-4">
              <button onClick={() => navigate(`/project-contract/execution/stop-resume-form?contractId=${contractId}`)} className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer flex items-center gap-1 whitespace-nowrap" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                <div className="w-4 h-4 flex items-center justify-center"><i className="ri-add-line" /></div>
                新增
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-20">
                  <tr className="bg-slate-50" style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap" style={{ position: 'sticky', left: 0, zIndex: 30, backgroundColor: '#f8fafc', borderRight: '1px solid #e2e8f0' }}>申请单号</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">立项号</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">合同编号</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">合同名称</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">申请类型</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">申请人</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">申请时间</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap">审核状态</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap min-w-40">申请原因</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap" style={{ position: 'sticky', right: 0, zIndex: 30, backgroundColor: '#f8fafc', borderLeft: '1px solid #e2e8f0' }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {tabPaginated.length === 0 ? (
                    <tr><td colSpan={10} className="px-3 py-8 text-center text-sm text-slate-400">暂无停复工数据</td></tr>
                  ) : (
                    (tabPaginated as StopResumeApply[]).map((item) => (
                      <tr key={item.id} className="group hover:bg-slate-50 transition-colors" style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap" style={{ position: 'sticky', left: 0, zIndex: 10, backgroundColor: '#ffffff', borderRight: '1px solid #e2e8f0' }}>{item.applyNo}</td>
                        <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{item.approvalNo}</td>
                        <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{item.contractNo}</td>
                        <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap max-w-[200px] truncate" title={item.contractName}>{item.contractName}</td>
                        <td className="px-3 py-2 text-sm whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${stopResumeTypeBg[item.type] || 'bg-slate-100 text-slate-600'}`}>{item.type}</span>
                        </td>
                        <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{item.applicant}</td>
                        <td className="px-3 py-2 text-sm text-slate-700 whitespace-nowrap">{item.createDate} {item.createTime?.slice(0, 5)}</td>
                        <td className="px-3 py-2 text-sm whitespace-nowrap"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${stopResumeStatusBg[item.status] || 'bg-slate-100 text-slate-600'}`}>{item.status}</span></td>
                        <td className="px-3 py-2 text-sm text-slate-700 max-w-xs truncate" title={item.reason}>{item.reason}</td>
                        <td className="px-3 py-2 text-sm whitespace-nowrap" style={{ position: 'sticky', right: 0, zIndex: 10, backgroundColor: '#ffffff', borderLeft: '1px solid #e2e8f0' }}>
                          <div className="flex items-center gap-1 flex-wrap">
                            <button onClick={() => setShowApprovalDetail(true)} className="px-2 py-1 text-xs text-blue-700 border border-blue-200 rounded hover:bg-blue-50 cursor-pointer whitespace-nowrap">查看审批详情</button>
                            <button onClick={() => navigate(`/project-contract/execution/stop-resume-detail?id=${item.id}&contractId=${contractId}`)} className="px-2 py-1 text-xs text-slate-600 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap">查看申报详情</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>共 {currentTabData.length} 条</span><span>每页 {pageSize} 条</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">上一页</button>
                <span className="px-3 py-1 text-sm text-slate-700">{page} / {tabTotalPages || 1}</span>
                <button onClick={() => setPage(Math.min(tabTotalPages || 1, page + 1))} disabled={page === tabTotalPages || tabTotalPages === 0} className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">下一页</button>
              </div>
            </div>

          </>
        )}

        {activeTab === 'punchlist' && <PunchlistPanel contractId={contractId} pageSize={pageSize} />}

        {['delay', 'change', 'pricing', 'handover', 'completion'].includes(activeTab) && (
          <>
            <div className="overflow-x-auto border border-steel-200 rounded-lg">
              <table className="w-full text-sm min-w-[960px]">
                <thead className="sticky top-0 z-20">
                  <tr className="bg-slate-50 border-b border-steel-200">
                    {activeTab === 'delay' && (
                      <>
                        <th className={`${thCls} sticky left-0 z-30 bg-slate-50 border-r border-steel-200`}>申请单号</th>
                        <th className={thCls}>合同名称</th>
                        <th className={thCls}>合同编号</th>
                        <th className={thCls}>合同计划完工</th>
                        <th className={thCls}>延期后计划完工</th>
                        <th className={thCls}>延期天数</th>
                        <th className={thCls}>延期原因</th>
                        <th className={thCls}>状态</th>
                        <th className={thCls}>当前审核人</th>
                      </>
                    )}
                    {activeTab === 'change' && (
                      <>
                        <th className={`${thCls} sticky left-0 z-30 bg-slate-50 border-r border-steel-200`}>申请单号</th>
                        <th className={thCls}>变更名称</th>
                        <th className={thCls}>变更类型</th>
                        <th className={thCls}>变更原因</th>
                        <th className={thCls}>发起人</th>
                        <th className={thCls}>发起时间</th>
                        <th className={thCls}>状态</th>
                        <th className={thCls}>当前审核人</th>
                      </>
                    )}
                    {activeTab === 'pricing' && (
                      <>
                        <th className={`${thCls} sticky left-0 z-30 bg-slate-50 border-r border-steel-200`}>申请单号</th>
                        <th className={thCls}>认价内容简述</th>
                        <th className={thCls}>认价金额</th>
                        <th className={thCls}>超出比例(%)</th>
                        <th className={thCls}>关联变更</th>
                        <th className={thCls}>发起人</th>
                        <th className={thCls}>状态</th>
                        <th className={thCls}>当前审核人</th>
                      </>
                    )}
                    {activeTab === 'handover' && (
                      <>
                        <th className={`${thCls} sticky left-0 z-30 bg-slate-50 border-r border-steel-200`}>申请单号</th>
                        <th className={thCls}>合同名称</th>
                        <th className={thCls}>合同编号</th>
                        <th className={thCls}>合同实际完工时间</th>
                        <th className={thCls}>是否延期</th>
                        <th className={thCls}>状态</th>
                        <th className={thCls}>当前审核人</th>
                      </>
                    )}
                    {activeTab === 'completion' && (
                      <>
                        <th className={`${thCls} sticky left-0 z-30 bg-slate-50 border-r border-steel-200`}>工程名称</th>
                        <th className={thCls}>合同号</th>
                        <th className={thCls}>质量评定</th>
                        <th className={thCls}>是否按图施工完毕</th>
                        <th className={thCls}>变更是否施工完毕</th>
                        <th className={thCls}>验收意见</th>
                        <th className={thCls}>状态</th>
                        <th className={thCls}>当前审核人</th>
                      </>
                    )}
                    <th className={`${thCls} sticky right-0 z-30 bg-slate-50 border-l border-steel-200`}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {tabPaginated.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="px-3 py-8 text-center text-sm text-steel-400">暂无数据</td>
                    </tr>
                  ) : (
                    tabPaginated.map((row) => {
                      const r = row as Record<string, unknown>;
                      const detailPath =
                        activeTab === 'delay'
                          ? `/project-contract/execution/delay-detail?id=${r.id}&contractId=${contractId}`
                          : activeTab === 'change'
                            ? `/project-contract/execution/change-detail?id=${r.id}&contractId=${contractId}`
                            : activeTab === 'pricing'
                              ? `/project-contract/execution/pricing-detail?id=${r.id}&contractId=${contractId}`
                              : activeTab === 'handover'
                                ? `/project-contract/execution/handover-view?id=${r.id}&contractId=${contractId}`
                                : `/project-contract/execution/completion-view?id=${r.id}&contractId=${contractId}`;
                      return (
                        <tr key={String(r.id)} className="hover:bg-slate-50 border-b border-slate-100">
                          {activeTab === 'delay' && (
                            <>
                              <td className="px-3 py-2 text-sm sticky left-0 bg-white border-r border-steel-200">{String(r.applyNumber)}</td>
                              <td className="px-3 py-2 text-sm max-w-[180px] truncate" title={String(r.projectName)}>{String(r.projectName)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.contractNumber)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.originalEndDate)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.plannedEndDate)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.delayDays)}</td>
                              <td className="px-3 py-2 text-sm max-w-[160px] truncate" title={String(r.reason)}>{String(r.reason)}</td>
                              <td className="px-3 py-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${delayStatusMap[r.status as keyof typeof delayStatusMap].color} ${delayStatusMap[r.status as keyof typeof delayStatusMap].bg}`}>
                                  {delayStatusMap[r.status as keyof typeof delayStatusMap].label}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-sm">{String(r.currentApprover || '—')}</td>
                            </>
                          )}
                          {activeTab === 'change' && (
                            <>
                              <td className="px-3 py-2 text-sm sticky left-0 bg-white border-r border-steel-200">{String(r.applyNumber)}</td>
                              <td className="px-3 py-2 text-sm max-w-[160px] truncate">{String(r.changeName)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.changeType)}</td>
                              <td className="px-3 py-2 text-sm max-w-[160px] truncate">{((r.changeReasons as string[]) || []).join('、') || '—'}</td>
                              <td className="px-3 py-2 text-sm">{String(r.initiator)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.initiateTime)}</td>
                              <td className="px-3 py-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${changeStatusMap[r.status as keyof typeof changeStatusMap].color} ${changeStatusMap[r.status as keyof typeof changeStatusMap].bg}`}>
                                  {changeStatusMap[r.status as keyof typeof changeStatusMap].label}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-sm">{String(r.currentApprover || '—')}</td>
                            </>
                          )}
                          {activeTab === 'pricing' && (
                            <>
                              <td className="px-3 py-2 text-sm sticky left-0 bg-white border-r border-steel-200">{String(r.applyNumber)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.contentBrief)}</td>
                              <td className="px-3 py-2 text-sm text-right">{Number(r.budgetAmount).toLocaleString('zh-CN')}</td>
                              <td className="px-3 py-2 text-sm text-center">{String(r.exceedRatio)}</td>
                              <td className="px-3 py-2 text-sm max-w-[140px] truncate">{String(r.relatedChangeName || '—')}</td>
                              <td className="px-3 py-2 text-sm">{String(r.initiator)}</td>
                              <td className="px-3 py-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${pricingStatusMap[r.status as keyof typeof pricingStatusMap].color} ${pricingStatusMap[r.status as keyof typeof pricingStatusMap].bg}`}>
                                  {pricingStatusMap[r.status as keyof typeof pricingStatusMap].label}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-sm">{String(r.currentApprover || '—')}</td>
                            </>
                          )}
                          {activeTab === 'handover' && (
                            <>
                              <td className="px-3 py-2 text-sm sticky left-0 bg-white border-r border-steel-200">{String(r.applyNumber)}</td>
                              <td className="px-3 py-2 text-sm max-w-[200px] truncate">{String(r.projectContractName)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.contractNumber)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.completionDate || '—')}</td>
                              <td className="px-3 py-2 text-sm">{hasDelayApplication(String(r.contractId)) || r.isDelayed ? '是' : '否'}</td>
                              <td className="px-3 py-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${handoverStatusMap[r.status as keyof typeof handoverStatusMap].color} ${handoverStatusMap[r.status as keyof typeof handoverStatusMap].bg}`}>
                                  {handoverStatusMap[r.status as keyof typeof handoverStatusMap].label}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-sm">{String(r.currentApprover || '—')}</td>
                            </>
                          )}
                          {activeTab === 'completion' && (
                            <>
                              <td className="px-3 py-2 text-sm sticky left-0 bg-white border-r border-steel-200">{String(r.projectName)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.contractNumber)}</td>
                              <td className="px-3 py-2 text-sm">{String(r.qualityAssessment || '—')}</td>
                              <td className="px-3 py-2 text-sm">{String(r.isBuiltPerDrawing || '—')}</td>
                              <td className="px-3 py-2 text-sm">{String(r.isChangeCompleted || '—')}</td>
                              <td className="px-3 py-2 text-sm max-w-[160px] truncate">{String(r.acceptanceOpinion || '—')}</td>
                              <td className="px-3 py-2 text-sm">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${completionStatusMap[r.status as keyof typeof completionStatusMap].color} ${completionStatusMap[r.status as keyof typeof completionStatusMap].bg}`}>
                                  {completionStatusMap[r.status as keyof typeof completionStatusMap].label}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-sm">{String(r.currentApprover || '—')}</td>
                            </>
                          )}
                          <td className="px-3 py-2 text-sm sticky right-0 bg-white border-l border-steel-200">
                            <div className="flex items-center gap-1 flex-wrap">
                              {activeTab === 'handover' && r.status === 'approving' && (
                                <button
                                  type="button"
                                  onClick={() => setHandoverReviewApp(row as HandoverApplication)}
                                  className="px-2 py-1 text-xs text-emerald-700 border border-emerald-200 rounded hover:bg-emerald-50 cursor-pointer whitespace-nowrap"
                                >
                                  审核
                                </button>
                              )}
                              {viewDetailBtn(detailPath)}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {renderTabPagination()}
          </>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      {/* Approval Detail Modal */}
      {showApprovalDetail && (
        <ApprovalDetailModal onClose={() => setShowApprovalDetail(false)} />
      )}

      {handoverReviewApp && (
        <HandoverReviewModal
          app={handoverReviewApp}
          onClose={() => setHandoverReviewApp(null)}
          onConfirm={handleHandoverReviewConfirm}
        />
      )}

      {showContractTextPreview && contract && (
        <ContractTextPreviewModal
          open
          {...(linkedDocument
            ? buildPreviewFromDocument(linkedDocument)
            : {
                fileName: contractTextFileName,
                contractName: contract.contractName,
                contractNo: contract.contractNo,
                partyA: '贵港钢铁集团有限公司',
                partyB: contract.contractorName,
                amount: contract.contractAmount,
                mainContent: contract.mainContent || contract.contractContent,
              })}
          onClose={() => setShowContractTextPreview(false)}
        />
      )}
    </Layout>
  );
}