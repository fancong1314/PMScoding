import { useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import Layout from '@/components/feature/Layout';
import {
  contractBoardStatusMap,
  filterAgreements,
  filterFrameworkContracts,
  formatWan,
  getContractListRows,
  getCostCompare,
  getDeptCostRank,
  getDeptCountRank,
  getMonthLaborGlobal,
  getCategoryStats,
  getOverviewKpis,
  getStatusDistribution,
  getTradeCostShare,
  getTypeDistribution,
  pct,
  type OverviewFilter,
} from '@/mocks/sporadicOverviewMocks';

const PRIMARY = '#8BC8EA';

export default function SporadicOverviewPage() {
  const navigate = useNavigate();
  const [year, setYear] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filter: OverviewFilter = { year, dateFrom, dateTo };

  const contracts = useMemo(() => filterFrameworkContracts(filter), [year, dateFrom, dateTo]);
  const agreements = useMemo(() => filterAgreements(contracts, filter), [contracts, dateFrom, dateTo]);
  const hasFilter = !!(year || dateFrom || dateTo);
  const displayContracts = contracts.length > 0 || !hasFilter ? contracts : filterFrameworkContracts({});
  const displayAgreements =
    agreements.length > 0 || !hasFilter ? agreements : filterAgreements(displayContracts, {});
  const usedFallback = hasFilter && contracts.length === 0;

  const kpis = useMemo(() => getOverviewKpis(displayContracts, displayAgreements), [displayContracts, displayAgreements]);
  const typeDist = useMemo(() => getTypeDistribution(displayAgreements), [displayAgreements]);
  const statusDist = useMemo(() => getStatusDistribution(displayAgreements), [displayAgreements]);
  const deptCount = useMemo(() => getDeptCountRank(displayAgreements), [displayAgreements]);
  const deptCost = useMemo(() => getDeptCostRank(displayAgreements), [displayAgreements]);
  const costCompare = useMemo(() => getCostCompare(displayContracts), [displayContracts]);
  const categoryStats = useMemo(() => getCategoryStats(displayAgreements), [displayAgreements]);
  const tradeShare = useMemo(() => getTradeCostShare(displayAgreements), [displayAgreements]);
  const categoryTotalAmount = useMemo(
    () => categoryStats.reduce((s, r) => s + r.amount, 0),
    [categoryStats],
  );
  const monthLabor = useMemo(() => getMonthLaborGlobal(displayAgreements), [displayAgreements]);
  const listRows = useMemo(() => getContractListRows(displayContracts), [displayContracts]);

  const years = useMemo(
    () => [...new Set(filterFrameworkContracts({}).map((c) => c.year).filter(Boolean))].sort(),
    [],
  );

  const totalPages = Math.max(1, Math.ceil(listRows.length / pageSize));
  const paginated = listRows.slice((page - 1) * pageSize, page * pageSize);

  const inputCls =
    'w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-300/40 bg-white';

  const reset = () => {
    setYear('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const goContract = (id: string) => {
    navigate(`/project-sporadic/overview/contract?id=${encodeURIComponent(id)}`);
  };

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">零星工程总览</h1>
          <p className="text-xs text-steel-400 mt-0.5">
            跨框架合同汇总；点击「查看」进入单框架合同看板
          </p>
        </div>

        {/* 区1 筛选：年度 + 统计区间，操作按钮同行右对齐 */}
        <div className="bg-white rounded-xl border border-steel-200 px-4 py-3.5" style={{ borderRadius: 12 }}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 min-w-[200px]">
              <label className="text-xs text-steel-500 w-16 text-right shrink-0">年度</label>
              <select value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }} className={`${inputCls} cursor-pointer`}>
                <option value="">全部</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 flex-1 min-w-[280px] max-w-xl">
              <label className="text-xs text-steel-500 w-16 text-right shrink-0">统计区间</label>
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                  className={`${inputCls} cursor-pointer`}
                  title="起始日期"
                />
                <span className="text-xs text-steel-400 shrink-0">至</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                  className={`${inputCls} cursor-pointer`}
                  title="结束日期"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button type="button" onClick={reset} className="px-4 py-2 text-sm border border-steel-200 rounded-md cursor-pointer hover:bg-slate-50 whitespace-nowrap">重置</button>
              <button type="button" onClick={() => setPage(1)} className="px-5 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap" style={{ background: PRIMARY }}>查询</button>
            </div>
          </div>
        </div>

        {usedFallback && (
          <p className="text-xs text-amber-600">当前筛选无匹配结果，已展示全部演示数据</p>
        )}

        {/* 区2 KPI */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          <KpiCard title="框架合同数量" value={kpis.frameworkCount} tip={`本年度新签 ${kpis.newSign} · 在执行 ${kpis.executingFc}`} />
          <KpiCard
            title="协议单年度总量"
            value={kpis.agreementTotal}
            tip={`普通 ${kpis.normal} · 抢修 ${kpis.urgent}`}
            bar={kpis.agreementTotal > 0 ? kpis.urgent / kpis.agreementTotal : 0}
          />
          <KpiCard
            title="执行中协议单"
            value={kpis.executingAg}
            tip={<span>停工 {kpis.stopped} · <span className="text-red-600 font-medium">延期 {kpis.delayed}</span></span>}
          />
          <KpiCard title="已完工 / 已结算" value={`${kpis.finished} / ${kpis.settled}`} tip="阶段≥已完工 · 已出审定结算" />
          <KpiCard
            title="框架费用概览"
            value={pct(kpis.payRatio)}
            tip={`修正 ${formatWan(kpis.revised)} · 付款 ${formatWan(kpis.paid)} 万`}
          />
          <KpiCard
            title="用工与质量安全"
            value={kpis.openQi}
            tip={`用工 ${kpis.laborDays} 天 · 费用 ${formatWan(kpis.laborCost)} 万`}
            danger={kpis.openQi > 0}
            suffix="未闭环"
          />
        </div>

        {/* 区3 分布 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ChartCard title="类型分布" sub="普通零星 / 紧急抢修">
            <div className="h-48 relative">
              {displayAgreements.length === 0 ? <EmptyChart /> : (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={typeDist.filter((d) => d.count > 0)} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={48} outerRadius={70}>
                        {typeDist.filter((d) => d.count > 0).map((d) => <Cell key={d.key} fill={d.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center"><p className="text-lg font-semibold tabular-nums">{kpis.agreementTotal}</p><p className="text-[10px] text-steel-400">总量</p></div>
                  </div>
                </>
              )}
            </div>
          </ChartCard>
          <ChartCard title="状态分布" sub="待审批 / 执行中 / 停工 / 已完工 / 已结算 / 延期">
            <div className="h-48">
              {displayAgreements.length === 0 ? <EmptyChart /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusDist} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="数量" fill={PRIMARY} radius={[6, 6, 0, 0]} barSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </ChartCard>
          <ChartCard title="按部门数量" sub="经办部门协议单数排名">
            <div className="h-48">
              {deptCount.length === 0 ? <EmptyChart /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptCount} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="协议单数" fill={PRIMARY} radius={[0, 6, 6, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </ChartCard>
          <ChartCard title="按部门费用占用" sub="Σ协议单修正金额（万元）">
            <div className="h-48">
              {deptCost.length === 0 ? <EmptyChart /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptCost} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="amount" name="修正金额" fill="#52C41A" radius={[0, 6, 6, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </ChartCard>
        </div>

        {/* 区4 费用与付款 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ChartCard title="费用执行对比" sub="签订 / 修正 / 申报审批 / 请款 / 付款 / 结算（万元）">
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costCompare} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="金额" fill={PRIMARY} radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
          <ChartCard title="按类型统计" sub="G零星工程六大分类 · 协议单数量与总金额（万元）">
            <div className="h-52 overflow-auto">
              {displayAgreements.length === 0 ? (
                <EmptyChart />
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr className="border-b border-steel-100">
                      <th className="px-2 py-1.5 text-xs text-steel-500 text-left">工程分类</th>
                      <th className="px-2 py-1.5 text-xs text-steel-500 text-right">协议单数量</th>
                      <th className="px-2 py-1.5 text-xs text-steel-500 text-right">总金额(万)</th>
                      <th className="px-2 py-1.5 text-xs text-steel-500 text-left min-w-[88px]">金额占比</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoryStats.map((row) => {
                      const ratio = categoryTotalAmount > 0 ? row.amount / categoryTotalAmount : 0;
                      return (
                        <tr key={row.category} className="border-b border-steel-50">
                          <td className="px-2 py-1.5">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                              {row.category}
                            </span>
                          </td>
                          <td className="px-2 py-1.5 text-right tabular-nums font-medium">{row.count}</td>
                          <td className="px-2 py-1.5 text-right tabular-nums">{formatWan(row.amount)}</td>
                          <td className="px-2 py-1.5">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${Math.max(ratio * 100, row.count > 0 ? 4 : 0)}%`, backgroundColor: row.color }}
                                />
                              </div>
                              <span className="text-[11px] text-steel-400 tabular-nums w-9 text-right">{pct(ratio)}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </ChartCard>
        </div>

        <ChartCard title="用工费用构成" sub="分工种费用占比（工种以合同约定为准）">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={tradeShare} dataKey="cost" nameKey="trade" cx="50%" cy="50%" outerRadius={70}>
                    {tradeShare.map((_, i) => (
                      <Cell key={i} fill={[PRIMARY, '#52C41A', '#FAAD14', '#EA6668', '#64748b'][i % 5]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-auto max-h-48">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr className="border-b border-steel-100">
                    <th className="px-2 py-1.5 text-xs text-steel-500 text-left">工种</th>
                    <th className="px-2 py-1.5 text-xs text-steel-500 text-right">日单价</th>
                    <th className="px-2 py-1.5 text-xs text-steel-500 text-right">天数</th>
                    <th className="px-2 py-1.5 text-xs text-steel-500 text-right">费用(万)</th>
                    <th className="px-2 py-1.5 text-xs text-steel-500 text-right">占比</th>
                  </tr>
                </thead>
                <tbody>
                  {tradeShare.map((r) => (
                    <tr key={r.trade} className="border-b border-steel-50">
                      <td className="px-2 py-1.5">{r.trade}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{r.dayPrice}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{r.days}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{formatWan(r.cost)}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{pct(r.ratio)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ChartCard>

        {/* 区5 用工 */}
        <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
          <h2 className="text-sm font-semibold text-steel-800 mb-3">零星用工统计</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <MiniStat label="总用工天数" value={`${kpis.laborDays} 天`} />
            <MiniStat label="累计施工人数" value={`${tradeShare.reduce((s, r) => s + r.workers, 0)} 人次`} />
            <MiniStat label="用工总费用" value={`${formatWan(kpis.laborCost)} 万元`} />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthLabor} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="l" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="l" type="monotone" dataKey="days" name="用工天数" stroke={PRIMARY} strokeWidth={2} dot={false} />
                <Line yAxisId="r" type="monotone" dataKey="cost" name="用工费用(万)" stroke="#FAAD14" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 区6 框架合同列表 */}
        <div className="bg-white rounded-xl border border-steel-200 overflow-hidden" style={{ borderRadius: 12 }}>
          <div className="px-4 py-3 border-b border-steel-100">
            <h2 className="text-sm font-semibold text-steel-800">框架合同列表</h2>
            <p className="text-[11px] text-steel-400 mt-0.5">延期、超额度合同置顶；「查看」进入看板二</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1280px] border-separate border-spacing-0">
              <thead>
                <tr className="bg-slate-50">
                  <th className="sticky left-0 z-20 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-steel-500 border-b border-r border-steel-200 min-w-[160px]">合同编号</th>
                  <th className="sticky z-20 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-steel-500 border-b border-r border-steel-200 min-w-[200px]" style={{ left: 160 }}>合同名称</th>
                  {['承包单位', '签订年度', '协议单总量', '已完工', '执行中', '延期', '修正合同额', '累计实际付款', '支付比例', '用工天数', '用工费用', '未闭环质安'].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-xs font-semibold text-steel-500 border-b border-steel-200 whitespace-nowrap">{h}</th>
                  ))}
                  <th className="sticky right-0 z-20 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-steel-500 border-b border-l border-steel-200 text-center min-w-[88px]">操作</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((row) => {
                  const st = contractBoardStatusMap[row.contract.status];
                  return (
                    <tr key={row.contract.id} className="group hover:bg-sky-50/40">
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-sky-50 px-3 py-2.5 text-sm font-mono border-r border-steel-100">{row.contract.contractNo}</td>
                      <td className="sticky z-10 bg-white group-hover:bg-sky-50 px-3 py-2.5 text-sm border-r border-steel-100 max-w-[200px]" style={{ left: 160 }}>
                        <span className="line-clamp-2" title={row.contract.contractName}>{row.contract.contractName}</span>
                        <span className={`mt-0.5 inline-flex px-1.5 py-0.5 rounded text-[10px] ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="px-3 py-2.5 text-sm whitespace-nowrap">{row.contract.supplierName}</td>
                      <td className="px-3 py-2.5 text-sm tabular-nums">{row.contract.year}</td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums">
                        {row.agreementTotal}
                        {row.urgent > 0 && <span className="ml-1 text-[10px] text-red-500">抢修{row.urgent}</span>}
                      </td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums">{row.finished}</td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums">{row.executing}</td>
                      <td className={`px-3 py-2.5 text-sm text-center tabular-nums font-medium ${row.delayed > 0 ? 'text-red-600' : ''}`}>{row.delayed}</td>
                      <td className="px-3 py-2.5 text-sm text-right tabular-nums">{formatWan(row.revised)}</td>
                      <td className="px-3 py-2.5 text-sm text-right tabular-nums">{formatWan(row.paid)}</td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums">{pct(row.payRatio)}</td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums">{row.laborDays}</td>
                      <td className="px-3 py-2.5 text-sm text-right tabular-nums">{formatWan(row.laborCost)}</td>
                      <td className={`px-3 py-2.5 text-sm text-center tabular-nums font-medium ${row.openQi > 0 ? 'text-red-600' : ''}`}>{row.openQi}</td>
                      <td className="sticky right-0 z-10 bg-white group-hover:bg-sky-50 px-3 py-2.5 text-center border-l border-steel-100">
                        <button type="button" onClick={() => goContract(row.contract.id)} className="px-2.5 py-1.5 text-xs text-white rounded-md cursor-pointer" style={{ background: PRIMARY }}>查看</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-4 py-3 text-sm text-steel-500 border-t border-steel-100">
            <span>共 {listRows.length} 条 · 第 {page}/{totalPages} 页</span>
            <div className="flex gap-1">
              <button type="button" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer">上一页</button>
              <button type="button" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer">下一页</button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function KpiCard({
  title, value, tip, bar, danger, suffix,
}: {
  title: string;
  value: string | number;
  tip?: ReactNode;
  bar?: number;
  danger?: boolean;
  suffix?: string;
}) {
  return (
    <div className={`rounded-xl border px-3 py-3 ${danger ? 'bg-red-50 border-red-200' : 'bg-white border-steel-200'}`} style={{ borderRadius: 12 }}>
      <p className={`text-xs mb-1 ${danger ? 'text-red-600' : 'text-steel-500'}`}>{title}</p>
      <p className={`text-xl font-semibold tabular-nums ${danger ? 'text-red-600' : 'text-steel-800'}`}>
        {value}{suffix ? <span className="text-xs font-normal ml-1">{suffix}</span> : null}
      </p>
      {tip && <p className="text-[10px] text-steel-400 mt-1 leading-relaxed">{tip}</p>}
      {typeof bar === 'number' && (
        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${Math.min(100, bar * 100)}%`, background: '#EA6668' }} />
        </div>
      )}
    </div>
  );
}

function ChartCard({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
      <h2 className="text-sm font-semibold text-steel-800">{title}</h2>
      {sub && <p className="text-[11px] text-steel-400 mt-0.5 mb-2">{sub}</p>}
      {children}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-steel-100 bg-slate-50 px-3 py-2.5">
      <p className="text-[11px] text-steel-500">{label}</p>
      <p className="text-lg font-semibold text-steel-800 tabular-nums mt-0.5">{value}</p>
    </div>
  );
}

function EmptyChart() {
  return <div className="h-full flex items-center justify-center text-xs text-steel-400">暂无数据</div>;
}
