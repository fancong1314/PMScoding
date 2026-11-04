import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getHandoverAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import {
  getHandoverApplication,
  handoverStatusMap,
  reviewHandoverApplication,
} from '@/mocks/handovers';
import { getLatestApprovedRevisedEndDate, hasDelayApplication } from '@/mocks/delays';
import { buildAttachmentUploadMap, ExecutionHistorySection } from '../components/executionViewUtils';
import HandoverReviewModal, {
  type HandoverReviewResult,
} from '../components/HandoverReviewModal';

export default function HandoverViewPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const id = urlParams.get('id') || '';
  const contractId = urlParams.get('contractId') || '';
  const [tick, setTick] = useState(0);
  const [showReview, setShowReview] = useState(false);
  const [toast, setToast] = useState('');

  const app = useMemo(
    () => getHandoverApplication(id, contractId),
    [id, contractId, tick],
  );
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const attachConfigs = useMemo(() => getHandoverAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const uploads = useMemo(
    () => buildAttachmentUploadMap(app?.attachmentFiles, attachConfigs),
    [app?.attachmentFiles, attachConfigs],
  );
  const statusMeta = app ? handoverStatusMap[app.status] : null;
  const isDelayed = app ? hasDelayApplication(app.contractId) || app.isDelayed : false;
  const revisedEndDate =
    app?.revisedEndDate || getLatestApprovedRevisedEndDate(contractId || app?.contractId || '') || '—';

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleReviewConfirm = (payload: { result: HandoverReviewResult; remark: string }) => {
    if (!app) return;
    const updated = reviewHandoverApplication(app.id, contractId, payload.result, payload.remark);
    setShowReview(false);
    if (!updated) {
      showToast('仅「审批中」的完工申请可审核');
      return;
    }
    setTick((v) => v + 1);
    showToast(payload.result === 'pass' ? '审核通过' : '已驳回该完工申请');
  };

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100 gap-3 flex-wrap">
          <div>
            <h1 className="text-base font-semibold text-steel-900">完工确认单详情</h1>
            <p className="text-xs text-steel-500 mt-0.5">线下完工确认 → 施工单位上传 → 实施主管部门审批</p>
          </div>
          <div className="flex items-center gap-2">
            {app?.status === 'approving' && (
              <button
                type="button"
                onClick={() => setShowReview(true)}
                className="px-3 py-1.5 text-sm text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer inline-flex items-center gap-1"
              >
                <i className="ri-audit-line" />
                审核
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1"
            >
              <i className="ri-arrow-left-line" />
              返回列表
            </button>
          </div>
        </div>
        {!app ? (
          <p className="p-8 text-center text-sm text-steel-400">未找到该完工确认单</p>
        ) : (
          <div className="p-5 space-y-5">
            <FormViewBlock title="基础信息">
              <FormViewItem label="申请单号" value={app.applyNumber} />
              <FormViewItem
                label="状态"
                value={
                  statusMeta ? (
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${statusMeta.color} ${statusMeta.bg}`}
                    >
                      {statusMeta.label}
                    </span>
                  ) : (
                    '—'
                  )
                }
              />
              <FormViewItem label="合同名称" value={app.projectContractName} fullWidth />
              <FormViewItem label="合同编号" value={app.contractNumber} />
              <FormViewItem label="供应商全称" value={app.contractorFullName} />
              <FormViewItem label="合同实际开工时间" value={app.constructionStartDate} />
              <FormViewItem label="合同实际完工时间" value={app.completionDate} />
              <FormViewItem label="合同计划开工时间" value={app.contractPeriodStartDate} />
              <FormViewItem label="合同计划完工时间" value={app.contractAgreedCompletionDate} />
              <FormViewItem label="合同修订完工时间" value={revisedEndDate} />
              <FormViewItem label="是否延期" value={isDelayed ? '是' : '否'} />
              {isDelayed && app.delayApplyNumber ? (
                <FormViewItem label="关联延期单号" value={app.delayApplyNumber} />
              ) : null}
              <FormViewItem label="申请人" value={app.applicant} />
              <FormViewItem label="申请时间" value={app.applyTime} />
              <FormViewItem label="当前审核人" value={app.currentApprover || '—'} />
              <FormViewItem label="工期条款摘要" value={app.contractPeriodSummary} multiline fullWidth />
              <FormViewItem label="工程内容/范围" value={app.contractScopeSummary} multiline fullWidth />
              <FormViewItem label="完工情况说明" value={app.completionDescription} multiline fullWidth />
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
              sourceLabel="依据项目档案配置 · 合同执行管理 · 完工确认"
            />
            <ExecutionHistorySection history={app.history} />
          </div>
        )}
      </div>

      {showReview && app && (
        <HandoverReviewModal
          app={app}
          onClose={() => setShowReview(false)}
          onConfirm={handleReviewConfirm}
        />
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
