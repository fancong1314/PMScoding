import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormSection, FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import {
  assessmentTypeStyle,
  formatAssessmentAmount,
} from '@/mocks/assessmentItemMocks';
import {
  VP_ACCEPT_ATTACHMENT_CONFIGS,
  VP_DECLARE_ATTACHMENT_CONFIGS,
  getVPById,
  getVPStatusLabel,
  vpStatusMap,
} from '@/mocks/visualProgressMocks';
import PlanItemsTable from '../components/PlanItemsTable';

type DetailTab = 'declare' | 'accept' | 'records';

const DETAIL_TABS: { key: DetailTab; label: string; icon: string }[] = [
  { key: 'declare', label: '申报详情', icon: 'ri-file-list-3-line' },
  { key: 'accept', label: '验收详情', icon: 'ri-checkbox-circle-line' },
  { key: 'records', label: '操作日志', icon: 'ri-history-line' },
];

function parseSizeToBytes(size: string): number {
  const m = size.match(/([\d.]+)\s*(KB|MB|B)/i);
  if (!m) return 0;
  const n = Number(m[1]);
  const u = m[2].toUpperCase();
  if (u === 'MB') return Math.round(n * 1024 * 1024);
  if (u === 'KB') return Math.round(n * 1024);
  return Math.round(n);
}

