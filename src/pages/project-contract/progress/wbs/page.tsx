import Layout from '@/components/feature/Layout';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getContractById,
  buildWBSTree,
  calcPlanDurationDays,
  getReportRecordsByTask,
  type WBSTask,
} from '@/mocks/contractProgressMocks';
import ReviewModal from './components/ReviewModal';
import ApprovalRecordModal from './components/ApprovalRecordModal';
import ReportRecordModal from './components/ReportRecordModal';
import ProgressReportModal from './components/ProgressReportModal';

export default function WBSPage() {
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get('contractId') ?? '';
  const contract = getContractById(contractId);
  const [tick, setTick] = useState(0);
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const ids = new Set<string>();
    (contract?.wbsTasks ?? []).forEach((t) => {
      if (t.level <= 2) ids.add(t.id);
    });
    return ids;
  });
  const [showReview, setShowReview] = useState(false);
  const [showApprovalRecord, setShowApprovalRecord] = useState(false);
  const [showReportRecord, setShowReportRecord] = useState(false);
  const [showAttachment, setShowAttachment] = useState(false);
  const [reportTask, setReportTask] = useState<WBSTask | null>(null);
  const [taskReportModal, setTaskReportModal] = useState<{
    taskId: string;
    taskName: string;
  } | null>(null);

  const tree = useMemo(() => {
    if (!contract) return [];
    void tick;
    return buildWBSTree(contract.wbsTasks);
  }, [contract, tick]);

  if (!contract) {
    return (
      <Layout>
        <div className="py-12 text-center text-steel-400 text-sm">
          <div className="w-12 h-12 flex items-center justify-center mx-auto mb-3 text-steel-300">
            <i className="ri-inbox-line text-3xl" />
          </div>
          未找到合同信息
        </div>
      </Layout>
    );
  }

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const wbsStatusColor = (status: string) => {
    const map: Record<string, { bg: string; text: string; border: string }> = {
      待提交: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
      待审核: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
      已驳回: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
      已通过: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
      变更审核中: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    };
    return map[status] ?? { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' };
  };

  const getLevelBg = (level: number) => {
    if (level === 1) return 'bg-stone-50';
    if (level === 2) return 'bg-slate-50';
    return 'bg-white';
  };

  const getLevelBadge = (level: number) => {
    if (level === 1) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (level === 2) return 'bg-sky-50 text-sky-700 border-sky-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const canReport = contract.wbsStatus === '已通过';

  const flatNodes = useMemo(() => {
    const result: (WBSTask & { visible: boolean; hasChildren: boolean })[] = [];
    const walk = (items: WBSTask[], visible: boolean) => {
      for (const t of items) {
        const hasChildren = !!t.children && t.children.length > 0;
        result.push({ ...t, visible, hasChildren });
        if (hasChildren) {
          walk(t.children!, visible && expanded.has(t.id));
        }
      }
    };
    walk(tree, true);
    return result;
  }, [tree, expanded]);

  const visibleNodes = flatNodes.filter((n) => n.visible);
  const statusStyle = wbsStatusColor(contract.wbsStatus);
  const taskReports = taskReportModal
    ? getReportRecordsByTask(taskReportModal.taskId)
    : [];

  const renderTable = () => (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-steel-50" style={{ borderBottom: '1px solid #e8edf3' }}>
            <th className="w-[60px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              序号
            </th>
            <th className="px-4 py-3 text-xs font-medium text-steel-600 text-left whitespace-nowrap">
              任务名称
            </th>
            <th className="w-[110px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              计划投入人员
            </th>
            <th className="w-[90px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              计划工期
            </th>
            <th className="w-[200px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              进度现状
            </th>
            <th className="w-[180px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              计划时间
            </th>
            <th className="w-[180px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              实际时间
            </th>
            <th className="w-[180px] px-3 py-3 text-xs font-medium text-steel-600 text-center whitespace-nowrap">
              操作
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleNodes.map((node, index) => {
            const isLeaf = node.taskType === 'leaf' || !node.hasChildren;
            return (
              <tr
                key={node.id}
                className={`${getLevelBg(node.level)} hover:bg-blue-50/30 transition-colors`}
                style={{ borderBottom: '1px solid #f1f5f9' }}
              >
                <td className="px-3 py-3 text-xs text-steel-500 text-center whitespace-nowrap">
                  {index + 1}
                </td>
                <td className="px-4 py-3 text-xs text-steel-800 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span style={{ paddingLeft: `${(node.level - 1) * 20}px` }} />
                    {node.hasChildren ? (
                      <button
                        type="button"
                        onClick={() => toggleExpand(node.id)}
                        className="w-5 h-5 flex items-center justify-center text-steel-400 hover:text-primary-600 transition-colors cursor-pointer rounded hover:bg-gray-200"
                      >
                        <i className={`ri-${expanded.has(node.id) ? 'subtract' : 'add'}-line`} />
                      </button>
                    ) : (
                      <span className="w-5" />
                    )}
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs border font-medium ${getLevelBadge(node.level)}`}
                    >
                      {node.level}级
                    </span>
                    <span className="font-medium">{node.name}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-xs text-steel-600 text-center whitespace-nowrap">
                  {node.planManpower > 0 ? `${node.planManpower} 人` : '—'}
                </td>
                <td className="px-3 py-3 text-xs text-steel-600 text-center whitespace-nowrap">
                  {(() => {
                    const d = calcPlanDurationDays(node.planStartDate, node.planEndDate);
                    return d > 0 ? `${d} 天` : '—';
                  })()}
                </td>
                <td className="px-3 py-3 text-xs border-b-0 whitespace-nowrap">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-steel-400 w-8 text-right whitespace-nowrap">
                        计划
                      </span>
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden min-w-[60px]">
                        <div
                          className="h-full bg-blue-400 rounded-full"
                          style={{ width: `${node.planProgress}%` }}
                        />
                      </div>
                      <span className="text-xs text-blue-500 w-8 text-right whitespace-nowrap">
                        {node.planProgress}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-steel-400 w-8 text-right whitespace-nowrap">
                        实际
                      </span>
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden min-w-[60px]">
                        <div
                          className={`h-full rounded-full ${
                            node.actualProgress >= node.planProgress
                              ? 'bg-emerald-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${node.actualProgress}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs w-8 text-right whitespace-nowrap ${
                          node.actualProgress >= node.planProgress
                            ? 'text-emerald-500'
                            : 'text-red-500'
                        }`}
                      >
                        {node.actualProgress}%
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-xs text-steel-600 text-center whitespace-nowrap">
                  {node.planStartDate} ~ {node.planEndDate}
                </td>
                <td className="px-3 py-3 text-xs text-center whitespace-nowrap">
                  {node.actualStartDate ? (
                    <span className={node.actualEndDate ? 'text-steel-600' : 'text-amber-600'}>
                      {node.actualStartDate} ~ {node.actualEndDate || '进行中'}
                    </span>
                  ) : (
                    <span className="text-steel-400">--</span>
                  )}
                </td>
                <td className="px-3 py-3 text-xs text-center whitespace-nowrap">
                  <div className="flex items-center justify-center gap-1 flex-wrap">
                    {isLeaf && (
                      <button
                        type="button"
                        onClick={() =>
                          setTaskReportModal({ taskId: node.id, taskName: node.name })
                        }
                        className="px-2 py-1 text-xs bg-sky-50 text-sky-600 rounded border border-sky-200 hover:bg-sky-500 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-history-line mr-1" />
                        汇报记录
                      </button>
                    )}
                    {isLeaf && canReport && (
                      <button
                        type="button"
                        onClick={() => setReportTask(node)}
                        className="px-2 py-1 text-xs bg-emerald-50 text-emerald-700 rounded border border-emerald-200 hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-edit-line mr-1" />
                        进度汇报
                      </button>
                    )}
                    {!isLeaf && contract.wbsStatus === '待审核' && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-steel-400 border border-gray-200">
                        审核中
                      </span>
                    )}
                    {contract.wbsStatus === '已驳回' && isLeaf && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-red-50 text-red-600 border border-red-200">
                        需重新拆解
                      </span>
                    )}
                    {contract.wbsStatus === '变更审核中' && !isLeaf && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-purple-50 text-purple-500 border border-purple-200">
                        变更审核中
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-4">
        <div className="bg-white rounded-lg p-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            {(contract.wbsStatus === '待审核' || contract.wbsStatus === '变更审核中') && (
              <button
                onClick={() => setShowReview(true)}
                className="px-4 py-1.5 text-sm font-medium text-white rounded-md cursor-pointer whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
              >
                <div className="w-4 h-4 flex items-center justify-center inline-flex mr-1">
                  <i className="ri-check-double-line text-xs" />
                </div>
                审核
              </button>
            )}
            <button
              onClick={() => setShowApprovalRecord(true)}
              className="px-4 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <div className="w-4 h-4 flex items-center justify-center inline-flex mr-1">
                <i className="ri-time-line text-xs" />
              </div>
              审批记录
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowReportRecord(true)}
              className="px-4 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-md hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <div className="w-4 h-4 flex items-center justify-center inline-flex mr-1">
                <i className="ri-file-list-3-line text-xs" />
              </div>
              汇报记录
            </button>
            <button
              onClick={() => setShowAttachment(true)}
              className="px-4 py-1.5 text-sm font-medium text-steel-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <div className="w-4 h-4 flex items-center justify-center inline-flex mr-1">
                <i className="ri-attachment-line text-xs" />
              </div>
              附件
            </button>
            <button className="px-4 py-1.5 text-sm font-medium text-steel-600 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap">
              <div className="w-4 h-4 flex items-center justify-center inline-flex mr-1">
                <i className="ri-download-line text-xs" />
              </div>
              下载
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs text-steel-500">合同名称</span>
                <span className="text-sm font-semibold text-steel-800">{contract.contractName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-steel-500">合同编号</span>
                <span className="text-sm font-medium text-steel-700">{contract.contractNo}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-steel-500">WBS状态</span>
                <span
                  className={`text-xs px-2.5 py-1 rounded-md font-medium border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                >
                  {contract.wbsStatus}
                </span>
              </div>
              {contract.wbsVersion && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-steel-500">当前生效版本</span>
                  <span className="text-sm font-medium text-primary-600">{contract.wbsVersion}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-steel-500">整体进度</span>
              <div className="w-40 h-3 bg-steel-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${contract.actualProgress}%` }}
                />
              </div>
              <span className="text-sm font-medium text-steel-800">{contract.actualProgress}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg overflow-hidden">
          {contract.wbsStatus === '待提交' && (
            <div className="py-16 text-center">
              <div className="w-16 h-16 flex items-center justify-center mx-auto mb-4 rounded-full bg-gray-50">
                <i className="ri-inbox-line text-3xl text-gray-300" />
              </div>
              <p className="text-steel-500 text-sm">施工方尚未提交任务拆解</p>
            </div>
          )}

          {contract.wbsStatus === '已驳回' && (
            <div className="p-4">
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-5 h-5 flex items-center justify-center text-red-500">
                    <i className="ri-close-circle-line" />
                  </div>
                  <span className="text-sm font-semibold text-red-700">WBS拆解已驳回</span>
                </div>
                <p className="text-sm text-red-600">
                  甲方已整体驳回，请施工方重新拆解全部任务后再提交。
                </p>
              </div>
              {renderTable()}
            </div>
          )}

          {(contract.wbsStatus === '已通过' ||
            contract.wbsStatus === '待审核' ||
            contract.wbsStatus === '变更审核中') && (
            <div>
              <div className="px-4 py-3 border-b border-steel-100 flex items-center gap-2">
                <h2 className="text-base font-semibold text-steel-800">WBS任务拆解</h2>
                <span className="text-xs text-steel-400">共 {visibleNodes.length} 个任务</span>
              </div>
              {renderTable()}
            </div>
          )}
        </div>

        {showReview && <ReviewModal contract={contract} onClose={() => setShowReview(false)} />}
        {showApprovalRecord && (
          <ApprovalRecordModal
            records={contract.approvalRecords}
            onClose={() => setShowApprovalRecord(false)}
          />
        )}
        {showReportRecord && (
          <ReportRecordModal
            records={contract.reportRecords}
            contractId={contractId}
            onClose={() => setShowReportRecord(false)}
            onUpdated={() => setTick((n) => n + 1)}
          />
        )}
        {taskReportModal && (
          <ReportRecordModal
            records={taskReports}
            contractId={contractId}
            taskId={taskReportModal.taskId}
            taskName={taskReportModal.taskName}
            onClose={() => setTaskReportModal(null)}
            onUpdated={() => setTick((n) => n + 1)}
          />
        )}
        {reportTask && (
          <ProgressReportModal
            contractId={contractId}
            task={reportTask}
            onClose={() => setReportTask(null)}
            onSubmitted={() => setTick((n) => n + 1)}
          />
        )}
        {showAttachment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onClick={() => setShowAttachment(false)}
          >
            <div
              className="bg-white rounded-lg shadow-lg w-[400px] p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-sm font-semibold text-steel-800 mb-3">任务拆解附件</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors cursor-pointer">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-file-pdf-line text-xs" />
                  </div>
                  WBS拆解方案.pdf
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors cursor-pointer">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-file-excel-line text-xs" />
                  </div>
                  任务权重分配表.xlsx
                </button>
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors cursor-pointer">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-file-word-line text-xs" />
                  </div>
                  施工计划说明.docx
                </button>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setShowAttachment(false)}
                  className="px-4 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
