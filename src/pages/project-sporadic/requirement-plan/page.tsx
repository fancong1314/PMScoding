import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import {
  formatCurrency,
  getSporadicEngineeringDemands,
  type EngineeringDemand,
} from '@/mocks/engineeringRequirementMocks';
import ApprovalResultModal from '@/pages/project-contract/requirement/components/ApprovalResultModal';
import DemandFormModal from '@/pages/project-contract/requirement/components/DemandFormModal';
import DemandDetailModal from '@/pages/project-contract/requirement/components/DemandDetailModal';

/**
 * 零星工程需求计划：复用技术协议申报「需求计划清单」交互，
 * 不展示立项号 / 项目名称 / 项目提报单位 / 项目负责人等项目字段。
 */
export default function SporadicRequirementPlanPage() {
  const seedDemands = useMemo(() => getSporadicEngineeringDemands(), []);
  const [demands, setDemands] = useState<EngineeringDemand[]>(seedDemands);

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

  const thCls = 'px-3 py-3 text-xs font-semibold text-steel-600 whitespace-nowrap border-b border-steel-200 text-left';
  const tdCls = 'px-3 py-3 border-b border-steel-100 whitespace-nowrap';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-steel-100">
          <div>
            <h1 className="text-base font-semibold text-steel-900">需求计划清单</h1>
            <p className="text-xs text-steel-400 mt-0.5">零星工程需求申报与审批跟踪</p>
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
          <table className="w-full text-sm min-w-[1280px]">
            <thead>
              <tr style={{ backgroundColor: '#f5f7fa' }}>
                <th className={`${thCls} sticky left-0 z-20 min-w-[56px]`} style={{ backgroundColor: '#f5f7fa' }}>
                  序号
                </th>
                <th className={`${thCls} sticky left-[56px] z-20 min-w-[120px]`} style={{ backgroundColor: '#f5f7fa', boxShadow: '2px 0 6px -2px rgba(0,0,0,0.06)' }}>
                  需求编号
                </th>
                <th className={`${thCls} min-w-[220px]`}>需求名称</th>
                <th className={thCls}>需求类型</th>
                <th className={thCls}>采购目录</th>
                <th className={thCls}>采购方式</th>
                <th className={thCls}>计划招标时间</th>
                <th className={thCls}>推荐供应商</th>
                <th className={`${thCls} text-right`}>需求金额（元）</th>
                <th className={thCls}>需求部门</th>
                <th className={thCls}>申请人</th>
                <th className={thCls}>申请时间</th>
                <th className={thCls}>状态</th>
                <th
                  className={`${thCls} text-center sticky right-0 z-20 min-w-[220px]`}
                  style={{ backgroundColor: '#f5f7fa', boxShadow: '-2px 0 6px -2px rgba(0,0,0,0.08)' }}
                >
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              {demands.length === 0 ? (
                <tr>
                  <td colSpan={14} className="px-3 py-16 text-center text-sm text-steel-400">
                    暂无需求计划，请点击「新增」
                  </td>
                </tr>
              ) : (
                demands.map((d, idx) => {
                  const rowBg = idx % 2 === 0 ? '#ffffff' : '#fafbfd';
                  return (
                    <tr key={d.id} style={{ backgroundColor: rowBg }}>
                      <td className={`${tdCls} text-steel-500 sticky left-0 z-10`} style={{ backgroundColor: rowBg }}>
                        {idx + 1}
                      </td>
                      <td
                        className={`${tdCls} font-mono text-xs text-steel-700 sticky left-[56px] z-10`}
                        style={{ backgroundColor: rowBg, boxShadow: '2px 0 6px -2px rgba(0,0,0,0.04)' }}
                      >
                        {d.demandNo}
                      </td>
                      <td className={tdCls}>
                        <button
                          type="button"
                          onClick={() => setDetailDemand(d)}
                          className="text-sky-600 hover:underline cursor-pointer text-left"
                        >
                          {d.demandName}
                        </button>
                      </td>
                      <td className={`${tdCls} text-steel-700`}>{d.demandType}</td>
                      <td className={`${tdCls} text-steel-700`}>{d.purchaseCategory}</td>
                      <td className={`${tdCls} text-steel-700`}>{d.purchaseMethod}</td>
                      <td className={`${tdCls} text-steel-600`}>{d.planBidDate || '—'}</td>
                      <td className={`${tdCls} text-steel-700`}>
                        {d.recommendSupplier && d.supplierName ? d.supplierName : '—'}
                      </td>
                      <td className={`${tdCls} text-steel-800 font-medium text-right tabular-nums`}>
                        {formatCurrency(d.demandAmount)}
                      </td>
                      <td className={`${tdCls} text-steel-700`}>{d.demandDept}</td>
                      <td className={`${tdCls} text-steel-700`}>{d.applicant || d.handler}</td>
                      <td className={`${tdCls} text-steel-500`}>
                        {(d.applyTime || d.createTime || '').slice(0, 10) || '—'}
                      </td>
                      <td className={tdCls}>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBg[d.status]}`}>
                          {d.status}
                        </span>
                      </td>
                      <td
                        className={`${tdCls} text-center sticky right-0 z-10`}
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
                            <span className="px-2 py-1 text-xs text-steel-300 border border-steel-100 rounded bg-slate-50">
                              编辑
                            </span>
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
                            <span className="px-2 py-1 text-xs text-steel-300 border border-steel-100 rounded bg-slate-50">
                              查看审批
                            </span>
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

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      {formMode && (
        <DemandFormModal
          mode={formMode}
          variant="sporadic"
          demand={formMode === 'edit' ? selectedDemand : null}
          onClose={() => {
            setFormMode(null);
            setSelectedDemand(null);
          }}
          onSaved={(msg) => showToast(msg)}
        />
      )}

      {detailDemand && (
        <DemandDetailModal
          variant="sporadic"
          demand={detailDemand}
          onClose={() => setDetailDemand(null)}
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
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemands((prev) => prev.filter((x) => x.id !== confirmDelete.id));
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
              <button
                type="button"
                onClick={() => setConfirmRevoke(null)}
                className="px-4 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemands((prev) =>
                    prev.map((x) =>
                      x.id === confirmRevoke.id ? { ...x, status: '已撤回' as const } : x,
                    ),
                  );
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
