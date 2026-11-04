import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  getProjectDemands,
  getRequirementProjectById,
  formatCurrency,
  type EngineeringDemand,
} from '@/mocks/engineeringRequirementMocks';
import ApprovalResultModal from '../components/ApprovalResultModal';
import DemandFormModal from '../components/DemandFormModal';
import DemandDetailModal from '../components/DemandDetailModal';

export default function DemandListPage() {
  const navigate = useNavigate();
  const [urlParams, setUrlParams] = useSearchParams();
  const projectId = urlParams.get('projectId') || '';
  const project = getRequirementProjectById(projectId);
  const demands = getProjectDemands(projectId);

  const [showApprovalResult, setShowApprovalResult] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit' | null>(null);
  const [detailDemand, setDetailDemand] = useState<EngineeringDemand | null>(null);
  const [selectedDemand, setSelectedDemand] = useState<EngineeringDemand | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<EngineeringDemand | null>(null);
  const [confirmRevoke, setConfirmRevoke] = useState<EngineeringDemand | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const clearModalQuery = useCallback(() => {
    const next = new URLSearchParams(urlParams);
    next.delete('mode');
    next.delete('id');
    setUrlParams(next, { replace: true });
  }, [urlParams, setUrlParams]);

  useEffect(() => {
    const mode = urlParams.get('mode');
    const id = urlParams.get('id') || '';
    if (mode === 'add') {
      setFormMode('add');
      setSelectedDemand(null);
    } else if (mode === 'edit' && id) {
      const d = demands.find((x) => x.id === id) || null;
      if (d) {
        setFormMode('edit');
        setSelectedDemand(d);
      }
    } else if (mode === 'view' && id) {
      const d = demands.find((x) => x.id === id) || null;
      if (d) setDetailDemand(d);
    }
  }, [urlParams, demands]);

  const canModify = (status: string) => status === '新建' || status === '已驳回' || status === '已撤回';
  const canDelete = (status: string) => status === '新建';
  const canRevoke = (status: string) => status === '审批中';
  const hasApprovalRecords = (status: string) => status !== '新建' && status !== '已撤回';

  const statusBg: Record<string, string> = {
    新建: 'bg-slate-100 text-slate-600',
    审批中: 'bg-amber-50 text-amber-700',
    已通过: 'bg-emerald-50 text-emerald-700',
    已驳回: 'bg-red-50 text-red-700',
    已撤回: 'bg-violet-50 text-violet-700',
    已撤销: 'bg-gray-50 text-gray-600',
  };

  if (!project) {
    return (
      <Layout>
        <div className="bg-white rounded-lg border border-steel-200 p-10 text-center">
          <p className="text-sm text-steel-500 mb-3">未找到项目信息</p>
          <button
            type="button"
            onClick={() => navigate('/project-contract/requirement')}
            className="px-4 py-1.5 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-slate-50 cursor-pointer"
          >
            返回项目列表
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3.5 flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs text-steel-500">立项号</span>
            <span className="text-sm font-medium text-steel-800 font-mono">{project.approvalNo}</span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs text-steel-500">项目名称</span>
            <span className="text-sm font-medium text-steel-800 truncate">{project.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-steel-500">项目提报单位</span>
            <span className="text-sm font-medium text-steel-800">{project.ownerUnit}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-steel-500">项目负责人</span>
            <span className="text-sm font-medium text-steel-800">{project.projectManager}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/project-contract/requirement')}
            className="ml-auto px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer flex items-center gap-1"
          >
            <i className="ri-arrow-left-line" />
            返回列表
          </button>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-steel-100">
            <div>
              <h1 className="text-base font-semibold text-steel-900">需求计划清单</h1>
              <p className="text-xs text-steel-400 mt-0.5">本项目下技术协议申报与审批跟踪</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedDemand(null);
                setFormMode('add');
              }}
              className="px-4 py-2 text-sm text-white rounded-md cursor-pointer flex items-center gap-1 whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg,#1e3a5f,#2d5a8e)' }}
            >
              <i className="ri-add-line" />
              新增
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ minWidth: 1200 }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f7fa' }}>
                  {[
                    '序号', '需求编号', '需求名称', '需求类型', '采购目录', '采购方式',
                    '计划招标时间', '推荐供应商', '需求金额（元）', '需求部门', '申请人', '申请时间', '状态', '操作',
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-3 py-3 text-xs font-semibold text-steel-600 whitespace-nowrap border-b border-steel-200 ${
                        h === '操作' ? 'text-center sticky right-0 z-20' : 'text-left'
                      } ${h === '需求金额（元）' ? 'text-right' : ''}`}
                      style={h === '操作' ? { backgroundColor: '#f5f7fa', boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.08)' } : undefined}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {demands.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="px-3 py-16 text-center text-sm text-steel-400">
                      暂无需求计划，请点击「新增」创建
                    </td>
                  </tr>
                ) : (
                  demands.map((d, idx) => {
                    const rowBg = idx % 2 === 0 ? '#ffffff' : '#fafbfd';
                    return (
                      <tr key={d.id} style={{ backgroundColor: rowBg }}>
                        <td className="px-3 py-3 text-steel-500 border-b border-steel-100">{idx + 1}</td>
                        <td className="px-3 py-3 font-mono text-xs text-steel-700 border-b border-steel-100 whitespace-nowrap">
                          {d.demandNo}
                        </td>
                        <td className="px-3 py-3 border-b border-steel-100 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailDemand(d)}
                            className="text-sky-600 hover:underline cursor-pointer"
                          >
                            {d.demandName}
                          </button>
                        </td>
                        <td className="px-3 py-3 text-steel-700 border-b border-steel-100 whitespace-nowrap">{d.demandType}</td>
                        <td className="px-3 py-3 text-steel-700 border-b border-steel-100 whitespace-nowrap">{d.purchaseCategory}</td>
                        <td className="px-3 py-3 text-steel-700 border-b border-steel-100 whitespace-nowrap">{d.purchaseMethod}</td>
                        <td className="px-3 py-3 text-steel-600 border-b border-steel-100 whitespace-nowrap">{d.planBidDate || '—'}</td>
                        <td className="px-3 py-3 text-steel-700 border-b border-steel-100 whitespace-nowrap">
                          {d.recommendSupplier && d.supplierName ? d.supplierName : '—'}
                        </td>
                        <td className="px-3 py-3 text-steel-800 font-medium text-right border-b border-steel-100 whitespace-nowrap tabular-nums">
                          {formatCurrency(d.demandAmount)}
                        </td>
                        <td className="px-3 py-3 text-steel-700 border-b border-steel-100 whitespace-nowrap">{d.demandDept}</td>
                        <td className="px-3 py-3 text-steel-700 border-b border-steel-100 whitespace-nowrap">
                          {d.applicant || d.handler}
                        </td>
                        <td className="px-3 py-3 text-steel-500 border-b border-steel-100 whitespace-nowrap">
                          {(d.applyTime || d.createTime || '').slice(0, 10) || '—'}
                        </td>
                        <td className="px-3 py-3 border-b border-steel-100 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBg[d.status]}`}>
                            {d.status}
                          </span>
                        </td>
                        <td
                          className="px-3 py-3 border-b border-steel-100 whitespace-nowrap text-center sticky right-0 z-10"
                          style={{ backgroundColor: rowBg, boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.06)' }}
                        >
                          <div className="inline-flex items-center gap-1">
                            {canModify(d.status) ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDemand(d);
                                  setFormMode('edit');
                                }}
                                className="px-2 py-1 text-xs text-sky-700 border border-sky-200 rounded hover:bg-sky-50 cursor-pointer"
                              >
                                编辑
                              </button>
                            ) : (
                              <span className="px-2 py-1 text-xs text-steel-300 border border-steel-100 rounded bg-slate-50">编辑</span>
                            )}
                            {hasApprovalRecords(d.status) ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDemand(d);
                                  setShowApprovalResult(true);
                                }}
                                className="px-2 py-1 text-xs text-steel-600 border border-steel-200 rounded hover:bg-slate-50 cursor-pointer"
                              >
                                查看审批
                              </button>
                            ) : (
                              <span className="px-2 py-1 text-xs text-steel-300 border border-steel-100 rounded bg-slate-50">查看审批</span>
                            )}
                            {canDelete(d.status) ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(d)}
                                className="px-2 py-1 text-xs text-red-600 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                              >
                                删除
                              </button>
                            ) : null}
                            {canRevoke(d.status) ? (
                              <button
                                type="button"
                                onClick={() => setConfirmRevoke(d)}
                                className="px-2 py-1 text-xs text-amber-600 border border-amber-200 rounded hover:bg-amber-50 cursor-pointer"
                              >
                                撤销
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      {formMode && (
        <DemandFormModal
          mode={formMode}
          project={project}
          demand={formMode === 'edit' ? selectedDemand : null}
          onClose={() => {
            setFormMode(null);
            setSelectedDemand(null);
            clearModalQuery();
          }}
          onSaved={(msg) => showToast(msg)}
        />
      )}

      {detailDemand && (
        <DemandDetailModal
          project={project}
          demand={detailDemand}
          onClose={() => {
            setDetailDemand(null);
            clearModalQuery();
          }}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-lg shadow-xl p-5 w-96">
            <h3 className="text-base font-semibold text-steel-800 mb-2">确认删除</h3>
            <p className="text-sm text-steel-600 mb-4">
              确定删除需求「{confirmDelete.demandName}」吗？此操作不可撤销。
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDelete(null)} className="px-4 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer">
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(null);
                  showToast('删除成功');
                }}
                className="px-4 py-1.5 text-sm text-white bg-red-500 rounded-md cursor-pointer"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmRevoke && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-lg shadow-xl p-5 w-96">
            <h3 className="text-base font-semibold text-steel-800 mb-2">确认撤销</h3>
            <p className="text-sm text-steel-600 mb-4">
              确定撤销需求「{confirmRevoke.demandName}」的审批吗？
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmRevoke(null)} className="px-4 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer">
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmRevoke(null);
                  showToast('撤销成功');
                }}
                className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer"
                style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}
              >
                确认撤销
              </button>
            </div>
          </div>
        </div>
      )}

      {showApprovalResult && selectedDemand && (
        <ApprovalResultModal demand={selectedDemand} onClose={() => setShowApprovalResult(false)} />
      )}
    </Layout>
  );
}
