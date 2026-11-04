import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormSection, FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import { getCompletionById } from '@/mocks/contractExecutionMocks';

const thCls = 'px-3 py-2 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
const tdCls = 'px-3 py-2 text-sm text-steel-700';

export default function CompletionDetailPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const applyId = urlParams.get('applyId') || '';
  const contractId = urlParams.get('contractId') || '';

  const apply = getCompletionById(applyId);
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
            <h1 className="text-base font-semibold text-steel-900">竣工申报详情</h1>
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            >
              <i className="ri-arrow-left-line" />
              返回
            </button>
          </div>

          <div className="p-5 space-y-5">
            <FormViewBlock title="基础信息">
              <FormViewItem label="工程名称" value={apply?.projectName} fullWidth />
              <FormViewItem label="合同号" value={apply?.contractNo} />
              <FormViewItem label="立项号" value={apply?.approvalNo} />
              <FormViewItem label="质量评定" value={apply?.qualityRating} />
              <FormViewItem label="是否按图施工完毕" value={apply?.builtPerDrawings} />
              <FormViewItem label="变更是否施工完毕" value={apply?.changesCompleted} />
              <FormViewItem label="竣工时间" value={apply?.completionDate} />
              <FormViewItem label="验收意见" value={apply?.acceptanceOpinion} multiline fullWidth />
            </FormViewBlock>

            <FormSection title="旧料使用记录" icon="ri-recycle-line" iconColor="text-blue-500">
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <th className={thCls}>名称</th>
                      <th className={thCls}>单位</th>
                      <th className={thCls}>数量</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(apply?.oldMaterialRecords || []).length > 0 ? (
                      (apply?.oldMaterialRecords || []).map((m, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td className={`${tdCls} whitespace-nowrap`}>{m.name}</td>
                          <td className={`${tdCls} whitespace-nowrap`}>{m.unit}</td>
                          <td className={`${tdCls} whitespace-nowrap`}>{m.quantity}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-3 py-8 text-center text-sm text-steel-400">暂无旧料使用记录</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </FormSection>

            <FormSection title="申报流程记录" icon="ri-git-commit-line" iconColor="text-amber-500">
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <th className={thCls}>阶段</th>
                      <th className={thCls}>操作</th>
                      <th className={thCls}>操作人</th>
                      <th className={thCls}>操作时间</th>
                      <th className={thCls}>审核意见</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(apply?.approvalRecords || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-8 text-center text-sm text-steel-400">暂无流程记录</td>
                      </tr>
                    ) : (
                      (apply?.approvalRecords || []).map((rec) => (
                        <tr key={rec.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td className={`${tdCls} whitespace-nowrap`}>{rec.stage}</td>
                          <td className={`${tdCls} whitespace-nowrap`}>{rec.action}</td>
                          <td className={`${tdCls} whitespace-nowrap`}>{rec.operator}</td>
                          <td className={`${tdCls} whitespace-nowrap`}>{rec.date} {rec.time}</td>
                          <td className={tdCls}>{rec.opinion || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </FormSection>
          </div>
        </div>
      </div>
    </Layout>
  );
}
