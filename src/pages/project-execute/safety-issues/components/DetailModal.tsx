import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ISSUE_CREATE_ATTACHMENT_CONFIGS,
  ISSUE_RECTIFY_ATTACHMENT_CONFIGS,
  formatPartyDisplay,
  type Attachment,
  type Issue,
} from '@/mocks/qualitySafetyMocks';
import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import ApprovalDetailModal from './ApprovalDetailModal';

interface DetailModalProps {
  open: boolean;
  issue: Issue | null;
  onClose: () => void;
}

type DetailTab = 'info' | 'rectify' | 'logs';

function parseSizeToBytes(size: string): number {
  const m = size.match(/([\d.]+)\s*(KB|MB|B)/i);
  if (!m) return 0;
  const n = Number(m[1]);
  const u = m[2].toUpperCase();
  if (u === 'MB') return Math.round(n * 1024 * 1024);
  if (u === 'KB') return Math.round(n * 1024);
  return Math.round(n);
}

function toUploadMap(configId: string, attachments: Attachment[]): AttachmentUploadMap {
  return {
    [configId]: attachments.map((a) => ({
      id: a.id,
      name: a.name,
      size: parseSizeToBytes(a.size),
    })),
  };
}

export default function DetailModal({ open, issue, onClose }: DetailModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('info');
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [approvalNo, setApprovalNo] = useState('');
  const createAttachRef = useRef<HTMLDivElement | null>(null);
  const rectifyAttachRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab('info');
      setApprovalOpen(false);
      setApprovalNo('');
    }
  }, [open, issue?.id]);

  const createUploads = useMemo(() => {
    if (!issue) return {};
    const photos = issue.attachments.filter((a) => a.type === 'image');
    const list = photos.length > 0 ? photos : issue.attachments.slice(0, 1);
    return toUploadMap(ISSUE_CREATE_ATTACHMENT_CONFIGS[0].id, list);
  }, [issue]);

  const rectifyUploads = useMemo(() => {
    if (!issue?.rectifyDetail) return {};
    return toUploadMap(
      ISSUE_RECTIFY_ATTACHMENT_CONFIGS[0].id,
      issue.rectifyDetail.attachments || [],
    );
  }, [issue]);

  if (!open || !issue) return null;

  const tabs: { key: DetailTab; label: string }[] = [
    { key: 'info', label: '问题详情' },
    { key: 'rectify', label: '整改详情' },
    { key: 'logs', label: '操作日志' },
  ];

  const handleViewApproval = (no: string) => {
    setApprovalNo(no);
    setApprovalOpen(true);
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[900px] my-6 overflow-hidden">
          <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-steel-800">问题详情 - {issue.issueNo}</h3>
              <p className="text-xs text-steel-400 mt-0.5">
                {issue.issueType} | {issue.issueLevel} | {issue.status}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-6 h-6 flex items-center justify-center text-steel-400 hover:text-steel-600 cursor-pointer"
            >
              <i className="ri-close-line" />
            </button>
          </div>

          <div className="px-6 pt-4">
            <div className="bg-slate-50 rounded-lg border border-steel-100 p-1 inline-flex">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-1.5 text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === tab.key
                      ? 'text-steel-800 font-medium bg-white border border-steel-200'
                      : 'text-steel-500 hover:text-steel-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
            {activeTab === 'info' && (
              <div className="space-y-5">
                <FormViewBlock title="问题信息">
                  <FormViewItem label="问题编号" value={issue.issueNo} />
                  <FormViewItem label="问题类型" value={issue.issueType} />
                  <FormViewItem label="发起人" value={`${issue.initiator}（${issue.initiatorUnit}）`} />
                  <FormViewItem label="发起时间" value={issue.createTime} />
                  <FormViewItem
                    label="合同供应商"
                    value={formatPartyDisplay(issue.constructionUnit, issue.constructionUnitNo)}
                  />
                  <FormViewItem
                    label="监理单位"
                    value={formatPartyDisplay(issue.supervisorUnit, issue.supervisorUnitNo)}
                  />
                  <FormViewItem label="检查人" value={issue.checker || issue.initiator} />
                  <FormViewItem label="检查时间" value={issue.checkTime?.replace('T', ' ') || '—'} />
                  <FormViewItem label="问题等级" value={issue.issueLevel} />
                  <FormViewItem label="整改期限" value={issue.deadline} />
                  <FormViewItem label="问题发现时间" value={issue.discoverDate} />
                  <FormViewItem label="状态" value={issue.status} />
                  <FormViewItem label="问题内容" value={issue.description} fullWidth multiline />
                  <FormViewItem
                    label="建议整改措施"
                    value={issue.suggestedMeasures || '—'}
                    fullWidth
                    multiline
                  />
                </FormViewBlock>

                <FormViewBlock title="考核信息">
                  <FormViewItem label="是否考核" value={issue.needAssessment ? '是' : '否'} />
                  <FormViewItem
                    label="考核金额"
                    value={issue.needAssessment ? `${issue.assessmentAmount.toLocaleString()} 元` : '—'}
                  />
                  <FormViewItem
                    label="考核款缴纳截至时间"
                    value={issue.needAssessment ? issue.assessmentPayDeadline || '—' : '—'}
                  />
                  <FormViewItem
                    label="考核款缴纳状态"
                    value={issue.needAssessment ? issue.assessmentPaymentStatus || '未缴纳' : '—'}
                  />
                  <FormViewItem
                    label="考核事项"
                    fullWidth
                    value={
                      issue.needAssessment && (issue.assessmentItems || []).length > 0
                        ? (issue.assessmentItems || [])
                            .map(
                              (it) =>
                                `${it.shortName}（${it.code}，${Number(it.amountYuan).toLocaleString()}元）`,
                            )
                            .join('；')
                        : '—'
                    }
                  />
                  <FormViewItem
                    label="考核原因"
                    value={issue.needAssessment ? issue.assessmentReason || '—' : '—'}
                    fullWidth
                    multiline
                  />
                </FormViewBlock>

                <AttachmentUploadSection
                  majorType=""
                  uploads={createUploads}
                  onChange={() => undefined}
                  sectionRef={(el) => {
                    createAttachRef.current = el;
                  }}
                  readonly
                  configs={ISSUE_CREATE_ATTACHMENT_CONFIGS as AttachmentConfig[]}
                  sourceLabel="问题发起 · 附件"
                />
              </div>
            )}

            {activeTab === 'rectify' && (
              <div className="space-y-5">
                {!issue.rectifyDetail ? (
                  <div className="text-center py-10 bg-slate-50 rounded-lg border border-steel-100">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                      <i className="ri-tools-line text-xl text-steel-300" />
                    </div>
                    <p className="text-sm text-steel-400">施工方尚未提交整改信息</p>
                  </div>
                ) : (
                  <>
                    <FormViewBlock title="整改信息">
                      <FormViewItem label="整改单位" value={issue.rectifyDetail.operator || '—'} />
                      <FormViewItem label="整改日期" value={issue.rectifyDetail.rectifyDate || '—'} />
                      <FormViewItem
                        label="整改措施"
                        value={issue.rectifyDetail.measures || '—'}
                        fullWidth
                        multiline
                      />
                    </FormViewBlock>

                    <AttachmentUploadSection
                      majorType=""
                      uploads={rectifyUploads}
                      onChange={() => undefined}
                      sectionRef={(el) => {
                        rectifyAttachRef.current = el;
                      }}
                      readonly
                      configs={ISSUE_RECTIFY_ATTACHMENT_CONFIGS as AttachmentConfig[]}
                      sourceLabel="施工方整改 · 完成附件"
                    />
                  </>
                )}

                <div className="rounded-lg border border-steel-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-steel-100 text-sm font-semibold text-steel-700 flex items-center gap-2">
                    <i className="ri-checkbox-circle-line text-emerald-500" />
                    复查记录
                  </div>
                  <div className="p-4">
                    {(issue.reviewRecords || []).length === 0 ? (
                      <div className="py-8 text-center text-sm text-steel-400">暂无复查记录</div>
                    ) : (
                      <div className="space-y-3">
                        {(issue.reviewRecords || []).map((record) => (
                          <div
                            key={record.id}
                            className="rounded-lg border border-steel-100 bg-slate-50/80 p-4 space-y-3"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                  record.result === '通过'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                                }`}
                              >
                                {record.result}
                              </span>
                              <span className="text-xs text-steel-600 font-medium">{record.reviewer}</span>
                              <span className="text-xs text-steel-400">{record.reviewTime}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                              <div className="md:col-span-2 grid grid-cols-[130px_1fr] gap-3 items-start">
                                <span className="text-sm text-steel-600 text-right">复查说明</span>
                                <span className="text-sm text-steel-800 leading-relaxed whitespace-pre-wrap">
                                  {record.reason || '—'}
                                </span>
                              </div>
                              <div className="md:col-span-2 grid grid-cols-[130px_1fr] gap-3 items-start">
                                <span className="text-sm text-steel-600 text-right">备注</span>
                                <span className="text-sm text-steel-800 leading-relaxed whitespace-pre-wrap">
                                  {record.remark || '—'}
                                </span>
                              </div>
                              <div className="md:col-span-2 grid grid-cols-[130px_1fr] gap-3 items-start">
                                <span className="text-sm text-steel-600 text-right">附件</span>
                                <div className="space-y-1.5">
                                  {(record.attachments || []).length === 0 ? (
                                    <span className="text-sm text-steel-400">—</span>
                                  ) : (
                                    (record.attachments || []).map((att) => (
                                      <div key={att.id} className="flex items-center gap-2">
                                        <div className="w-7 h-7 flex items-center justify-center rounded bg-white border border-steel-100">
                                          <i
                                            className={`${
                                              att.type === 'image'
                                                ? 'ri-image-line'
                                                : att.type === 'pdf'
                                                  ? 'ri-file-pdf-line'
                                                  : 'ri-file-line'
                                            } text-steel-500 text-sm`}
                                          />
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-sm text-steel-700 truncate">{att.name}</p>
                                          <p className="text-xs text-steel-400">{att.size}</p>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'logs' && (
              <div className="border border-steel-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-b border-steel-200">
                      <th className="px-3 py-2.5 text-xs font-medium text-steel-500 text-left whitespace-nowrap">
                        操作时间
                      </th>
                      <th className="px-3 py-2.5 text-xs font-medium text-steel-500 text-left whitespace-nowrap">
                        操作人
                      </th>
                      <th className="px-3 py-2.5 text-xs font-medium text-steel-500 text-left whitespace-nowrap">
                        操作
                      </th>
                      <th className="px-3 py-2.5 text-xs font-medium text-steel-500 text-left">备注</th>
                      <th className="px-3 py-2.5 text-xs font-medium text-steel-500 text-left whitespace-nowrap">
                        审批流程
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(issue.operationLogs || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-12 text-center text-sm text-steel-400">
                          暂无操作日志
                        </td>
                      </tr>
                    ) : (
                      (issue.operationLogs || []).map((log) => (
                        <tr key={log.id} className="border-b border-steel-100 hover:bg-slate-50/60">
                          <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                            {log.operateTime}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-steel-700 whitespace-nowrap">
                            {log.operator}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-steel-700 whitespace-nowrap">
                            {log.operation}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-steel-500">{log.remark || '—'}</td>
                          <td className="px-3 py-2.5 text-sm">
                            {log.approvalNo ? (
                              <button
                                type="button"
                                onClick={() => handleViewApproval(log.approvalNo!)}
                                className="text-primary-600 hover:underline cursor-pointer font-mono text-xs inline-flex items-center gap-1"
                                title="查看审批流程记录"
                              >
                                <i className="ri-flow-chart" />
                                {log.approvalNo}
                              </button>
                            ) : (
                              <span className="text-steel-300">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-steel-200 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              关闭
            </button>
          </div>
        </div>
      </div>

      <ApprovalDetailModal
        open={approvalOpen}
        issue={
          approvalOpen
            ? {
                ...issue,
                issueNo: approvalNo ? `${issue.issueNo}（${approvalNo}）` : issue.issueNo,
              }
            : null
        }
        onClose={() => {
          setApprovalOpen(false);
          setApprovalNo('');
        }}
      />
    </>
  );
}
