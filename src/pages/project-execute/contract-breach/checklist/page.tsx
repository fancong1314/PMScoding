import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  breachPaymentStatusStyle,
  breachTypeStyle,
  formatBreachYuan,
  getBreachAssessmentsByContractId,
  getBreachContractContext,
  summarizeBreachAssessments,
  type BreachAssessment,
} from '@/mocks/contractBreachMocks';
import BreachAddModal from '../components/BreachAddModal';
import AssessmentItemsTable from '../components/AssessmentItemsTable';

export default function ContractBreachChecklistPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';

  const contract = useMemo(() => getBreachContractContext(contractId), [contractId]);
  const [tick, setTick] = useState(0);
  const assessments = useMemo(
    () => getBreachAssessmentsByContractId(contractId),
    [contractId, tick],
  );
  const summary = useMemo(() => summarizeBreachAssessments(assessments), [assessments]);

  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [detail, setDetail] = useState<BreachAssessment | null>(null);
  const [itemsPopup, setItemsPopup] = useState<BreachAssessment | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(assessments.length / pageSize));
  const paginated = assessments.slice((page - 1) * pageSize, page * pageSize);

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-steel-700';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg font-semibold text-steel-900">考核清单</h1>
            <p className="text-xs text-steel-400 mt-0.5">当前合同违约考核记录</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!contract}
              onClick={() => setAddOpen(true)}
              className="px-3 py-1.5 text-sm text-white rounded-md cursor-pointer disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              <i className="ri-add-line mr-1" />
              新增考核
            </button>
            <button
              type="button"
              onClick={() => navigate('/participant/contract-breach')}
              className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              返回合同列表
            </button>
          </div>
        </div>

        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 flex items-start gap-2">
          <i className="ri-error-warning-line text-base mt-0.5 shrink-0" />
          <span>请提醒供应商及时缴纳考核款，否则无法发发起款项申报或抵扣双倍考核款</span>
        </div>

        <div className="rounded-lg border border-steel-200 bg-slate-50/70 px-4 py-3">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-3">
            <div className="text-sm md:col-span-2">
              <div className="text-xs text-steel-400 mb-0.5">合同名称</div>
              <div className="font-medium text-steel-800 break-all">{contractName || '—'}</div>
            </div>
            <div className="text-sm">
              <div className="text-xs text-steel-400 mb-0.5">合同号</div>
              <div className="font-medium text-steel-800 font-mono">{contractNo || '—'}</div>
            </div>
            <div className="text-sm">
              <div className="text-xs text-steel-400 mb-0.5">考核次数汇总</div>
              <div className="font-semibold text-steel-800">{summary.count} 次</div>
            </div>
            <div className="text-sm">
              <div className="text-xs text-steel-400 mb-0.5">考核金额汇总（元）</div>
              <div className="font-semibold text-red-600 font-mono">{formatBreachYuan(summary.amountYuan)}</div>
            </div>
            <div className="text-sm">
              <div className="text-xs text-steel-400 mb-0.5">待缴纳考核款（元）</div>
              <div className="font-semibold text-amber-700 font-mono">
                {formatBreachYuan(summary.unpaidAmountYuan)}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-steel-200 rounded-lg">
          <table className="w-full text-sm min-w-[1280px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-steel-200">
                <th className={`${thCls} w-14`}>序号</th>
                <th className={thCls}>考核类型</th>
                <th className={thCls}>考核人</th>
                <th className={thCls}>考核时间</th>
                <th className={thCls}>考核原因</th>
                <th className={`${thCls} text-right`}>考核金额（元）</th>
                <th className={thCls}>考核款缴纳截至时间</th>
                <th className={thCls}>考核款缴纳状态</th>
                <th className={`${thCls} text-center`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-10 text-center text-sm text-steel-400">
                    暂无考核记录，可点击「新增考核」录入
                  </td>
                </tr>
              ) : (
                paginated.map((row, idx) => {
                  const type = row.assessmentType || row.source || '管理';
                  return (
                    <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className={`${tdCls} text-steel-500`}>{(page - 1) * pageSize + idx + 1}</td>
                      <td className={tdCls}>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${breachTypeStyle[type]}`}
                        >
                          {type}
                        </span>
                      </td>
                      <td className={`${tdCls} whitespace-nowrap`}>{row.assessor}</td>
                      <td className={`${tdCls} whitespace-nowrap`}>{row.assessTime}</td>
                      <td className={`${tdCls} max-w-[300px]`}>
                        <span className="line-clamp-2" title={row.reason}>
                          {row.reason}
                        </span>
                      </td>
                      <td className={`${tdCls} text-right font-mono whitespace-nowrap`}>
                        <button
                          type="button"
                          onClick={() => setItemsPopup(row)}
                          className="text-sky-600 hover:text-sky-700 hover:underline cursor-pointer font-mono"
                          title="查看考核事项"
                        >
                          {formatBreachYuan(row.amountYuan)}
                        </button>
                      </td>
                      <td className={`${tdCls} whitespace-nowrap`}>{row.payDeadline || '—'}</td>
                      <td className={tdCls}>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                            breachPaymentStatusStyle[row.paymentStatus || '未缴纳']
                          }`}
                        >
                          {row.paymentStatus || '未缴纳'}
                        </span>
                      </td>
                      <td className={`${tdCls} text-center`}>
                        <button
                          type="button"
                          onClick={() => setDetail(row)}
                          className="text-sm text-sky-600 hover:text-sky-700 hover:underline cursor-pointer"
                        >
                          查看详情
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {assessments.length > 0 && (
          <div className="flex items-center justify-between text-sm text-steel-500">
            <span>
              共 {assessments.length} 条 · 第 {page}/{totalPages} 页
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

      {detail && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDetail(null)} />
          <div className="relative bg-white rounded-xl shadow-xl w-[95vw] max-w-[860px] max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-steel-200">
              <h2 className="text-lg font-semibold text-steel-900">考核详情</h2>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <i className="ri-close-line text-lg text-steel-500" />
              </button>
            </div>
            <div className="flex-1 overflow-auto px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                <div className="grid grid-cols-[130px_1fr] gap-3 items-start">
                  <span className="text-sm text-steel-600 text-right">合同名称</span>
                  <span className="text-sm text-steel-800">{detail.contractName}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">合同号</span>
                  <span className="text-sm text-steel-800 font-mono">{detail.contractNo}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核类型</span>
                  <span
                    className={`inline-flex w-fit px-2 py-0.5 rounded text-xs font-medium ${
                      breachTypeStyle[detail.assessmentType || detail.source || '管理']
                    }`}
                  >
                    {detail.assessmentType || detail.source}
                  </span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核人</span>
                  <span className="text-sm text-steel-800">{detail.assessor}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核部门</span>
                  <span className="text-sm text-steel-800">{detail.assessDept || '—'}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核时间</span>
                  <span className="text-sm text-steel-800">{detail.assessTime}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核金额（元）</span>
                  <span className="text-sm font-semibold text-red-600 font-mono">
                    {formatBreachYuan(detail.amountYuan)}
                  </span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核款缴纳截至时间</span>
                  <span className="text-sm text-steel-800">{detail.payDeadline || '—'}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">考核款缴纳状态</span>
                  <span
                    className={`inline-flex w-fit px-2 py-0.5 rounded text-xs font-medium ${
                      breachPaymentStatusStyle[detail.paymentStatus || '未缴纳']
                    }`}
                  >
                    {detail.paymentStatus || '未缴纳'}
                  </span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">发起人</span>
                  <span className="text-sm text-steel-800">{detail.initiator || '—'}</span>
                </div>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-600 text-right">关联单号</span>
                  <span className="text-sm text-steel-800 font-mono">{detail.relatedIssueNo || '—'}</span>
                </div>
                <div className="md:col-span-2 grid grid-cols-[130px_1fr] gap-3 items-start">
                  <span className="text-sm text-steel-600 text-right">考核原因</span>
                  <span className="text-sm text-steel-800 leading-relaxed">{detail.reason}</span>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <div className="grid grid-cols-[130px_1fr] gap-3 items-start">
                    <span className="text-sm text-steel-600 text-right pt-1">考核事项</span>
                    <AssessmentItemsTable
                      items={detail.assessmentItems || []}
                      emptyText="本考核单未关联考核事项"
                    />
                  </div>
                </div>
                <div className="md:col-span-2 grid grid-cols-[130px_1fr] gap-3 items-start">
                  <span className="text-sm text-steel-600 text-right">附件</span>
                  <span className="text-sm text-steel-800">
                    {(detail.attachments || []).length > 0
                      ? detail.attachments.join('、')
                      : '—'}
                  </span>
                </div>
                <div className="md:col-span-2 grid grid-cols-[130px_1fr] gap-3 items-start">
                  <span className="text-sm text-steel-600 text-right">详情说明</span>
                  <span className="text-sm text-steel-800 leading-relaxed whitespace-pre-wrap">
                    {detail.detail || '—'}
                  </span>
                </div>
              </div>
            </div>
            <div className="px-6 py-3 border-t border-steel-200 flex justify-end">
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {itemsPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setItemsPopup(null)} />
          <div className="relative bg-white rounded-xl shadow-xl w-[95vw] max-w-[720px] max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-steel-200">
              <div>
                <h2 className="text-lg font-semibold text-steel-900">考核事项</h2>
                <p className="text-xs text-steel-400 mt-0.5">
                  考核金额合计{' '}
                  <span className="font-mono text-red-600 font-medium">
                    {formatBreachYuan(itemsPopup.amountYuan)}
                  </span>{' '}
                  元
                </p>
              </div>
              <button
                type="button"
                onClick={() => setItemsPopup(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <i className="ri-close-line text-lg text-steel-500" />
              </button>
            </div>
            <div className="flex-1 overflow-auto px-6 py-4">
              <AssessmentItemsTable
                items={itemsPopup.assessmentItems || []}
                emptyText="本考核单未关联考核事项"
              />
            </div>
            <div className="px-6 py-3 border-t border-steel-200 flex justify-end">
              <button
                type="button"
                onClick={() => setItemsPopup(null)}
                className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {contract && (
        <BreachAddModal
          open={addOpen}
          contract={contract}
          onClose={() => setAddOpen(false)}
          onSaved={() => {
            setTick((t) => t + 1);
            setPage(1);
          }}
        />
      )}
    </Layout>
  );
}
