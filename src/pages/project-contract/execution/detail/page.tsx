import { useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormSection, FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getCommencementAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import { getApplyById, getContractById } from '@/mocks/contractExecutionMocks';

function statusBadgeClass(status?: string) {
  if (status === '已通过' || status === '已签发' || status === '已打印') {
    return 'bg-cyan-50 text-cyan-700 border-cyan-200';
  }
  if (status === '已退回') return 'bg-red-50 text-red-700 border-red-200';
  if (status === '待审批') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-50 text-slate-600 border-slate-200';
}

function approvalNodeStyle(status: string) {
  if (status === '已退回') {
    return {
      dot: 'bg-red-500',
      line: 'bg-red-200',
      badge: 'bg-red-50 text-red-700 border-red-100',
    };
  }
  if (status === '待审批') {
    return {
      dot: 'bg-amber-400',
      line: 'bg-slate-200',
      badge: 'bg-amber-50 text-amber-700 border-amber-100',
    };
  }
  return {
    dot: 'bg-emerald-500',
    line: 'bg-emerald-200',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  };
}

export default function ContractExecutionDetailPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const applyId = urlParams.get('applyId') || '';
  const contractId = urlParams.get('contractId') || '';

  const apply = getApplyById(applyId);
  const contract = getContractById(contractId);
  const attachConfigs = useMemo(() => getCommencementAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);

  const uploads = useMemo<AttachmentUploadMap>(() => {
    const map: AttachmentUploadMap = {};
    const names = apply?.reportAttachments || [];
    attachConfigs.forEach((cfg, idx) => {
      const name = names[idx];
      map[cfg.id] = name ? [{ id: `${cfg.id}-1`, name, size: 256000 + idx * 12000 }] : [];
    });
    return map;
  }, [apply?.reportAttachments, attachConfigs]);

  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const contractNameDisplay = apply
    ? `${apply.contractName}${apply.contractNameCode ? `（${apply.contractNameCode}）` : ''}`
    : '—';
  const projectNameDisplay = apply
    ? `${apply.projectName}${apply.projectNameCode ? `（${apply.projectNameCode}）` : ''}`
    : '—';

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-steel-700';

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
            <h1 className="text-base font-semibold text-steel-900">
              开工令详情{apply?.applyNo ? ` - ${apply.applyNo}` : ''}
            </h1>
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
              <FormViewItem label="合同名称" value={contractNameDisplay} fullWidth />
              <FormViewItem label="项目名称" value={projectNameDisplay} fullWidth />
              <FormViewItem label="项目负责人" value={apply?.projectManager || '—'} />
              <FormViewItem label="供应商" value={apply?.supplierName || contract?.contractorName || '—'} />
              <FormViewItem
                label="建设单位"
                value={apply?.constructionUnit || contract?.constructionUnit || '—'}
              />
              <FormViewItem label="申请单号" value={apply?.applyNo || '—'} />
              <FormViewItem label="发起人" value={apply?.initiator || '—'} />
              <FormViewItem label="发起时间" value={apply?.initiateTime || apply?.applyTime || '—'} />
              <FormViewItem label="作业地点" value={apply?.workLocation || '—'} />
              <FormViewItem label="合同计划开工时间" value={apply?.planStartDate || '—'} />
              <FormViewItem label="合同计划完工时间" value={apply?.planEndDate || '—'} />
              <FormViewItem label="实际开工时间" value={apply?.actualStartDate || '—'} />
              <FormViewItem
                label="状态"
                value={
                  apply?.status ? (
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${statusBadgeClass(apply.status)}`}
                    >
                      {apply.status}
                    </span>
                  ) : (
                    '—'
                  )
                }
              />
            </FormViewBlock>

            <FormSection title="人员核查" icon="ri-team-line" subtitle="开工相关人员及资质附件">
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <th className={`${thCls} w-14`}>序号</th>
                      <th className={thCls}>姓名</th>
                      <th className={thCls}>手机号</th>
                      <th className={thCls}>身份证</th>
                      <th className={thCls}>人员类型</th>
                      <th className={thCls}>资质附件</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(apply?.personnel || []).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-8 text-center text-sm text-steel-400">
                          暂无人员信息
                        </td>
                      </tr>
                    ) : (
                      (apply?.personnel || []).map((p, idx) => (
                        <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td className={tdCls}>{idx + 1}</td>
                          <td className={`${tdCls} font-medium text-steel-800`}>{p.name}</td>
                          <td className={`${tdCls} whitespace-nowrap`}>{p.mobile}</td>
                          <td className={`${tdCls} whitespace-nowrap font-mono text-xs`}>{p.idCard}</td>
                          <td className={tdCls}>
                            <span className="px-2 py-0.5 rounded-md text-xs bg-slate-100 text-steel-700">
                              {p.personType || '—'}
                            </span>
                          </td>
                          <td className={tdCls}>
                            {p.qualificationFiles.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {p.qualificationFiles.map((f) => (
                                  <button
                                    key={f}
                                    type="button"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-sky-700 bg-sky-50 border border-sky-100 rounded hover:bg-sky-100 cursor-pointer"
                                    title={f}
                                  >
                                    <i className="ri-file-pdf-line" />
                                    {f}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-steel-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </FormSection>

            <FormSection title="开工准备进度" icon="ri-checkbox-multiple-line" subtitle="开工条件核查">
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <th className={`${thCls} w-14`}>序号</th>
                      <th className={thCls}>内容</th>
                      <th className={`${thCls} w-28`}>是否完成</th>
                      <th className={thCls}>备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(apply?.checkItems || []).map((item, idx) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td className={tdCls}>{idx + 1}</td>
                        <td className={`${tdCls} text-steel-800`}>{item.content}</td>
                        <td className={`${tdCls} whitespace-nowrap`}>
                          {item.checked ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700">
                              是
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-steel-500">
                              否
                            </span>
                          )}
                        </td>
                        <td className={tdCls}>
                          {item.attachments.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {item.attachments.map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-sky-700 bg-sky-50 border border-sky-100 rounded hover:bg-sky-100 cursor-pointer"
                                >
                                  <i className="ri-attachment-2" />
                                  {f}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-steel-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </FormSection>

            <FormSection title="申请内容" icon="ri-file-text-line">
              <FormViewItem label="综合内容简述" fullWidth multiline value={apply?.contentBrief || '—'} />
              <FormViewItem label="涉及的风险因素" fullWidth multiline value={apply?.riskFactors || '—'} />
            </FormSection>

            <AttachmentUploadSection
              majorType="技改"
              uploads={uploads}
              onChange={() => undefined}
              sectionRef={(el) => {
                attachRef.current = el;
              }}
              readonly
              configs={attachConfigs}
              sourceLabel="依据项目档案配置 · 合同执行管理 · 开工令审批"
            />

            <FormSection title="开工令上传" icon="ri-folder-shared-line">
              {(apply?.signReportFiles || []).length === 0 ? (
                <p className="text-sm text-steel-400">暂无开工令</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(apply?.signReportFiles || []).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-sky-700 bg-sky-50 border border-sky-100 rounded-md hover:bg-sky-100 cursor-pointer"
                    >
                      <i className="ri-file-pdf-line" />
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </FormSection>

            <FormSection title="审批记录" icon="ri-flow-chart" subtitle="开工令审批流转轨迹">
              {(apply?.approvalRecords || []).length === 0 ? (
                <p className="text-sm text-steel-400 text-center py-6">暂无审批记录</p>
              ) : (
                <div className="pl-2">
                  {(apply?.approvalRecords || []).map((rec, idx) => {
                    const style = approvalNodeStyle(rec.status);
                    const isLast = idx === (apply?.approvalRecords.length || 0) - 1;
                    const timeText =
                      rec.date && rec.time ? `${rec.date} ${rec.time}` : rec.date || '—';
                    return (
                      <div key={rec.id} className="flex gap-3">
                        <div className="flex flex-col items-center w-4 shrink-0">
                          <div className={`w-3 h-3 rounded-full mt-1.5 ${style.dot}`} />
                          {!isLast && <div className={`w-0.5 flex-1 my-1 ${style.line}`} />}
                        </div>
                        <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-5'}`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-steel-800">{rec.action || rec.stage}</span>
                            <span className={`px-1.5 py-0.5 text-[10px] rounded border ${style.badge}`}>
                              {rec.status || rec.stage}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-steel-500">
                            <i className="ri-time-line mr-1" />
                            {timeText}
                            <span className="mx-1.5 text-steel-300">|</span>
                            <i className="ri-user-line mr-1" />
                            {rec.operator || '—'}
                          </p>
                          {(rec.opinion || rec.content) && (
                            <div className="mt-2 text-xs text-steel-600 bg-slate-50 rounded-lg px-3 py-2 border border-steel-100">
                              {rec.opinion || rec.content}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </FormSection>
          </div>

          <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-steel-100 bg-slate-50/80">
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="px-6 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer inline-flex items-center gap-1"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
