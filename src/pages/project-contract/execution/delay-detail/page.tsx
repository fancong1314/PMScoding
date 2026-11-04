import { useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getDelayAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import { delayStatusMap, getDelayApplication } from '@/mocks/delays';
import { buildAttachmentUploadMap, ExecutionHistorySection } from '../components/executionViewUtils';

export default function DelayDetailPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const id = urlParams.get('id') || '';
  const contractId = urlParams.get('contractId') || '';
  const app = getDelayApplication(id, contractId);
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const attachConfigs = useMemo(() => getDelayAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const uploads = useMemo(
    () => buildAttachmentUploadMap(app?.attachmentFiles, attachConfigs),
    [app?.attachmentFiles, attachConfigs],
  );
  const statusMeta = app ? delayStatusMap[app.status] : null;

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
          <div>
            <h1 className="text-base font-semibold text-steel-900">延期申请详情</h1>
            <p className="text-xs text-steel-500 mt-0.5">施工方发起延期申请，监理审批通过后更新合同修订完工时间</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(backPath)}
            className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1"
          >
            <i className="ri-arrow-left-line" />
            返回列表
          </button>
        </div>
        {!app ? (
          <p className="p-8 text-center text-sm text-steel-400">未找到该延期申请</p>
        ) : (
          <div className="p-5 space-y-5">
            <FormViewBlock title="基础信息">
              <FormViewItem label="申请单号" value={app.applyNumber} />
              <FormViewItem
                label="状态"
                value={
                  statusMeta ? (
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusMeta.color} ${statusMeta.bg}`}>
                      {statusMeta.label}
                    </span>
                  ) : (
                    '—'
                  )
                }
              />
              <FormViewItem label="合同名称" value={app.projectName} fullWidth />
              <FormViewItem label="合同编号" value={app.contractNumber} />
              <FormViewItem label="申请人" value={app.applicant} />
              <FormViewItem label="合同计划完工时间" value={app.originalEndDate} />
              <FormViewItem label="延期后计划完工" value={app.plannedEndDate} />
              <FormViewItem label="延期天数" value={`${app.delayDays} 天`} />
              <FormViewItem label="申请时间" value={app.applyTime} />
              <FormViewItem label="当前审核人" value={app.currentApprover || '—'} />
              <FormViewItem label="延期原因" value={app.reason} multiline fullWidth />
            </FormViewBlock>
            <AttachmentUploadSection
              majorType="施工"
              uploads={uploads}
              onChange={() => undefined}
              sectionRef={(el) => {
                attachRef.current = el;
              }}
              readonly
              configs={attachConfigs}
              sourceLabel="依据项目档案配置 · 合同执行管理 · 延期申请"
            />
            <ExecutionHistorySection history={app.history} />
          </div>
        )}
      </div>
    </Layout>
  );
}
