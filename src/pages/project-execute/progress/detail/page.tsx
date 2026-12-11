import { Fragment, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Layout from '@/components/feature/Layout';
import {
  OVERVIEW_LIFECYCLE_STAGES,
  getProjectProgressBoard,
  progressStatusMap,
  type ContractProgressRow,
} from '@/mocks/projectProgressOverviewMocks';

const TASK_PIE_COLORS = ['#10b981', '#64748b', '#f59e0b', '#ef4444'];

function ContractExpandPanel({ row }: { row: ContractProgressRow }) {
  const pieData = [
    { name: '超前', value: row.expand.aheadCount },
    { name: '扣网', value: row.expand.deductNetCount },
    { name: '延3天', value: row.expand.delay3DaysCount },
    { name: '延期', value: row.expand.delayCount },
  ].filter((d) => d.value > 0);
  const pieShow = pieData.length > 0 ? pieData : [{ name: '暂无', value: 1 }];
  const planActual = [
    { label: '计划开工', value: row.planStartDate },
    { label: '实际开工', value: row.actualStartDate },
    { label: '计划完工', value: row.planEndDate },
    { label: '修订完工', value: row.revisedEndDate },
    { label: '实际完工', value: row.actualEndDate },
  ];

  return (
    /* sticky + 视口宽度：展开区钉在可视横屏内，不随中间列横向滚动；两行布局 */
    <div
      className="sticky left-0 z-[5] border-t border-steel-100 bg-slate-50 px-3 py-3 overflow-hidden"
      style={{ width: 'max(720px, calc(100vw - 15.5rem))' }}
    >
      {/* 第一行：任务数量 / 进度 KPI / 计划vs实际 / 变更·认价·延期 */}
      <div className="grid grid-cols-12 gap-2 items-stretch mb-2">
        <div className="col-span-3 bg-white rounded-lg border border-steel-200 p-2.5 min-w-0">
          <h4 className="text-xs font-semibold text-steel-700 mb-1">任务数量</h4>
          <div className="h-[120px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieShow}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={44}
                >
                  {pieShow.map((_, i) => (
                    <Cell key={i} fill={TASK_PIE_COLORS[i % TASK_PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center mt-0.5">
            {pieShow.map((d, i) => (
              <span key={d.name} className="text-[10px] text-steel-500 inline-flex items-center gap-0.5">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: TASK_PIE_COLORS[i % TASK_PIE_COLORS.length] }}
                />
                {d.name} {d.value}
              </span>
            ))}
          </div>
        </div>

        <div className="col-span-3 bg-white rounded-lg border border-steel-200 p-2.5 min-w-0">
          <h4 className="text-xs font-semibold text-steel-700 mb-2">进度 KPI</h4>
          <div className="rounded-md bg-slate-50 border border-steel-100 px-3 py-2.5 mb-2">
            <p className="text-[11px] text-steel-500">任务总数</p>
            <p className="text-xl font-semibold text-steel-800 tabular-nums mt-0.5">{row.taskTotal}</p>
          </div>
          <div className="rounded-md bg-sky-50 border border-sky-100 px-3 py-2.5">
            <p className="text-[11px] text-sky-600">合同任务完成率</p>
            <p className="text-xl font-semibold text-sky-700 tabular-nums mt-0.5">
              {row.expand.taskCompletionRate}%
            </p>
            <p className="text-[10px] text-steel-400 mt-0.5">
              已完成 {row.expand.taskDone} ÷ 任务总数 {row.taskTotal}
            </p>
          </div>
        </div>

        <div className="col-span-3 bg-white rounded-lg border border-steel-200 p-2.5 min-w-0">
          <h4 className="text-xs font-semibold text-steel-700 mb-2">合同计划 vs 实际</h4>
          <div className="space-y-1.5">
            {planActual.map((r) => (
              <div key={r.label} className="flex items-center gap-2 text-xs">
                <span className="w-14 text-right text-steel-500 shrink-0">{r.label}</span>
                <span
                  className={`flex-1 truncate rounded px-2 py-1 ${
                    r.value ? 'bg-sky-50 text-sky-800' : 'bg-slate-50 text-steel-400'
                  }`}
                >
                  {r.value || '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-3 flex flex-col gap-2 min-w-0">
          <div className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
            <p className="text-[11px] text-red-600">合同变更次数</p>
            <p className="text-2xl font-semibold text-red-600 tabular-nums mt-0.5">{row.changeCount}</p>
          </div>
          <div className="flex-1 rounded-lg border border-steel-200 bg-white px-3 py-2">
            <p className="text-[11px] text-steel-500">合同认价次数</p>
            <p className="text-2xl font-semibold text-steel-800 tabular-nums mt-0.5">{row.pricingCount}</p>
          </div>
          <div className="flex-1 rounded-lg border border-steel-200 bg-white px-3 py-2">
            <p className="text-[11px] text-steel-500">合同延期次数</p>
            <p className="text-2xl font-semibold text-steel-800 tabular-nums mt-0.5">
              {row.delayApplyCount}
            </p>
          </div>
        </div>
      </div>

      {/* 第二行：逾期任务清单整行 */}
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="px-3 py-2 border-b border-steel-100">
          <h4 className="text-xs font-semibold text-steel-700">合同逾期任务清单</h4>
        </div>
        {row.expand.overdueTasks.length === 0 ? (
          <p className="px-3 py-5 text-center text-xs text-steel-400">暂无逾期任务</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-steel-100">
                <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left">任务</th>
                <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left">供应商</th>
                <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center w-28">
                  逾期天数
                </th>
              </tr>
            </thead>
            <tbody>
              {row.expand.overdueTasks.map((t) => (
                <tr key={t.id} className="border-b border-steel-50">
                  <td className="px-3 py-2 text-steel-800">{t.name}</td>
                  <td className="px-3 py-2 text-steel-600">{t.owner}</td>
                  <td className="px-3 py-2 text-center text-red-600 font-medium tabular-nums">
                    {t.overdueDays}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function ProjectProgressDetailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const board = useMemo(() => (id ? getProjectProgressBoard(id) : undefined), [id]);

  if (!board) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">未找到项目进度数据</p>
          <button
            type="button"
            onClick={() => navigate('/project-execute/progress')}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            返回列表
          </button>
        </div>
      </Layout>
    );
  }

  const { listItem, lagContracts, stageAlign, contracts } = board;
  const project = listItem.project;
  const statusMeta = progressStatusMap[listItem.progressStatus];
  const currentIdx = Math.max(
    0,
    OVERVIEW_LIFECYCLE_STAGES.findIndex((s) => s.key === project.lifecycleStage),
  );

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        {/* 区1 项目信息总览 */}
        <div className="bg-white rounded-lg border border-steel-200 p-4">
          <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
            <div className="flex items-start gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigate('/project-execute/progress')}
                className="h-8 px-3 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap mt-0.5"
              >
                <i className="ri-arrow-left-line mr-1" />
                返回
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg font-semibold text-steel-900">{project.projectName}</h1>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusMeta.cls}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                    {statusMeta.label}
                  </span>
                </div>
                <p className="text-xs text-steel-400 mt-1">
                  立项号 {project.approvalNo} · {listItem.category} · 负责人 {project.projectManager}{' '}
                  · 实施主管部门 {project.businessUnit}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="rounded-lg border border-steel-200 bg-slate-50 px-3 py-2 text-center min-w-[72px]">
                <p className="text-[10px] text-steel-400">合同数量</p>
                <p className="text-lg font-semibold text-steel-800 tabular-nums">
                  {listItem.contractCount}
                </p>
              </div>
              <div className="rounded-lg border border-steel-200 bg-slate-50 px-3 py-2 text-center min-w-[72px]">
                <p className="text-[10px] text-steel-400">项目延期次数</p>
                <p className="text-lg font-semibold text-steel-800 tabular-nums">
                  {listItem.delayApplyCount}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm mb-5">
            <div className="flex gap-2">
              <span className="text-steel-500 w-[7.5rem] text-right shrink-0">项目计划开工</span>
              <span className="text-steel-800 font-medium">{listItem.planStartDate || '—'}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-steel-500 w-[7.5rem] text-right shrink-0">项目计划完工</span>
              <span className="text-steel-800 font-medium">{listItem.planEndDate || '—'}</span>
            </div>
          </div>

          {/* 项目阶段线 + 各节点完成时间 */}
          <div className="rounded-xl border border-steel-200 px-4 py-4 bg-slate-50/40">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-steel-800">项目阶段线</h2>
              <span className="text-xs text-sky-700 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-full">
                当前：{OVERVIEW_LIFECYCLE_STAGES[currentIdx]?.label}
              </span>
            </div>
            <div className="relative px-1">
              <div className="absolute top-4 left-6 right-6 h-1 rounded-full bg-slate-200" />
              <div
                className="absolute top-4 left-6 h-1 rounded-full bg-sky-500"
                style={{
                  width: `calc(${(currentIdx / Math.max(1, OVERVIEW_LIFECYCLE_STAGES.length - 1)) * 100}% )`,
                  maxWidth: 'calc(100% - 3rem)',
                }}
              />
              <div className="relative flex justify-between gap-1">
                {OVERVIEW_LIFECYCLE_STAGES.map((s, idx) => {
                  const done = idx < currentIdx;
                  const active = idx === currentIdx;
                  const date = listItem.stageDates[s.key] || '';
                  return (
                    <div key={s.key} className="flex flex-col items-center flex-1 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs ${
                          active
                            ? 'bg-sky-500 border-sky-500 text-white'
                            : done
                              ? 'bg-sky-50 border-sky-400 text-sky-600'
                              : 'bg-white border-slate-200 text-slate-300'
                        }`}
                      >
                        {done ? <i className="ri-check-line" /> : <i className={s.icon} />}
                      </div>
                      <p
                        className={`mt-2 text-[11px] font-semibold text-center leading-tight ${
                          active ? 'text-sky-700' : done ? 'text-steel-700' : 'text-steel-400'
                        }`}
                      >
                        {s.label}
                      </p>
                      <p className="text-[10px] text-steel-400 mt-0.5 tabular-nums">
                        {date || '—'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 区2 合同进度概览 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-steel-100">
              <h2 className="text-sm font-semibold text-steel-800">合同滞后合同清单</h2>
              <p className="text-[11px] text-steel-400 mt-0.5">合同名、当前阶段、滞后天数</p>
            </div>
            {lagContracts.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-steel-400">暂无滞后合同</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr className="border-b border-steel-100">
                    <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left">合同名</th>
                    <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center">
                      当前阶段
                    </th>
                    <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center">
                      滞后天数
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lagContracts.map((c) => (
                    <tr key={c.contractId} className="border-b border-steel-50">
                      <td className="px-3 py-2.5 text-steel-800">{c.contractName}</td>
                      <td className="px-3 py-2.5 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded text-xs bg-sky-50 text-sky-700 border border-sky-100">
                          {c.stageLabel}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center text-red-600 font-medium tabular-nums">
                        {c.delayDays}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="bg-white rounded-lg border border-steel-200 p-4">
            <h2 className="text-sm font-semibold text-steel-800 mb-1">合同阶段对齐</h2>
            <p className="text-[11px] text-steel-400 mb-2">
              开工→单体调试→冷态大联调→热试→完工→功能考核→验收
            </p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageAlign} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                  <Bar dataKey="count" name="合同数" fill="#0ea5e9" radius={[6, 6, 0, 0]} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 区3 合同列表（可展开 → 区4）：前两列+末列固定，中间横向滚动 */}
        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-100">
            <h2 className="text-sm font-semibold text-steel-800">合同列表</h2>
            <p className="text-[11px] text-steel-400 mt-0.5">
              前两列（合同名称、合同号）与末列（进度状态）固定；中间列横向滚动；点击行展开进度统计
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1480px] border-separate border-spacing-0">
              <thead>
                <tr style={{ backgroundColor: '#f8fafc' }}>
                  <th
                    className="sticky left-0 z-30 px-3 py-2.5 text-xs font-semibold text-steel-500 whitespace-nowrap bg-slate-50 border-b border-r border-steel-200 min-w-[220px]"
                  >
                    合同名称
                  </th>
                  <th
                    className="sticky z-30 px-3 py-2.5 text-xs font-semibold text-steel-500 whitespace-nowrap bg-slate-50 border-b border-r border-steel-200 min-w-[120px]"
                    style={{ left: 220 }}
                  >
                    合同号
                  </th>
                  {[
                    '项目类型',
                    '当前阶段',
                    '计划开工',
                    '计划完工',
                    '实际开工',
                    '修订完工',
                    '实际完工',
                    '验收时间',
                    '延期次数',
                    '变更次数',
                    '认价次数',
                    '是否逾期',
                    '任务总数',
                    '是否开工延期',
                    '工期偏差(天)',
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-xs font-semibold text-steel-500 whitespace-nowrap border-b border-steel-200 bg-slate-50"
                    >
                      {h}
                    </th>
                  ))}
                  <th className="sticky right-0 z-30 px-3 py-2.5 text-xs font-semibold text-steel-500 whitespace-nowrap bg-slate-50 border-b border-l border-steel-200 min-w-[100px] text-center">
                    进度状态
                  </th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((row) => {
                  const st = progressStatusMap[row.progressStatus];
                  const open = expandedId === row.contract.id;
                  const stickyBg = open ? 'bg-sky-50' : 'bg-white';
                  const hoverSticky = open ? '' : 'group-hover:bg-slate-50';
                  return (
                    <Fragment key={row.contract.id}>
                      <tr
                        className={`group border-b border-steel-100 cursor-pointer ${
                          open ? 'bg-sky-50' : 'hover:bg-slate-50'
                        }`}
                        onClick={() => setExpandedId(open ? null : row.contract.id)}
                      >
                        <td
                          className={`sticky left-0 z-20 px-3 py-2.5 text-sm text-steel-800 border-r border-steel-100 min-w-[220px] max-w-[220px] ${stickyBg} ${hoverSticky}`}
                        >
                          <div className="flex items-start gap-1.5">
                            <i
                              className={`${
                                open ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'
                              } text-steel-400 mt-0.5 shrink-0`}
                            />
                            <span className="line-clamp-2" title={row.contract.contractName}>
                              {row.contract.contractName}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`sticky z-20 px-3 py-2.5 text-sm font-mono text-steel-600 whitespace-nowrap border-r border-steel-100 min-w-[120px] ${stickyBg} ${hoverSticky}`}
                          style={{ left: 220 }}
                        >
                          {row.contract.contractNo}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.category}
                        </td>
                        <td className="px-3 py-2.5 text-center whitespace-nowrap">
                          <span className="inline-flex px-2 py-0.5 rounded text-xs bg-sky-50 text-sky-700 border border-sky-100">
                            {row.stageLabel}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.planStartDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.planEndDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.actualStartDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.revisedEndDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.actualEndDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 whitespace-nowrap">
                          {row.acceptanceDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-center tabular-nums">
                          {row.delayApplyCount}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-center tabular-nums">
                          {row.changeCount}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-center tabular-nums">
                          {row.pricingCount}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span
                            className={row.overdue ? 'text-red-600 font-medium' : 'text-steel-600'}
                          >
                            {row.overdue ? '是' : '否'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-sm text-center tabular-nums">
                          {row.taskTotal}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span
                            className={
                              row.startDelayed ? 'text-amber-600 font-medium' : 'text-steel-600'
                            }
                          >
                            {row.startDelayed ? '是' : '否'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-sm text-center tabular-nums">
                          {row.delayDays}
                        </td>
                        <td
                          className={`sticky right-0 z-20 px-3 py-2.5 text-center border-l border-steel-100 min-w-[100px] ${stickyBg} ${hoverSticky}`}
                        >
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${st.cls}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </span>
                        </td>
                      </tr>
                      {open && (
                        <tr>
                          <td colSpan={18} className="p-0">
                            <ContractExpandPanel row={row} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {contracts.length === 0 && (
                  <tr>
                    <td colSpan={18} className="px-3 py-10 text-center text-steel-400">
                      暂无下属合同
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
