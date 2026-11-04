import { useState } from 'react';
import { formatPartyDisplay, type Issue } from '@/mocks/qualitySafetyMocks';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';

interface DetailModalProps {
  open: boolean;
  issue: Issue | null;
  onClose: () => void;
}

export default function DetailModal({ open, issue, onClose }: DetailModalProps) {
  const [activeDetailTab, setActiveDetailTab] = useState<'info' | 'timeline'>('info');

  if (!open || !issue) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[720px] my-6 overflow-hidden">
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

        <div className="px-6 py-4 max-h-[75vh] overflow-y-auto">
          <div className="bg-slate-50 rounded-lg border border-steel-100 p-1 inline-flex mb-4">
            <button
              type="button"
              onClick={() => setActiveDetailTab('info')}
              className={`px-4 py-1.5 text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeDetailTab === 'info'
                  ? 'text-steel-800 font-medium bg-white border border-steel-200'
                  : 'text-steel-500 hover:text-steel-700'
              }`}
            >
              基本信息
            </button>
            <button
              type="button"
              onClick={() => setActiveDetailTab('timeline')}
              className={`px-4 py-1.5 text-sm rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeDetailTab === 'timeline'
                  ? 'text-steel-800 font-medium bg-white border border-steel-200'
                  : 'text-steel-500 hover:text-steel-700'
              }`}
            >
              整改时间轴
            </button>
          </div>

          {activeDetailTab === 'info' && (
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
                  label="考核原因"
                  value={issue.needAssessment ? issue.assessmentReason || '—' : '—'}
                  fullWidth
                  multiline
                />
              </FormViewBlock>

              {(issue.paymentMethod || issue.financeReceiptReceived != null) && (
                <FormViewBlock title="复查考核信息">
                  <FormViewItem label="考核款缴纳方式" value={issue.paymentMethod || '—'} />
                  <FormViewItem
                    label="财务回执是否收到"
                    value={
                      issue.financeReceiptReceived == null
                        ? '—'
                        : issue.financeReceiptReceived
                          ? '是'
                          : '否'
                    }
                  />
                </FormViewBlock>
              )}

              {issue.attachments.length > 0 && (
                <div className="rounded-lg border border-steel-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-steel-100 text-sm font-semibold text-steel-700 flex items-center gap-2">
                    <i className="ri-attachment-2 text-emerald-500" />
                    附件列表
                  </div>
                  <div className="p-4 space-y-2">
                    {issue.attachments.map((att) => (
                      <div key={att.id} className="flex items-center gap-2">
                        <div className="w-8 h-8 flex items-center justify-center rounded bg-steel-100">
                          <i
                            className={`${
                              att.type === 'image'
                                ? 'ri-image-line'
                                : att.type === 'pdf'
                                  ? 'ri-file-pdf-line'
                                  : 'ri-file-line'
                            } text-steel-500`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-steel-700 truncate">{att.name}</p>
                          <p className="text-xs text-steel-400">{att.size}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeDetailTab === 'timeline' && (
            <div className="space-y-0">
              {issue.rectifyRecords.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-lg border border-steel-100">
                  <p className="text-sm text-steel-400">暂无整改记录</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {issue.rectifyRecords.map((record, idx) => (
                    <div key={record.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            record.type === '发起'
                              ? 'bg-red-500'
                              : record.type === '整改'
                                ? 'bg-blue-500'
                                : 'bg-green-500'
                          }`}
                        />
                        {idx < issue.rectifyRecords.length - 1 && (
                          <div className="w-px flex-1 bg-steel-200 mt-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="bg-slate-50 rounded-lg p-3 border border-steel-100">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span
                              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                                record.type === '发起'
                                  ? 'bg-red-50 text-red-700'
                                  : record.type === '整改'
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'bg-green-50 text-green-700'
                              }`}
                            >
                              {record.type}
                            </span>
                            <span className="text-xs text-steel-500">{record.time}</span>
                            <span className="text-xs text-steel-600 font-medium">{record.operator}</span>
                          </div>
                          <p className="text-sm text-steel-700 leading-relaxed">{record.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
  );
}
