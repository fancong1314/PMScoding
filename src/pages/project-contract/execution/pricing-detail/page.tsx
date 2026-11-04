import { useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getPricingAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import { getPricingApplication, pricingStatusMap } from '@/mocks/pricings';
import { buildAttachmentUploadMap, ExecutionHistorySection } from '../components/executionViewUtils';

export default function PricingDetailPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const id = urlParams.get('id') || '';
  const contractId = urlParams.get('contractId') || '';
  const app = getPricingApplication(id, contractId);
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const attachConfigs = useMemo(() => getPricingAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const uploads = useMemo(
    () => buildAttachmentUploadMap(app?.attachmentFiles, attachConfigs),
    [app?.attachmentFiles, attachConfigs],
  );
  const statusMeta = app ? pricingStatusMap[app.status] : null;

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
          <div>
            <h1 className="text-base font-semibold text-steel-900">认价申请详情</h1>
            <p className="text-xs text-steel-500 mt-0.5">施工方发起认价申请，监理审批</p>
          </div>
          <button type="button" onClick={() => navigate(backPath)} className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1">
            <i className="ri-arrow-left-line" />返回列表
          </button>
        </div>
        {!app ? (
          <p className="p-8 text-center text-sm text-steel-400">未找到该认价申请</p>
        ) : (
          <div className="p-5 space-y-5">
            <FormViewBlock title="基础信息">
              <FormViewItem label="申请单号" value={app.applyNumber} />
              <FormViewItem
                label="状态"
                value={
                  statusMeta ? (
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusMeta.color} ${statusMeta.bg}`}>{statusMeta.label}</span>
                  ) : (
                    '—'
                  )
                }
              />
              <FormViewItem label="合同名称" value={app.contractName} fullWidth />
              <FormViewItem label="合同编号" value={app.contractNumber} />
              <FormViewItem label="项目名称" value={app.projectName} />
              <FormViewItem label="项目负责人" value={app.projectLeader} />
              <FormViewItem label="项目提报单位" value={app.reportUnit} />
              <FormViewItem label="实施主管部门" value={app.adminDept} />
              <FormViewItem label="合同签订金额" value={app.signedAmount.toLocaleString('zh-CN')} />
              <FormViewItem label="修正合同金额" value={app.amendedAmount.toLocaleString('zh-CN')} />
              <FormViewItem label="发起人" value={app.initiator} />
              <FormViewItem label="发起时间" value={app.initiateTime} />
              <FormViewItem label="当前审核人" value={app.currentApprover || '—'} />
            </FormViewBlock>
            <FormViewBlock title="认价内容">
              <FormViewItem label="认价内容简述" value={app.contentBrief} />
              <FormViewItem label="认价金额(元)" value={app.budgetAmount.toLocaleString('zh-CN')} />
              <FormViewItem label="预计超出原合同金额比例(%)" value={app.exceedRatio} />
              <FormViewItem label="关联变更" value={app.relatedChangeName || '—'} />
              <FormViewItem label="认价缘由" value={app.reason} multiline fullWidth />
              <FormViewItem label="备注" value={app.remark || '—'} multiline fullWidth />
            </FormViewBlock>
            <AttachmentUploadSection
              majorType="施工"
              uploads={uploads}
              onChange={() => undefined}
              sectionRef={(el) => { attachRef.current = el; }}
              readonly
              configs={attachConfigs}
              sourceLabel="依据项目档案配置 · 合同执行管理 · 认价申请"
            />
            <ExecutionHistorySection history={app.history} />
          </div>
        )}
      </div>
    </Layout>
  );
}
