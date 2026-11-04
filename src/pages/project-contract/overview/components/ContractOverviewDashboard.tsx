import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  COST_TYPE_COLORS,
  CONTRACT_COST_TYPES,
  FEE_LIST_ORDER,
  formatWan,
  type ContractOverviewRecord,
  type ContractCostType,
  type CostTypePayment,
} from '@/mocks/contractOverviewMocks';

interface Props {
  record: ContractOverviewRecord;
}

const FEE_FLOW = [
  { key: 'demandPlanAmount', label: '需求计划金额', icon: 'ri-file-list-3-line', color: 'bg-slate-100 text-steel-600' },
  { key: 'signedAmount', label: '合同签订金额', icon: 'ri-quill-pen-line', color: 'bg-sky-50 text-sky-700' },
  { key: 'revisedAmount', label: '修正合同金额', icon: 'ri-edit-box-line', color: 'bg-cyan-50 text-cyan-700' },
  { key: 'changeAmount', label: '累计变更金额', icon: 'ri-exchange-line', color: 'bg-rose-50 text-rose-700' },
  { key: 'declaredAmount', label: '合同累计申报金额', icon: 'ri-upload-2-line', color: 'bg-amber-50 text-amber-700' },
  { key: 'approvedDeclaredAmount', label: '合同累计申报审批金额', icon: 'ri-shield-check-line', color: 'bg-orange-50 text-orange-700' },
  { key: 'paidAmount', label: '合同累计支付金额', icon: 'ri-money-cny-circle-line', color: 'bg-emerald-50 text-emerald-700' },
  { key: 'settlementAmount', label: '合同结算金额', icon: 'ri-auction-line', color: 'bg-teal-50 text-teal-700' },
] as const;

const FEE_LIST_COLS: { key: keyof CostTypePayment; label: string }[] = [
  { key: 'demandPlanAmount', label: '需求计划金额' },
  { key: 'signedAmount', label: '合同签订金额' },
  { key: 'revisedAmount', label: '修正合同金额' },
  { key: 'settlementAmount', label: '合同结算金额' },
  { key: 'pricingAmount', label: '认价金额合计' },
  { key: 'supplementAmount', label: '补充金额合计' },
  { key: 'amountSupplementAmount', label: '增补金额合计' },
  { key: 'declaredAmount', label: '合同累计申报金额' },
  { key: 'approvedDeclaredAmount', label: '合同累计申报审批金额' },
  { key: 'paidAmount', label: '合同累计支付金额' },
  { key: 'invoicedAmount', label: '已开票总额' },
];

const ASSESSMENT_FLOW = [
  {
    key: 'totalAssessmentAmount' as const,
    label: '合同累计考核金额',
    icon: 'ri-file-warning-line',
    color: 'bg-rose-50 text-rose-700',
  },
  {
    key: 'paidAssessmentAmount' as const,
    label: '已缴纳考核款',
    icon: 'ri-checkbox-circle-line',
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    key: 'unpaidAssessmentAmount' as const,
    label: '待缴纳考核款',
    icon: 'ri-time-line',
    color: 'bg-amber-50 text-amber-700',
  },
  {
    key: 'deductedAssessmentAmount' as const,
    label: '考核抵扣金额',
    icon: 'ri-exchange-funds-line',
    color: 'bg-violet-50 text-violet-700',
  },
];

const EXEC_DATE_ROWS: { key: keyof ContractOverviewRecord['executionDates']; label: string; tip: string }[] = [
  { key: 'planStartDate', label: '合同计划开工时间', tip: '录入合同计划开工时间' },
  { key: 'planEndDate', label: '合同计划完工时间', tip: '录入合同计划完工时间' },
  { key: 'actualStartDate', label: '合同实际开工时间', tip: '开工时录入的实际开工时间' },
  { key: 'revisedEndDate', label: '合同修订完工时间', tip: '延期申请后的完工时间' },
  { key: 'actualEndDate', label: '合同实际完工时间', tip: '完工申请时录入的实际工程量完成时间' },
  { key: 'acceptanceDate', label: '合同竣工验收时间', tip: '竣工验收办理完成时间' },
];

function daysBetween(a: string, b: string): number | null {
  if (!a || !b) return null;
  const d1 = new Date(a).getTime();
  const d2 = new Date(b).getTime();
  if (Number.isNaN(d1) || Number.isNaN(d2)) return null;
  return Math.round((d2 - d1) / (24 * 3600 * 1000));
}

function parseDay(d: string): number | null {
  if (!d) return null;
  const t = new Date(d).getTime();
  return Number.isNaN(t) ? null : t;
}