export default function VisualProgressDetailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';
  const [detailTab, setDetailTab] = useState<DetailTab>('declare');
  const declareRef = useRef<HTMLDivElement | null>(null);
  const acceptRef = useRef<HTMLDivElement | null>(null);

  const app = useMemo(() => (id ? getVPById(id) : undefined), [id]);

  const listPath = `/project-execute/visual-progress/list?contractId=${encodeURIComponent(
    contractId || app?.contractId || '',
  )}&contractNo=${encodeURIComponent(contractNo || app?.contractNo || '')}&contractName=${encodeURIComponent(
    contractName || app?.contractName || '',
  )}`;

  const declareUploads: AttachmentUploadMap = useMemo(() => {
    if (!app) return {};
    const files = (app.attachmentFiles || []).map((a) => ({
      id: a.id,
      name: a.name,
      size: parseSizeToBytes(a.size),
    }));
    return {
      [VP_DECLARE_ATTACHMENT_CONFIGS[0].id]: files.slice(0, 1),
      [VP_DECLARE_ATTACHMENT_CONFIGS[1].id]: files.slice(1),
    };
  }, [app]);

  const acceptUploads: AttachmentUploadMap = useMemo(() => {
    const files = (app?.acceptanceResult?.attachmentFiles || []).map((a) => ({
      id: a.id,
      name: a.name,
      size: parseSizeToBytes(a.size),
    }));
    return {
      [VP_ACCEPT_ATTACHMENT_CONFIGS[0].id]: files.slice(0, 1),
      [VP_ACCEPT_ATTACHMENT_CONFIGS[1].id]: files.slice(1),
    };
  }, [app]);

  if (!app) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">未找到记录</p>
          <button
            type="button"
            onClick={() => navigate(contractId ? listPath : '/project-execute/visual-progress')}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            返回列表
          </button>
        </div>
      </Layout>
    );
  }

  const st = vpStatusMap[app.status];
  const acceptance = app.acceptanceResult;
  const hasAcceptance = !!acceptance;
  const records = [...(app.opLogs || [])].sort((a, b) => b.time.localeCompare(a.time));

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(listPath)}
              className="h-8 px-3 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-1" />
              返回
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-steel-900 truncate">
                形象进度详情 · {app.applyNumber}
              </h1>
              <p className="text-xs text-steel-400 mt-0.5">施工方形象进度提报查看与验收结果</p>
            </div>
          </div>
          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${st.color}`}>
            {getVPStatusLabel(app.status)}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="flex flex-wrap border-b border-steel-200">
            {DETAIL_TABS.map((tab) => {
              const active = detailTab === tab.key;
              const badge =
                tab.key === 'accept'
                  ? hasAcceptance
                    ? app.status === 'rejected'
                      ? '不通过'
                      : '已验收'
                    : app.status === 'submitted'
                      ? '待验收'
                      : null
                  : tab.key === 'records'
                    ? records.length || null
                    : null;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setDetailTab(tab.key)}
                  className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'border-primary-500 text-primary-600 bg-sky-50/60'
                      : 'border-transparent text-steel-500 hover:text-primary-600 hover:bg-slate-50'
                  }`}
                >
                  <i className={tab.icon} />
                  {tab.label}
                  {badge != null && (
                    <span className="ml-0.5 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-steel-500">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {detailTab === 'declare' && (
          <div className="space-y-4">
            <FormViewBlock title="合同与项目信息">
              <FormViewItem label="合同名称" value={app.contractName} fullWidth />
              <FormViewItem label="合同编号" value={app.contractNo} />
              <FormViewItem label="项目名称" value={app.projectName} fullWidth />
              <FormViewItem label="立项号" value={app.projectCode} />
            </FormViewBlock>

            <FormViewBlock title="申报信息">
              <FormViewItem label="单号" value={app.applyNumber} />
              <FormViewItem label="标题" value={app.title} fullWidth />
              <FormViewItem label="所属周期" value={app.periodLabel} />
              <FormViewItem
                label="起止日期"
                value={`${app.periodStart} ~ ${app.periodEnd}`}
              />
              <FormViewItem label="填报人" value={app.applicant} />
              <FormViewItem label="填报时间" value={app.applyTime} />
              <FormViewItem label="内容摘要" value={app.summary} fullWidth multiline />
            </FormViewBlock>

            <FormSection title="申报明细" icon="ri-list-check-2" subtitle="施工方自行拆解">
              <PlanItemsTable items={app.planItems} mode="view" />
            </FormSection>

            <AttachmentUploadSection
              majorType=""
              uploads={declareUploads}
              onChange={() => undefined}
              sectionRef={(el) => {
                declareRef.current = el;
              }}
              readonly
              configs={VP_DECLARE_ATTACHMENT_CONFIGS as AttachmentConfig[]}
              sourceLabel="形象进度管理 · 形象进度申报"
            />
          </div>
        )}

        {detailTab === 'accept' && (
          <div className="space-y-4">
            {!hasAcceptance ? (
              <div className="bg-white rounded-lg border border-dashed border-steel-200 px-6 py-14 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                  <i className="ri-clipboard-line text-xl" />
                </div>
                <p className="text-sm font-medium text-steel-800 mb-1">暂无验收详情</p>
                <p className="text-xs text-steel-400 max-w-md mx-auto leading-relaxed">
                  {app.status === 'draft'
                    ? '申报尚未提交，现场确认完成后可在此查看验收信息。'
                    : app.status === 'submitted'
                      ? '申报已提交，待甲方现场验收。确认完成后，验收信息将展示于此。'
                      : '本单尚未填写验收结果。'}
                </p>
              </div>
            ) : (
              <>
                <FormViewBlock title="验收结果信息">
                  <FormViewItem
                    label="验收人"
                    value={
                      acceptance.acceptors?.length ? acceptance.acceptors.join('、') : '—'
                    }
                  />
                  <FormViewItem label="验收时间" value={acceptance.acceptTime || '—'} />
                  <FormViewItem
                    label="验收说明"
                    value={acceptance.acceptContent || app.confirmSummary || '—'}
                    fullWidth
                    multiline
                  />
                </FormViewBlock>

                <FormViewBlock title="考核信息">
                  <FormViewItem
                    label="是否考核"
                    value={acceptance.needAssessment ? '是' : '否'}
                  />
                  {acceptance.needAssessment ? (
                    <>
                      <FormViewItem
                        label="考核金额"
                        value={`${formatAssessmentAmount(acceptance.assessmentAmount)} 元`}
                      />
                      <FormViewItem
                        label="考核款缴纳截止时间"
                        value={acceptance.assessmentPayDeadline || '—'}
                      />
                      <FormViewItem
                        label="考核原因"
                        value={acceptance.assessmentReason || '—'}
                        fullWidth
                        multiline
                      />
                      <div className="md:col-span-2 space-y-2">
                        <div className="grid grid-cols-[130px_1fr] gap-3 items-start">
                          <span className="text-sm text-steel-600 text-right pt-1">考核事项</span>
                          <div className="overflow-x-auto border border-steel-200 rounded-lg">
                            <table className="w-full text-sm min-w-[560px]">
                              <thead className="bg-slate-50">
                                <tr className="border-b border-steel-200">
                                  <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">
                                    编号
                                  </th>
                                  <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">
                                    考核事项
                                  </th>
                                  <th className="px-2 py-1.5 text-left text-xs font-semibold text-steel-600">
                                    考核类型
                                  </th>
                                  <th className="px-2 py-1.5 text-right text-xs font-semibold text-steel-600">
                                    金额（元）
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {(acceptance.assessmentItems || []).map((row) => (
                                  <tr key={row.id} className="border-b border-slate-100">
                                    <td className="px-2 py-1.5 font-mono whitespace-nowrap">
                                      {row.code}
                                    </td>
                                    <td className="px-2 py-1.5 font-medium">{row.shortName}</td>
                                    <td className="px-2 py-1.5">
                                      <span
                                        className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                                          assessmentTypeStyle[
                                            row.assessmentType as keyof typeof assessmentTypeStyle
                                          ] ||
                                          'bg-slate-50 text-slate-600 border border-slate-200'
                                        }`}
                                      >
                                        {row.assessmentType}
                                      </span>
                                    </td>
                                    <td className="px-2 py-1.5 text-right font-mono whitespace-nowrap">
                                      {formatAssessmentAmount(row.amountYuan)}
                                    </td>
                                  </tr>
                                ))}
                                {(acceptance.assessmentItems || []).length === 0 && (
                                  <tr>
                                    <td
                                      colSpan={4}
                                      className="px-2 py-6 text-center text-sm text-steel-400"
                                    >
                                      暂无考核事项
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}
                </FormViewBlock>

                <AttachmentUploadSection
                  majorType=""
                  uploads={acceptUploads}
                  onChange={() => undefined}
                  sectionRef={(el) => {
                    acceptRef.current = el;
                  }}
                  readonly
                  configs={VP_ACCEPT_ATTACHMENT_CONFIGS as AttachmentConfig[]}
                  sourceLabel="形象进度管理 · 形象进度验收结果"
                />
              </>
            )}
          </div>
        )}

        {detailTab === 'records' && (
          <div>
            {records.length === 0 ? (
              <div className="bg-white rounded-lg border border-dashed border-steel-200 px-6 py-14 text-center text-sm text-steel-400">
                暂无操作记录
              </div>
            ) : (
              <FormSection
                title="操作与审批记录"
                icon="ri-history-line"
                subtitle={`共 ${records.length} 条，按时间倒序`}
              >
                <ol className="relative ms-3 border-s border-steel-200 space-y-0">
                  {records.map((log, idx) => (
                    <li key={log.id} className="relative ps-6 pb-6 last:pb-0">
                      <span
                        className={`absolute -start-[5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                          idx === 0
                            ? log.operatorRole === '甲方'
                              ? 'bg-violet-500'
                              : 'bg-sky-500'
                            : 'bg-slate-300'
                        }`}
                      />
                      <div className="rounded-lg border border-steel-200 bg-slate-50/60 px-4 py-3">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-1.5">
                          <span className="font-medium text-primary-600">{log.action}</span>
                          <span className="text-steel-400">·</span>
                          <span className="text-steel-800 font-medium">{log.operator}</span>
                          <span className="text-steel-400">（{log.operatorRole}）</span>
                          <span className="text-steel-400 ms-auto whitespace-nowrap">{log.time}</span>
                        </div>
                        {log.remark && (
                          <p className="text-xs text-steel-600 whitespace-pre-wrap leading-relaxed">
                            {log.remark}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </FormSection>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
