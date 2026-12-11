import { useState, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  getContractById,
  getWBSTree,
  getReportRecordsByTask,
  progressStatusMap,
  calcPlanDurationDays,
  type WBSTask,
  type ReportRecord,
  type ProgressStatus,
} from '@/mocks/contractProgressMocks';

type TimeUnit = 'quarter' | 'month' | 'week' | 'day';

interface TimeSlot {
  label: string;
  subLabel?: string;
  start: Date;
  end: Date;
}

interface ActualSegment {
  start: Date;
  end: Date;
  status: ProgressStatus;
  manpower: number;
  progress: number;
  desc: string;
  reportTime: string;
  actualStart: string;
  actualEnd: string | null;
  attachments: string[];
}

interface TooltipData {
  kind: 'plan' | 'actual';
  task: WBSTask;
  segment?: ActualSegment;
  x: number;
  y: number;
}

function isLeafTask(task: WBSTask): boolean {
  return task.taskType === 'leaf' || !task.children || task.children.length === 0;
}

function isImageFile(name: string): boolean {
  return /\.(png|jpe?g|gif|webp|bmp)$/i.test(name);
}

function parseDate(s: string): Date {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function collectAllTasks(nodes: WBSTask[]): WBSTask[] {
  const result: WBSTask[] = [];
  function walk(items: WBSTask[]) {
    for (const t of items) {
      result.push(t);
      if (t.children) walk(t.children);
    }
  }
  walk(nodes);
  return result;
}

function buildActualSegments(reports: ReportRecord[]): ActualSegment[] {
  if (reports.length === 0) return [];
  const sorted = [...reports].sort(
    (a, b) => parseDate(a.reportTime).getTime() - parseDate(b.reportTime).getTime(),
  );
  const segments: ActualSegment[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i];
    const start =
      i === 0
        ? parseDate(cur.actualStart || cur.reportTime)
        : parseDate(sorted[i - 1].reportTime);
    const end = parseDate(cur.reportTime);
    const endSafe = end.getTime() <= start.getTime() ? new Date(start.getTime() + 86400000) : end;
    segments.push({
      start,
      end: endSafe,
      status: cur.progressStatus || (cur.isDelayed ? 'delay3' : 'normal'),
      manpower: cur.actualManpower ?? 0,
      progress: cur.afterProgress,
      desc: cur.progressDesc,
      reportTime: cur.reportTime.slice(0, 10),
      actualStart: cur.actualStart,
      actualEnd: cur.actualEnd,
      attachments: cur.attachments || [],
    });
  }
  return segments;
}

