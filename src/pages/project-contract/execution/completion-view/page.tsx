import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import { completionStatusMap, getCompletionApplication } from '@/mocks/completions';
import { ExecutionHistorySection } from '../components/executionViewUtils';

export default function CompletionViewPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const id = urlParams.get('id') || '';
  const contractId = urlParams.get('contractId') || '';
  const app = getCompletionApplication(id, contractId);
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const statusMeta = app ? completionStatusMap[app.status] : null;

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
          <div>
            <h1 className="text-base font-semibold text-steel-900">验收申请详情</h1>
            <p className="text-xs text-steel-500 mt-0.5">竣工验收申请与监理审核记录（只读查看）</p>
          </div>
          <button type="button" onClick={() => navigate(backPath)} className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1">
            <i className="ri-arrow-left-line" />返回列表
          </button>
        </div>
        {!app ? (
          <p className="p-8 text-center text-sm text-steel-400">未找到该验收申请</p>
        ) : (
          <div className="p-5 space-y-5">
            <FormViewBlock title="基础信息">
              <FormViewItem label="工程名称" value={app.projectName} fullWidth />
              <FormViewItem label="合同号" value={app.contractNumber} />
              <FormViewItem
                label="质量评定"
                value={
                  <span
                    className={
                      app.qualityAssessment === '合格'
                        ? 'text-emerald-700'
                        : app.qualityAssessment === '不合格'
                          ? 'text-red-700'
                          : 'text-steel-500'
                    }
                  >
                    {app.qualityAssessment || '—'}
                  </span>
                }
              />
              <FormViewItem label="是否按图施工完毕" value={app.isBuiltPerDrawing || '—'} />
              <FormViewItem label="变更是否施工完毕" value={app.isChangeCompleted || '—'} />
              <FormViewItem
                label="审核状态"
                value={
                  statusMeta ? (
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusMeta.color} ${statusMeta.bg}`}>{statusMeta.label}</span>
                  ) : (
                    '—'
                  )
                }
              />
              <FormViewItem label="当前审核人" value={app.currentApprover || '—'} />
              <FormViewItem label="验收意见" value={app.acceptanceOpinion || '—'} multiline fullWidth />
            </FormViewBlock>
            <FormViewBlock title="旧料使用记录">
              {app.oldMaterialRecords.length === 0 ? (
                <p className="text-sm text-steel-400 text-center py-4 col-span-2">暂无旧料使用记录</p>
              ) : (
                <div className="col-span-2 overflow-x-auto border border-steel-200 rounded-lg">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-steel-200">
                        <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">名称</th>
                        <th className="px-3 py-2 text-left text-xs font-semibold text-steel-600">单位</th>
                        <th className="px-3 py-2 text-right text-xs font-semibold text-steel-600">数量</th>
                      </tr>
                    </thead>
                    <tbody>
                      {app.oldMaterialRecords.map((m) => (
                        <tr key={m.id} className="border-b border-slate-100">
                          <td className="px-3 py-2 text-steel-800">{m.name}</td>
                          <td className="px-3 py-2 text-steel-600">{m.unit}</td>
                          <td className="px-3 py-2 text-steel-600 text-right">{m.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </FormViewBlock>
            <ExecutionHistorySection title="申报流程记录" subtitle="竣工验收申报与审核轨迹" history={app.history} />
          </div>
        )}
      </div>
    </Layout>
  );
}