export default function ContractOverviewDashboard({ record }: Props) {
  const { costSummary, costTypePayments, assessmentSummary, executionDates } = record;

  const pieData = useMemo(
    () =>
      costTypePayments
        .filter((l) => l.revisedAmount > 0)
        .map((l) => ({
          name: l.costType,
          value: l.revisedAmount,
          fill: COST_TYPE_COLORS[l.costType],
        })),
    [costTypePayments],
  );

  const paymentBarData = useMemo(
    () =>
      CONTRACT_COST_TYPES.map((type) => {
        const row = costTypePayments.find((l) => l.costType === type);
        return {
          name: type,
          修正合同金额: row?.revisedAmount ?? 0,
          累计申报: row?.declaredAmount ?? 0,
          申报审批: row?.approvedDeclaredAmount ?? 0,
          累计支付: row?.paidAmount ?? 0,
          结算金额: row?.settlementAmount ?? 0,
          待支付: row?.pendingPayAmount ?? 0,
        };
      }),
    [costTypePayments],
  );

  const feeListRows = useMemo(() => {
    return FEE_LIST_ORDER.map((type) => {
      const row = costTypePayments.find((l) => l.costType === type);
      return (
        row || {
          costType: type,
          demandPlanAmount: 0,
          signedAmount: 0,
          revisedAmount: 0,
          settlementAmount: 0,
          pricingAmount: 0,
          supplementAmount: 0,
          amountSupplementAmount: 0,
          declaredAmount: 0,
          approvedDeclaredAmount: 0,
          paidAmount: 0,
          invoicedAmount: 0,
          pendingPayAmount: 0,
        }
      );
    });
  }, [costTypePayments]);

  const feeListTotal = useMemo(() => {
    const sum = (key: keyof CostTypePayment) =>
      feeListRows.reduce((s, r) => s + (typeof r[key] === 'number' ? (r[key] as number) : 0), 0);
    return {
      demandPlanAmount: sum('demandPlanAmount'),
      signedAmount: sum('signedAmount'),
      revisedAmount: sum('revisedAmount'),
      settlementAmount: sum('settlementAmount'),
      pricingAmount: sum('pricingAmount'),
      supplementAmount: sum('supplementAmount'),
      amountSupplementAmount: sum('amountSupplementAmount'),
      declaredAmount: sum('declaredAmount'),
      approvedDeclaredAmount: sum('approvedDeclaredAmount'),
      paidAmount: sum('paidAmount'),
      invoicedAmount: sum('invoicedAmount'),
    };
  }, [feeListRows]);

  const timeline = useMemo(() => {
    const marks = [
      { key: 'planStart', label: '计划开工', date: executionDates.planStartDate, color: '#94a3b8' },
      { key: 'actualStart', label: '实际开工', date: executionDates.actualStartDate, color: '#0284c7' },
      { key: 'planEnd', label: '计划完工', date: executionDates.planEndDate, color: '#94a3b8' },
      { key: 'revisedEnd', label: '修订完工', date: executionDates.revisedEndDate, color: '#d97706' },
      { key: 'actualEnd', label: '实际完工', date: executionDates.actualEndDate, color: '#0d9488' },
      { key: 'acceptance', label: '竣工验收', date: executionDates.acceptanceDate, color: '#059669' },
    ].filter((m) => m.date);

    const times = marks.map((m) => parseDay(m.date)!).filter((t) => t != null);
    if (times.length === 0) return { marks: [], min: 0, max: 1, span: 1 };
    const min = Math.min(...times);
    const max = Math.max(...times);
    const span = Math.max(1, max - min);
    return { marks, min, max, span };
  }, [executionDates]);

  const planDays = daysBetween(executionDates.planStartDate, executionDates.planEndDate);
  const actualDays = daysBetween(
    executionDates.actualStartDate,
    executionDates.actualEndDate || executionDates.revisedEndDate || '',
  );
  const delayDays =
    executionDates.revisedEndDate && executionDates.planEndDate
      ? daysBetween(executionDates.planEndDate, executionDates.revisedEndDate)
      : null;

  const payRate =
    costSummary.revisedAmount > 0
      ? Math.min(100, (costSummary.paidAmount / costSummary.revisedAmount) * 100)
      : 0;
  const declareRate =
    costSummary.revisedAmount > 0
      ? Math.min(100, (costSummary.declaredAmount / costSummary.revisedAmount) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* 费用情况 KPI */}
      <section className="bg-white rounded-xl border border-steel-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-steel-100 bg-slate-50/80 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-sky-50 text-sky-600 flex items-center justify-center">
              <i className="ri-funds-box-line" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-steel-800">合同费用情况</h3>
              <p className="text-[11px] text-steel-400">合同费用列表按费用类型统计（万元）</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-steel-500">
            <span>
              申报进度 <b className="text-sky-600 tabular-nums">{declareRate.toFixed(1)}%</b>
            </span>
            <span>
              支付进度 <b className="text-emerald-600 tabular-nums">{payRate.toFixed(1)}%</b>
            </span>
          </div>
        </div>
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {FEE_FLOW.map((f) => (
            <div key={f.key} className="rounded-lg border border-steel-200 px-3 py-3 flex items-start gap-2.5 min-w-0">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${f.color}`}>
                <i className={`${f.icon} text-base`} />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-steel-400 truncate" title={f.label}>
                  {f.label}
                </p>
                <p className="text-lg font-semibold text-steel-900 tabular-nums mt-0.5">
                  {formatWan(costSummary[f.key])}
                  <span className="text-[10px] font-normal text-steel-400 ml-1">万元</span>
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 pb-2">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {ASSESSMENT_FLOW.map((f) => (
              <div
                key={f.key}
                className="rounded-lg border border-steel-200 px-3 py-3 flex items-start gap-2.5 min-w-0"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${f.color}`}>
                  <i className={`${f.icon} text-base`} />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] text-steel-400 truncate" title={f.label}>
                    {f.label}
                  </p>
                  <p className="text-lg font-semibold text-steel-900 tabular-nums mt-0.5">
                    {formatWan(assessmentSummary?.[f.key] ?? 0)}
                    <span className="text-[10px] font-normal text-steel-400 ml-1">万元</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold text-steel-700">合同费用列表</h4>
            <span className="text-[11px] text-steel-400">单位：万元</span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-steel-200">
            <table className="w-full text-xs min-w-[1100px]">
              <thead>
                <tr className="bg-sky-100 text-steel-800">
                  <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap sticky left-0 bg-sky-100 z-[1]">
                    费用名称
                  </th>
                  {FEE_LIST_COLS.map((c) => (
                    <th key={c.key} className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {feeListRows.map((row) => (
                  <tr key={row.costType} className="border-t border-steel-100 hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 whitespace-nowrap sticky left-0 bg-white z-[1]">
                      <button
                        type="button"
                        className="text-sky-600 hover:underline cursor-pointer font-medium"
                        title={row.costType}
                      >
                        {row.costType}
                      </button>
                    </td>
                    {FEE_LIST_COLS.map((c) => (
                      <td key={c.key} className="px-3 py-2.5 text-right tabular-nums text-steel-800">
                        {formatWan(row[c.key] as number)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t border-steel-200 bg-slate-50 font-semibold">
                  <td className="px-3 py-2.5 text-sky-700 sticky left-0 bg-slate-50 z-[1]">合计</td>
                  {FEE_LIST_COLS.map((c) => (
                    <td key={c.key} className="px-3 py-2.5 text-right tabular-nums text-steel-900">
                      {formatWan(feeListTotal[c.key as keyof typeof feeListTotal])}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 费用分布 + 分类型付款 */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <section className="xl:col-span-2 bg-white rounded-xl border border-steel-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-steel-100 bg-slate-50/80 flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-teal-50 text-teal-600 flex items-center justify-center">
              <i className="ri-pie-chart-2-line" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-steel-800">合同费用分布</h3>
              <p className="text-[11px] text-steel-400">按修正合同金额拆分建安 / 设计 / 设备 / 其他</p>
            </div>
          </div>
          <div className="p-4">
            {pieData.length === 0 ? (
              <p className="text-sm text-steel-400 text-center py-16">暂无费用拆分数据</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={2}
                    >
                      {pieData.map((d) => (
                        <Cell key={d.name} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v, n) => [`${formatWan(Number(v))} 万元`, String(n)]}
                      contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      formatter={(value) => {
                        const row = pieData.find((d) => d.name === value);
                        const pct =
                          costSummary.revisedAmount > 0 && row
                            ? ((row.value / costSummary.revisedAmount) * 100).toFixed(1)
                            : '0';
                        return `${value} ${pct}%`;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="mt-2 grid grid-cols-2 gap-2">
              {CONTRACT_COST_TYPES.map((type) => {
                const row = costTypePayments.find((l) => l.costType === type);
                return (
                  <div key={type} className="flex items-center gap-2 text-xs text-steel-600 px-2 py-1.5 rounded-md bg-slate-50">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COST_TYPE_COLORS[type as ContractCostType] }} />
                    <span className="flex-1 truncate">{type}</span>
                    <span className="tabular-nums font-medium text-steel-800">{formatWan(row?.revisedAmount ?? 0)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="xl:col-span-3 bg-white rounded-xl border border-steel-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-steel-100 bg-slate-50/80 flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-amber-50 text-amber-600 flex items-center justify-center">
              <i className="ri-bar-chart-grouped-line" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-steel-800">费用类型付款情况</h3>
              <p className="text-[11px] text-steel-400">各费用类型修正 / 申报 / 审批 / 支付 / 结算 / 待支付对比（万元）</p>
            </div>
          </div>
          <div className="p-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentBarData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} width={48} />
                <Tooltip
                  formatter={(v) => `${formatWan(Number(v))} 万元`}
                  contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="修正合同金额" fill="#0284c7" radius={[2, 2, 0, 0]} maxBarSize={18} />
                <Bar dataKey="累计申报" fill="#0ea5e9" radius={[2, 2, 0, 0]} maxBarSize={18} />
                <Bar dataKey="申报审批" fill="#38bdf8" radius={[2, 2, 0, 0]} maxBarSize={18} />
                <Bar dataKey="累计支付" fill="#0d9488" radius={[2, 2, 0, 0]} maxBarSize={18} />
                <Bar dataKey="结算金额" fill="#14b8a6" radius={[2, 2, 0, 0]} maxBarSize={18} />
                <Bar dataKey="待支付" fill="#f59e0b" radius={[2, 2, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="px-4 pb-4 overflow-x-auto">
            <table className="w-full text-xs min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 text-steel-500">
                  <th className="px-2 py-2 text-left font-medium">费用类型</th>
                  <th className="px-2 py-2 text-right font-medium">修正合同</th>
                  <th className="px-2 py-2 text-right font-medium">累计申报</th>
                  <th className="px-2 py-2 text-right font-medium">申报审批</th>
                  <th className="px-2 py-2 text-right font-medium">累计支付</th>
                  <th className="px-2 py-2 text-right font-medium">结算金额</th>
                  <th className="px-2 py-2 text-right font-medium">待支付</th>
                </tr>
              </thead>
              <tbody>
                {costTypePayments.map((row) => (
                  <tr key={row.costType} className="border-t border-steel-100">
                    <td className="px-2 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ background: COST_TYPE_COLORS[row.costType] }} />
                        {row.costType}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatWan(row.revisedAmount)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatWan(row.declaredAmount)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatWan(row.approvedDeclaredAmount)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-teal-700">{formatWan(row.paidAmount)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatWan(row.settlementAmount)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-amber-700 font-medium">{formatWan(row.pendingPayAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 执行情况 */}
      <section className="bg-white rounded-xl border border-steel-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-steel-100 bg-slate-50/80 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-md bg-slate-100 text-steel-600 flex items-center justify-center">
              <i className="ri-calendar-schedule-line" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-steel-800">合同执行情况</h3>
              <p className="text-[11px] text-steel-400">计划 / 实际 / 修订节点对比，直观看工期执行偏差</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {planDays != null && (
              <span className="px-2 py-1 rounded-md bg-slate-100 text-steel-600">
                计划工期 <b className="tabular-nums">{planDays}</b> 天
              </span>
            )}
            {actualDays != null && (
              <span className="px-2 py-1 rounded-md bg-sky-50 text-sky-700">
                实际工期 <b className="tabular-nums">{actualDays}</b> 天
              </span>
            )}
            {delayDays != null && delayDays !== 0 && (
              <span className={`px-2 py-1 rounded-md ${delayDays > 0 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                相对计划 {delayDays > 0 ? '延期' : '提前'} <b className="tabular-nums">{Math.abs(delayDays)}</b> 天
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* 时间轴 */}
          <div className="relative pt-2 pb-8">
            <div className="h-2 rounded-full bg-slate-100" />
            {timeline.marks.length > 0 ? (
              timeline.marks.map((m) => {
                const t = parseDay(m.date)!;
                const left = ((t - timeline.min) / timeline.span) * 100;
                return (
                  <div
                    key={m.key}
                    className="absolute top-0 -translate-x-1/2 flex flex-col items-center"
                    style={{ left: `${Math.min(98, Math.max(2, left))}%` }}
                  >
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-white shadow" style={{ background: m.color, marginTop: 2 }} />
                    <p className="mt-2 text-[10px] font-medium text-steel-700 whitespace-nowrap">{m.label}</p>
                    <p className="text-[10px] text-steel-400 tabular-nums whitespace-nowrap">{m.date}</p>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-steel-400 text-center py-6">暂无执行时间节点</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {EXEC_DATE_ROWS.map((row) => {
              const val = executionDates[row.key];
              return (
                <div key={row.key} className="rounded-lg border border-steel-200 px-3.5 py-3 bg-slate-50/50">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-steel-700">{row.label}</p>
                      <p className="text-[10px] text-steel-400 mt-0.5">{row.tip}</p>
                    </div>
                    <i className="ri-calendar-line text-steel-300" />
                  </div>
                  <p className={`mt-2 text-base font-semibold tabular-nums ${val ? 'text-steel-900' : 'text-steel-300'}`}>
                    {val || '未录入'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
