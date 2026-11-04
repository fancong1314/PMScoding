import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormSection, FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection, {
  type AttachmentUploadMap,
} from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { getStopResumeApplyAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import { getStopResumeById, getStopResumeApplies } from '@/mocks/contractExecutionMocks';

const sections = [
  { key: 'basic', label: '基础信息' },
  { key: 'attach', label: '附件上传' },
  { key: 'flow', label: '审批记录' },
];

function statusBadgeClass(status?: string) {
  if (status === '已通过') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === '已退回') return 'bg-red-50 text-red-700 border-red-200';
  if (status === '审批中') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (status === '暂存') return 'bg-slate-50 text-slate-600 border-slate-200';
  return 'bg-slate-50 text-slate-600 border-slate-200';
}

function typeBadgeClass(type?: string) {
  if (type === '合同停工') return 'bg-orange-50 text-orange-700 border-orange-200';
  if (type === '合同复工') return 'bg-sky-50 text-sky-700 border-sky-200';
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

function resolveApply(id: string, contractId: string) {
  const direct = getStopResumeById(id);
  if (direct) return direct;
  if (!contractId) return undefined;
  return getStopResumeApplies(contractId).find((a) => a.id === id);
}

export default function StopResumeDetailPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const id = urlParams.get('id') || '';
  const contractId = urlParams.get('contractId') || '';

  const apply = resolveApply(id, contractId);
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;

  const attachConfigs = useMemo(() => getStopResumeApplyAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState('basic');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const uploads = useMemo<AttachmentUploadMap>(() => {
    const map: AttachmentUploadMap = {};
    attachConfigs.forEach((cfg, idx) => {
      const names = apply?.attachments?.[cfg.id] || [];
      map[cfg.id] = names.map((name, i) => ({
        id: `${cfg.id}-${i}`,
        name,
        size: 180000 + idx * 12000 + i * 8000,
      }));
    });
    return map;
  }, [apply?.attachments, attachConfigs]);

  const scrollToSection = (key: string) => {
    setActiveSection(key);
    const el = sectionRefs.current[key];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.getAttribute('data-section') || '');
          }
        });
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
    );
    sections.forEach((s) => {
      const el = sectionRefs.current[s.key];
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const applyTime = apply
    ? `${apply.createDate}${apply.createTime ? ` ${apply.createTime.slice(0, 5)}` : ''}`
    : '—';

  return (
    <Layout>
      <div className="flex gap-5 pb-8">
        <div className="w-44 flex-shrink-0">
          <div className="sticky top-20 bg-white rounded-lg border border-steel-200 p-3">
            <div className="text-xs font-semibold text-steel-500 mb-2 tracking-wider">页面导航</div>
            <nav className="space-y-1">
              {sections.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => scrollToSection(s.key)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors cursor-pointer ${
                    activeSection === s.key
                      ? 'bg-emerald-50 text-emerald-700 font-medium'
                      : 'text-steel-600 hover:bg-slate-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex-1 min-w-0 bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
            <h1 className="text-base font-semibold text-steel-900">停复工申请详情</h1>
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            >
              <i className="ri-arrow-left-line" />
              返回列表
            </button>
          </div>

          <div className="p-5 space-y-5">
            <div
              ref={(el) => {
                sectionRefs.current.basic = el;
              }}
              data-section="basic"
            >
              <FormViewBlock title="基础信息">
                <FormViewItem label="申请单号" value={apply?.applyNo} />
                <FormViewItem label="立项号" value={apply?.approvalNo} />
                <FormViewItem label="合同编号" value={apply?.contractNo} />
                <FormViewItem label="合同名称" value={apply?.contractName} fullWidth />
                <FormViewItem
                  label="申请类型"
                  value={
                    apply?.type ? (
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${typeBadgeClass(apply.type)}`}
                      >
                        {apply.type}
                      </span>
                    ) : (
                      '—'
                    )
                  }
                />
                <FormViewItem label="申请人" value={apply?.applicant} />
                <FormViewItem label="申请时间" value={applyTime} />
                <FormViewItem
                  label="审核状态"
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
                <FormViewItem label="申请原因" value={apply?.reason} multiline fullWidth />
                <FormViewItem label="说明" value={apply?.description} multiline fullWidth />
              </FormViewBlock>
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.attach = el;
              }}
              data-section="attach"
            >
              <AttachmentUploadSection
                majorType="施工"
                uploads={uploads}
                onChange={() => undefined}
                sectionRef={(el) => {
                  attachRef.current = el;
                }}
                readonly
                configs={attachConfigs}
                sourceLabel="依据项目档案配置 · 合同执行管理 · 停复工申请"
              />
            </div>

            <div
              ref={(el) => {
                sectionRefs.current.flow = el;
              }}
              data-section="flow"
            >
              <FormSection
                title="审批记录"
                icon="ri-flow-chart"
                iconColor="text-emerald-500"
                subtitle="停复工审批流转轨迹"
              >
                {(apply?.approvalRecords || []).length === 0 ? (
                  <p className="text-sm text-steel-400 text-center py-6">暂无审批记录</p>
                ) : (
                  <div className="pl-2">
                    {(apply?.approvalRecords || []).map((rec, idx) => {
                      const style = approvalNodeStyle(rec.status);
                      const isLast = idx === (apply?.approvalRecords.length || 0) - 1;
                      const timeText =
                        rec.date && rec.time
                          ? `${rec.date} ${rec.time}`
                          : rec.date || '—';
                      const comment = rec.opinion || rec.content;
                      return (
                        <div key={rec.id} className="flex gap-3">
                          <div className="flex flex-col items-center w-4 shrink-0">
                            <div className={`w-3 h-3 rounded-full mt-1.5 ${style.dot}`} />
                            {!isLast && <div className={`w-0.5 flex-1 my-1 ${style.line}`} />}
                          </div>
                          <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-5'}`}>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-steel-800">
                                {rec.action || rec.stage}
                              </span>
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
                            {comment && rec.status !== '待审批' && (
                              <div className="mt-2 text-xs text-steel-600 bg-slate-50 rounded-lg px-3 py-2 border border-steel-100">
                                {comment}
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
          </div>
        </div>
      </div>
    </Layout>
  );
}