function generateTimeSlots(
  unit: TimeUnit,
  tasks: WBSTask[],
  reportsByTask: Map<string, ReportRecord[]>,
): TimeSlot[] {
  if (tasks.length === 0) return [];
  const allTasks = collectAllTasks(tasks);
  let minDate = parseDate(allTasks[0].planStartDate);
  let maxDate = parseDate(allTasks[0].planEndDate);

  for (const t of allTasks) {
    const ps = parseDate(t.planStartDate);
    const pe = parseDate(t.planEndDate);
    if (ps < minDate) minDate = ps;
    if (pe > maxDate) maxDate = pe;
    const reports = reportsByTask.get(t.id) || [];
    for (const r of reports) {
      const as = parseDate(r.actualStart || r.reportTime);
      const ae = parseDate(r.actualEnd || r.reportTime);
      const rt = parseDate(r.reportTime);
      if (as < minDate) minDate = as;
      if (ae > maxDate) maxDate = ae;
      if (rt > maxDate) maxDate = rt;
    }
    if (t.actualEndDate) {
      const te = parseDate(t.actualEndDate);
      if (te > maxDate) maxDate = te;
    }
  }

  if (unit === 'day') {
    minDate = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate() - 1);
    maxDate = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate() + 2);
  } else {
    minDate = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    maxDate = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 0);
  }

  const slots: TimeSlot[] = [];
  const cursor = new Date(minDate);

  while (cursor <= maxDate) {
    if (unit === 'quarter') {
      const q = Math.floor(cursor.getMonth() / 3);
      const qStart = new Date(cursor.getFullYear(), q * 3, 1);
      const qEnd = new Date(cursor.getFullYear(), q * 3 + 3, 0);
      slots.push({ label: `${cursor.getFullYear()} Q${q + 1}`, start: qStart, end: qEnd });
      cursor.setMonth(q * 3 + 3);
    } else if (unit === 'month') {
      const mStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
      const mEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
      slots.push({
        label: `${cursor.getFullYear()}年`,
        subLabel: `${cursor.getMonth() + 1}月`,
        start: mStart,
        end: mEnd,
      });
      cursor.setMonth(cursor.getMonth() + 1);
    } else if (unit === 'week') {
      const day = cursor.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      const wStart = new Date(cursor);
      wStart.setDate(cursor.getDate() + diff);
      const wEnd = new Date(wStart);
      wEnd.setDate(wStart.getDate() + 6);
      slots.push({
        label: `${String(wStart.getMonth() + 1).padStart(2, '0')}/${String(wStart.getDate()).padStart(2, '0')}`,
        start: wStart,
        end: wEnd,
      });
      cursor.setDate(cursor.getDate() + 7);
    } else {
      const dStart = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      const dEnd = new Date(dStart);
      slots.push({
        label: `${dStart.getMonth() + 1}/${dStart.getDate()}`,
        start: dStart,
        end: dEnd,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  return slots;
}

function pct(leftMs: number, widthMs: number, totalStart: number, total: number) {
  return {
    left: ((leftMs - totalStart) / total) * 100,
    width: Math.max(0.4, (widthMs / total) * 100),
  };
}

export default function ContractGanttPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get('contractId') ?? '';
  const contract = getContractById(contractId);
  const tree = useMemo(() => getWBSTree(contractId), [contractId]);

  const [timeUnit, setTimeUnit] = useState<TimeUnit>('day');
  const [expandedMap, setExpandedMap] = useState<Set<string>>(() => {
    const set = new Set<string>();
    for (const t of tree) {
      set.add(t.id);
      t.children?.forEach((c) => set.add(c.id));
    }
    return set;
  });
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const tooltipHideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTooltipHide = useCallback(() => {
    if (tooltipHideTimer.current) {
      clearTimeout(tooltipHideTimer.current);
      tooltipHideTimer.current = null;
    }
  }, []);

  const scheduleTooltipHide = useCallback(() => {
    clearTooltipHide();
    tooltipHideTimer.current = setTimeout(() => setTooltip(null), 160);
  }, [clearTooltipHide]);

  const reportsByTask = useMemo(() => {
    const map = new Map<string, ReportRecord[]>();
    const all = collectAllTasks(tree);
    for (const t of all) {
      if (isLeafTask(t)) {
        map.set(t.id, getReportRecordsByTask(t.id));
      }
    }
    return map;
  }, [tree]);

  const slots = useMemo(
    () => generateTimeSlots(timeUnit, tree, reportsByTask),
    [timeUnit, tree, reportsByTask],
  );

  const colWidth = timeUnit === 'day' ? 36 : timeUnit === 'week' ? 56 : 80;

  const flatNodes = useMemo(() => {
    const result: (WBSTask & { visible: boolean })[] = [];
    function walk(items: WBSTask[], visible: boolean) {
      for (const t of items) {
        const hasChildren = !!t.children && t.children.length > 0;
        const expanded = expandedMap.has(t.id);
        result.push({ ...t, visible });
        if (hasChildren && expanded && visible) {
          walk(t.children!, true);
        } else if (hasChildren && visible) {
          walk(t.children!, false);
        }
      }
    }
    walk(tree, true);
    return result;
  }, [tree, expandedMap]);

  const range = useMemo(() => {
    if (slots.length === 0) return null;
    const totalStart = slots[0].start.getTime();
    const totalEnd = slots[slots.length - 1].end.getTime() + 86400000;
    return { totalStart, total: totalEnd - totalStart };
  }, [slots]);

  const handleToggle = (id: string) => {
    setExpandedMap((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const showTip = useCallback(
    (data: Omit<TooltipData, 'x' | 'y'>, e: React.MouseEvent) => {
      clearTooltipHide();
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setTooltip({ ...data, x: rect.left + rect.width / 2, y: rect.top });
    },
    [clearTooltipHide],
  );

  const unitLabel = { quarter: '季度', month: '月', week: '周', day: '日' };

  if (!contract) {
    return (
      <Layout>
        <div className="py-12 text-center text-steel-400 text-sm">未找到合同信息</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        <div className="bg-white rounded-lg p-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-8 h-8 flex items-center justify-center rounded-md text-steel-500 hover:bg-slate-100 cursor-pointer"
            >
              <i className="ri-arrow-left-line" />
            </button>
            <i className="ri-file-text-line text-primary-600" />
            <span className="text-steel-500 text-sm">当前合同：</span>
            <span className="font-medium text-steel-800 text-sm truncate">{contract.contractName}</span>
            <span className="text-steel-400 text-sm">（{contract.contractNo}）</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {(['day', 'week', 'month', 'quarter'] as TimeUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setTimeUnit(u)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  timeUnit === u
                    ? 'bg-white text-primary-600 font-medium shadow-sm'
                    : 'text-steel-500 hover:text-steel-800'
                }`}
              >
                {unitLabel[u]}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 min-w-0 max-w-full overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-200">
            <h2 className="text-base font-semibold text-steel-800">进度横道图</h2>
          </div>

          <div className="overflow-x-auto max-w-full min-w-0" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div className="min-w-max">
              <div className="flex border-b border-steel-200 sticky top-0 z-10">
                <div className="w-[260px] flex-shrink-0 px-4 py-3 bg-steel-50 border-r border-steel-200">
                  <span className="text-xs font-medium text-steel-600">合同\任务</span>
                </div>
                <div className="flex">
                  {slots.map((slot, i) => (
                    <div
                      key={i}
                      className="flex-shrink-0 px-0.5 py-2 bg-steel-50 border-r border-steel-200 text-center"
                      style={{ width: colWidth }}
                    >
                      <div className="text-[10px] font-medium text-steel-600 whitespace-nowrap leading-tight">
                        {slot.subLabel ? slot.subLabel : slot.label}
                      </div>
                      {slot.subLabel && (
                        <div className="text-[9px] text-steel-400 whitespace-nowrap">{slot.label}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {flatNodes
                .filter((n) => n.visible)
                .map((node) => {
                  const leaf = isLeafTask(node);
                  const showBars = leaf && !!range;
                  const reports = reportsByTask.get(node.id) || [];
                  const segments = showBars ? buildActualSegments(reports) : [];
                  const planDays = calcPlanDurationDays(node.planStartDate, node.planEndDate);
                  let planStyle: { left: number; width: number } | null = null;
                  if (showBars && range) {
                    const ps = parseDate(node.planStartDate).getTime();
                    const pe = parseDate(node.planEndDate).getTime() + 86400000;
                    planStyle = pct(ps, pe - ps, range.totalStart, range.total);
                  }

                  const rowH = showBars ? 56 : 36;

                  return (
                    <div
                      key={node.id}
                      className="flex border-b border-steel-100 hover:bg-blue-50/20 transition-colors"
                      style={{ minHeight: rowH }}
                    >
                      <div
                        className={`w-[260px] flex-shrink-0 px-3 border-r border-steel-200 flex items-center gap-1 ${
                          node.level === 1 ? 'bg-stone-50' : leaf ? 'bg-white' : 'bg-slate-50'
                        }`}
                      >
                        <span style={{ paddingLeft: `${(node.level - 1) * 14}px` }} />
                        {node.children && node.children.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleToggle(node.id)}
                            className="w-4 h-4 flex items-center justify-center text-steel-400 hover:text-primary-600 cursor-pointer"
                          >
                            <i
                              className={`ri-${expandedMap.has(node.id) ? 'subtract' : 'add'}-line text-xs`}
                            />
                          </button>
                        ) : (
                          <span className="w-4" />
                        )}
                        <span
                          className={`text-xs whitespace-nowrap truncate max-w-[180px] ${
                            leaf ? 'text-steel-800 font-medium' : 'text-steel-600 font-semibold'
                          }`}
                          title={node.name}
                        >
                          {node.name}
                        </span>
                        {!leaf && (
                          <span className="text-[10px] text-steel-400 shrink-0">{node.level}级</span>
                        )}
                      </div>

                      <div className="flex relative flex-1" style={{ minHeight: rowH }}>
                        {slots.map((_, i) => (
                          <div
                            key={i}
                            className="flex-shrink-0 border-r border-steel-100"
                            style={{ width: colWidth }}
                          />
                        ))}

                        {showBars && planStyle && (
                          <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none">
                            <div
                              className="absolute h-5 top-1.5 rounded bg-slate-300/90 border border-slate-400/40 flex items-center gap-1.5 px-1.5 overflow-hidden pointer-events-auto cursor-default"
                              style={{
                                left: `${planStyle.left}%`,
                                width: `${planStyle.width}%`,
                                minWidth: 48,
                              }}
                              onMouseEnter={(e) => showTip({ kind: 'plan', task: node }, e)}
                              onMouseLeave={scheduleTooltipHide}
                            >
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-700 whitespace-nowrap font-medium">
                                <i className="ri-user-line" />
                                {node.planManpower || 0}人
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-700 whitespace-nowrap font-medium">
                                <i className="ri-calendar-line" />
                                {planDays}天
                              </span>
                            </div>

                            {segments.map((seg, si) => {
                              if (!range) return null;
                              const style = pct(
                                seg.start.getTime(),
                                seg.end.getTime() - seg.start.getTime() + 86400000,
                                range.totalStart,
                                range.total,
                              );
                              const meta = progressStatusMap[seg.status];
                              return (
                                <div
                                  key={si}
                                  className={`absolute h-5 top-7 rounded ${meta.barClass} flex items-center gap-1 px-1.5 overflow-hidden pointer-events-auto cursor-default text-white shadow-sm`}
                                  style={{
                                    left: `${style.left}%`,
                                    width: `${style.width}%`,
                                    minWidth: 40,
                                  }}
                                  onMouseEnter={(e) =>
                                    showTip({ kind: 'actual', task: node, segment: seg }, e)
                                  }
                                  onMouseLeave={scheduleTooltipHide}
                                >
                                  <span className="inline-flex items-center gap-0.5 text-[10px] whitespace-nowrap font-medium">
                                    <i className="ri-user-line" />
                                    {seg.manpower}人
                                  </span>
                                  <span className="text-[10px] whitespace-nowrap font-medium">
                                    {seg.progress}%
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="px-4 py-3 border-t border-steel-200 flex items-center gap-5 flex-wrap">
            <span className="text-xs text-steel-400">图例：</span>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-3 rounded bg-slate-300 border border-slate-400/40" />
              <span className="text-xs text-steel-600">计划进度（投入人数 / 工期天数）</span>
            </div>
            {(Object.keys(progressStatusMap) as ProgressStatus[]).map((k) => (
              <div key={k} className="flex items-center gap-1.5">
                <div className={`w-5 h-3 rounded ${progressStatusMap[k].legendClass}`} />
                <span className="text-xs text-steel-600">实际·{progressStatusMap[k].label}</span>
              </div>
            ))}
            <span className="text-xs text-steel-400">（实际条展示：投入人数 / 进度比例）</span>
          </div>
        </div>
      </div>

      {tooltip && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-xl border border-steel-200 p-3 w-[320px]"
          style={{
            left: tooltip.x,
            top: tooltip.y - 8,
            transform: 'translate(-50%, -100%)',
          }}
          onMouseEnter={clearTooltipHide}
          onMouseLeave={scheduleTooltipHide}
        >
          <div className="text-sm font-semibold text-steel-800 mb-2">{tooltip.task.name}</div>
          {tooltip.kind === 'plan' ? (
            <div className="space-y-1 text-xs text-steel-600">
              <div>
                计划工期：{tooltip.task.planStartDate} ~ {tooltip.task.planEndDate}
              </div>
              <div>计划投入：{tooltip.task.planManpower || 0} 人</div>
              <div>
                工期天数：
                {calcPlanDurationDays(tooltip.task.planStartDate, tooltip.task.planEndDate)} 天
              </div>
            </div>
          ) : (
            tooltip.segment && (
              <div className="space-y-1.5 text-xs text-steel-600">
                <div>
                  实际开始时间：
                  <span className="text-steel-800 font-medium">
                    {tooltip.segment.actualStart || '—'}
                  </span>
                </div>
                <div>
                  实际结束时间：
                  <span className="text-steel-800 font-medium">
                    {tooltip.segment.actualEnd || '进行中'}
                  </span>
                </div>
                <div>
                  进度状态：
                  <span className="font-medium text-steel-800">
                    {progressStatusMap[tooltip.segment.status].label}
                  </span>
                </div>
                <div>实际投入：{tooltip.segment.manpower} 人</div>
                <div>进度比例：{tooltip.segment.progress}%</div>
                <div className="text-steel-800 leading-relaxed pt-1 border-t border-steel-100 mt-1">
                  {tooltip.segment.desc || '—'}
                </div>
                <div className="pt-1.5 border-t border-steel-100 mt-1">
                  <div className="text-steel-400 mb-1">检查附件</div>
                  {tooltip.segment.attachments.length > 0 ? (
                    <ul className="space-y-1">
                      {tooltip.segment.attachments.map((name) => (
                        <li key={name} className="flex items-center gap-1.5 min-w-0">
                          <i
                            className={`${
                              isImageFile(name) ? 'ri-image-line' : 'ri-file-text-line'
                            } text-primary-600 flex-shrink-0`}
                          />
                          <span className="truncate flex-1 text-steel-800" title={name}>
                            {name}
                          </span>
                          <button
                            type="button"
                            className="flex-shrink-0 px-1.5 py-0.5 text-[10px] text-primary-600 border border-primary-200 rounded hover:bg-primary-50 cursor-pointer whitespace-nowrap"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewFile(name);
                            }}
                          >
                            预览
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-steel-400">暂无附件</span>
                  )}
                </div>
              </div>
            )
          )}
          <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-steel-200 rotate-45" />
        </div>
      )}

      {previewFile && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-[520px] max-w-[92vw] max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-steel-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-steel-800 truncate">附件预览</h3>
                <p className="text-xs text-steel-400 truncate mt-0.5">{previewFile}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="text-steel-400 hover:text-steel-700 cursor-pointer flex-shrink-0"
              >
                <i className="ri-close-line text-xl" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-6 flex items-center justify-center min-h-[240px] bg-slate-50">
              {isImageFile(previewFile) ? (
                <div className="w-full max-w-md aspect-video rounded-md border border-dashed border-steel-200 bg-white flex flex-col items-center justify-center gap-2 text-steel-400">
                  <i className="ri-image-2-line text-4xl text-primary-500/70" />
                  <span className="text-xs">图片预览（演示）</span>
                  <span className="text-xs text-steel-500 px-4 text-center break-all">
                    {previewFile}
                  </span>
                </div>
              ) : (
                <div className="w-full max-w-md rounded-md border border-dashed border-steel-200 bg-white flex flex-col items-center justify-center gap-2 py-12 text-steel-400">
                  <i className="ri-file-pdf-2-line text-4xl text-red-400" />
                  <span className="text-xs">文档预览（演示）</span>
                  <span className="text-xs text-steel-500 px-4 text-center break-all">
                    {previewFile}
                  </span>
                </div>
              )}
            </div>
            <div className="px-4 py-3 border-t border-steel-200 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="h-8 px-4 text-xs border border-steel-200 text-steel-600 rounded hover:bg-slate-50 cursor-pointer"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
