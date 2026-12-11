import { useMemo, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
} from 'recharts';
import Layout from '@/components/feature/Layout';
import {
  agreementExecStatusMap,
  agreementTypeMap,
  buildLaborByContract,
  buildLaborDaily,
  buildMonthLaborTrend,
  calcOccupancy,
  contractBoardStatusMap,
  delayDaysOf,
  formatWan,
  getAgreementsByContract,
  getFrameworkById,
  getQualityByContract,
  healthLightMap,
  occupiedAmount,
  pct,
  type AgreementExecStatus,
} from '@/mocks/sporadicOverviewMocks';

const PRIMARY = '#8BC8EA';

export default function SporadicContractBoardPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const contract = useMemo(() => (id ? getFrameworkById(id) : undefined), [id]);

  if (!contract) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">未找到框架合同</p>
          <button type="button" onClick={() => navigate('/project-sporadic/overview')} className="px-4 py-2 text-sm border rounded-md cursor-pointer">返回总览</button>
        </div>
      </Layout>
    );
  }

  const agreements = getAgreementsByContract(contract.id);
  const occupied = occupiedAmount(contract.id);
  const avail = contract.costs.revisedAmount - occupied;
  const occ = calcOccupancy(contract.costs.revisedAmount, occupied);
  const payRatio = contract.costs.revisedAmount > 0 ? contract.costs.paidAmount / contract.costs.revisedAmount : 0;
  const settleDiff =
    contract.costs.settlementAmount != null && contract.costs.revisedAmount > 0
      ? (contract.costs.settlementAmount - contract.costs.revisedAmount) / contract.costs.revisedAmount
      : null;

  const delayedCount = agreements.filter((a) => a.status === 'delayed' || delayDaysOf(a) > 0).length;
  const health: 'normal' | 'warning' | 'delay' =
    delayedCount > 0 || occ.level === 'over' ? 'delay' : occ.level === 'warning' ? 'warning' : 'normal';
  const healthMeta = healthLightMap[health];
  const st = contractBoardStatusMap[contract.status];

  const typePie = [
    { name: '普通零星', value: agreements.filter((a) => a.type === 'normal').length, color: PRIMARY },
    { name: '紧急抢修', value: agreements.filter((a) => a.type === 'urgent').length, color: '#EA6668' },
  ].filter((d) => d.value > 0);

  const statusKeys: AgreementExecStatus[] = [
    'pending_approve', 'executing', 'stopped', 'finished', 'settled',
  ];
  const statusBar = statusKeys.map((k) => ({
    label: agreementExecStatusMap[k].label,
    count: agreements.filter((a) => a.status === k).length,
  }));
  const delayTimes = agreements.filter((a) => a.status === 'delayed' || delayDaysOf(a) > 0).length;

  const finished = agreements.filter((a) => a.status === 'finished' || a.status === 'settled').length;
  const finishRate = agreements.length ? finished / agreements.length : 0;
  const overdueTasks = agreements.filter((a) => delayDaysOf(a) > 0 && a.status !== 'settled' && a.status !== 'finished').length;

  const delayedList = agreements
    .map((a) => ({ ...a, delayDays: delayDaysOf(a) }))
    .filter((a) => a.status === 'delayed' || a.delayDays > 0)
    .sort((a, b) => b.delayDays - a.delayDays);

  const deptMap = new Map<string, {
    name: string;
    count: number;
    cost: number;
    normalCount: number;
    urgentCount: number;
    normalCost: number;
    urgentCost: number;
  }>();
  agreements.forEach((a) => {
    const cur = deptMap.get(a.department) || {
      name: a.department,
      count: 0,
      cost: 0,
      normalCount: 0,
      urgentCount: 0,
      normalCost: 0,
      urgentCost: 0,
    };
    cur.count += 1;
    cur.cost += a.revisedAmount;
    if (a.type === 'urgent') {
      cur.urgentCount += 1;
      cur.urgentCost += a.revisedAmount;
    } else {
      cur.normalCount += 1;
      cur.normalCost += a.revisedAmount;
    }
    deptMap.set(a.department, cur);
  });
  const deptStats = [...deptMap.values()].sort((a, b) => b.count - a.count || b.cost - a.cost);

  const laborTrades = buildLaborByContract(contract.id);
  const laborDaily = buildLaborDaily(contract.id);
  const monthTrend = buildMonthLaborTrend(contract.id);
  const laborDays = laborTrades.reduce((s, t) => s + t.days, 0);
  const laborCost = laborTrades.reduce((s, t) => s + t.cost, 0);
  const laborWorkers = laborTrades.reduce((s, t) => s + t.workers, 0);
  const tradeTotalCost = laborCost || 1;

  const qi = getQualityByContract(contract.id);
  const openQi = qi.filter((q) => !q.closed);
  const closedQi = qi.filter((q) => q.closed);
  const closeRate = qi.length ? closedQi.length / qi.length : 0;

  const payFunnel = [
    { name: '申报', value: contract.costs.declaredAmount },
    { name: '审批', value: contract.costs.approvedDeclaredAmount },
    { name: '请款', value: contract.costs.requestAmount },
    { name: '实际付款', value: contract.costs.paidAmount },
  ];

  const occColor = occ.level === 'over' ? '#EA6668' : occ.level === 'warning' ? '#FAAD14' : '#52C41A';
  return (
    <Layout>
      <div className="space-y-4 pb-8">
        {/* 区1 头 */}
        <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-start gap-3 min-w-0">
              <button type="button" onClick={() => navigate('/project-sporadic/overview')} className="h-8 px-3 text-sm border rounded-md cursor-pointer hover:bg-slate-50 mt-0.5">
                <i className="ri-arrow-left-line mr-1" />返回
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg font-semibold text-steel-900">{contract.contractName}</h1>
                  <span className={`px-2 py-0.5 text-xs rounded ${st.cls}`}>{st.label}</span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${healthMeta.cls}`}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: healthMeta.color }} />
                    {healthMeta.label}
                  </span>
                </div>
                <p className="text-xs text-steel-400 mt-1">
                  {contract.contractNo} · {contract.supplierName} · {contract.year} · {contract.contractType}
                  · 负责人 {contract.manager} · 联系人 {contract.contactA}/{contract.contactB}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 区2 费用 KPI */}
        <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
          <h2 className="text-sm font-semibold text-steel-800 mb-3">合同费用 KPI</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
            {[
              { l: '需求计划金额', v: contract.costs.demandPlanAmount },
              { l: '合同签订金额', v: contract.costs.signedAmount },
              { l: '修正合同金额', v: contract.costs.revisedAmount, bold: true },
              { l: '实际结算金额', v: contract.costs.settlementAmount },
            ].map((c) => (
              <div key={c.l} className="rounded-lg border border-steel-100 bg-slate-50 px-3 py-2.5">
                <p className="text-[11px] text-steel-500">{c.l}</p>
                <p className={`tabular-nums mt-0.5 ${c.bold ? 'text-lg font-bold text-steel-900' : 'text-base font-semibold text-steel-800'}`}>
                  {formatWan(c.v)}
                </p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
            {[
              { l: '累计申报金额', v: contract.costs.declaredAmount },
              { l: '累计申报审批金额', v: contract.costs.approvedDeclaredAmount },
              { l: '累计请款金额', v: contract.costs.requestAmount },
              { l: '累计支付金额', v: contract.costs.paidAmount },
            ].map((c) => (
              <div key={c.l} className="rounded-lg border px-3 py-2.5" style={{ borderColor: '#cfe8f6', background: '#f3faff' }}>
                <p className="text-[11px] text-sky-600">{c.l}</p>
                <p className="text-base font-semibold text-sky-800 tabular-nums mt-0.5">{formatWan(c.v)}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-steel-200 p-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-steel-500">可用额度</span>
                <span className={`font-semibold tabular-nums ${avail < 0 ? 'text-red-600' : 'text-steel-800'}`}>{formatWan(avail)} 万</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, occ.ratio * 100)}%`, background: occColor }} />
              </div>
              <p className="text-[10px] text-steel-400 mt-1">占用 {pct(occ.ratio)}（修正 − Σ协议单修正）</p>
            </div>
            <div className="rounded-lg border border-steel-200 p-3">
              <p className="text-[11px] text-steel-500">支付比例</p>
              <p className="text-xl font-semibold tabular-nums mt-1" style={{ color: PRIMARY }}>{pct(payRatio)}</p>
              <p className="text-[10px] text-steel-400">累计支付 ÷ 修正合同额</p>
            </div>
            <div className="rounded-lg border border-steel-200 p-3">
              <p className="text-[11px] text-steel-500">结算偏差</p>
              <p className={`text-xl font-semibold tabular-nums mt-1 ${settleDiff != null && settleDiff > 0 ? 'text-red-600' : 'text-steel-800'}`}>
                {settleDiff == null ? '—' : pct(settleDiff)}
              </p>
              <p className="text-[10px] text-steel-400">(结算额 − 修正额) ÷ 修正额</p>
            </div>
          </div>
        </div>

        {/* 区3 协议单概览 + 部门统计 */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <Panel title="协议单总量与类型">
            <div className="h-40 relative">
              {typePie.length === 0 ? <Empty /> : (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={typePie} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={58}>
                        {typePie.map((d) => <Cell key={d.name} fill={d.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center"><p className="text-lg font-semibold">{agreements.length}</p><p className="text-[10px] text-steel-400">总量</p></div>
                  </div>
                </>
              )}
            </div>
          </Panel>
          <Panel title="协议单状态分布">
            <div className="flex items-center justify-end mb-1">
              <span className={`text-xs px-2 py-0.5 rounded ${delayTimes > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-steel-500'}`}>
                延期次数 {delayTimes}
              </span>
            </div>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusBar} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill={PRIMARY} radius={[4, 4, 0, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="按部门统计">
            <p className="text-[11px] text-steel-400 mb-2">各部门发起数量、占用费用与类型构成</p>
            {deptStats.length === 0 ? <Empty /> : (
              <div className="overflow-auto max-h-44">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr className="border-b border-steel-100">
                      <th className="px-2 py-1.5 text-left text-steel-500 font-medium">部门</th>
                      <th className="px-2 py-1.5 text-center text-steel-500 font-medium">数量</th>
                      <th className="px-2 py-1.5 text-right text-steel-500 font-medium">占用(万)</th>
                      <th className="px-2 py-1.5 text-center text-steel-500 font-medium">普通/抢修</th>
                      <th className="px-2 py-1.5 text-right text-steel-500 font-medium">普通/抢修费用</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deptStats.map((d) => (
                      <tr key={d.name} className="border-b border-steel-50">
                        <td className="px-2 py-1.5 text-steel-800 whitespace-nowrap">{d.name}</td>
                        <td className="px-2 py-1.5 text-center tabular-nums">{d.count}</td>
                        <td className="px-2 py-1.5 text-right tabular-nums">{formatWan(d.cost)}</td>
                        <td className="px-2 py-1.5 text-center tabular-nums">{d.normalCount}/{d.urgentCount}</td>
                        <td className="px-2 py-1.5 text-right tabular-nums whitespace-nowrap">{formatWan(d.normalCost)}/{formatWan(d.urgentCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        {deptStats.length > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Panel title="各部门协议单数量">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptStats} layout="vertical" margin={{ left: 8, right: 12 }}>
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="count" name="协议单数" fill={PRIMARY} radius={[0, 6, 6, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel title="各部门费用占用（按类型）">
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptStats} layout="vertical" margin={{ left: 8, right: 12 }}>
                    <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={72} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="normalCost" name="普通费用" stackId="c" fill={PRIMARY} barSize={14} />
                    <Bar dataKey="urgentCost" name="抢修费用" stackId="c" fill="#EA6668" radius={[0, 6, 6, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
          </div>
        )}

        {/* 区4 进度 */}
        <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
          <h2 className="text-sm font-semibold text-steel-800 mb-3">协议单进度执行</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <Mini label="完工率" value={pct(finishRate)} />
            <Mini label="WBS 任务完成率" value={pct(finishRate * 0.85 + 0.1)} />
            <Mini label="逾期任务数" value={String(overdueTasks)} danger={overdueTasks > 0} />
            <Mini label="协议单总量" value={String(agreements.length)} />
          </div>
          <div className="overflow-x-auto border border-steel-100 rounded-lg">
            <table className="w-full text-sm min-w-[960px]">
              <thead className="bg-slate-50">
                <tr className="border-b border-steel-100">
                  {['协议单号', '类型', '当前阶段', '计划开/完工', '实际开/完工', '工期偏差', '认价'].map((h) => (
                    <th key={h} className="px-3 py-2 text-xs text-steel-500 text-left whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agreements.map((a) => {
                  const d = delayDaysOf(a);
                  const sm = agreementExecStatusMap[a.status];
                  return (
                    <tr key={a.id} className="border-b border-steel-50 hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono text-xs">{a.agreementNo}</td>
                      <td className="px-3 py-2">{agreementTypeMap[a.type]}</td>
                      <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded text-xs ${sm.cls}`}>{sm.label}</span></td>
                      <td className="px-3 py-2 text-xs whitespace-nowrap">{a.planStart || '—'} ~ {a.planEnd || '—'}</td>
                      <td className="px-3 py-2 text-xs whitespace-nowrap">{a.actualStart || '—'} ~ {a.actualEnd || '—'}</td>
                      <td className={`px-3 py-2 tabular-nums ${d > 0 ? 'text-red-600 font-medium' : ''}`}>{d > 0 ? `+${d}` : 0}</td>
                      <td className="px-3 py-2">{a.priced ? '已认价' : '未认价'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 区5 延期清单 + 付款 */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-steel-200 overflow-hidden xl:col-span-1" style={{ borderRadius: 12 }}>
            <div className="px-4 py-2.5 border-b border-steel-100 bg-slate-50/80 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-steel-800">延期协议单清单</h3>
              <span className={`text-[11px] px-2 py-0.5 rounded ${delayedList.length ? 'bg-red-50 text-red-600' : 'text-steel-400'}`}>
                {delayedList.length} 条
              </span>
            </div>
            <div className="max-h-52 overflow-auto">
              {delayedList.length === 0 ? (
                <p className="px-4 py-10 text-center text-xs text-steel-400">暂无延期协议单</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr className="border-b border-steel-100">
                      <th className="px-2 py-1.5 text-xs text-left text-steel-500">单号</th>
                      <th className="px-2 py-1.5 text-xs text-left text-steel-500">部门</th>
                      <th className="px-2 py-1.5 text-xs text-center text-steel-500">超期</th>
                      <th className="px-2 py-1.5 text-xs text-left text-steel-500">责任人</th>
                    </tr>
                  </thead>
                  <tbody>
                    {delayedList.map((a) => (
                      <tr key={a.id} className="border-b border-steel-50">
                        <td className="px-2 py-1.5 font-mono text-xs">{a.agreementNo}</td>
                        <td className="px-2 py-1.5 text-xs whitespace-nowrap">{a.department}</td>
                        <td className="px-2 py-1.5 text-center text-red-600 font-medium tabular-nums">{a.delayDays}</td>
                        <td className="px-2 py-1.5 text-xs">{a.owner}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
          <Panel title="申报→审批→请款→实际付款">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={payFunnel}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" name="金额(万)" fill={PRIMARY} radius={[6, 6, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel title="按月付款趋势">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthTrend.map((m) => ({ month: m.month, paid: Number((m.cost * 8).toFixed(2)) }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="paid" name="付款(万)" stroke={PRIMARY} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        {/* 区6 用工 */}
        <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
          <h2 className="text-sm font-semibold text-steel-800 mb-3">零星用工</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <Mini label="总用工天数" value={`${laborDays} 天`} />
            <Mini label="累计施工人数" value={`${laborWorkers} 人次`} />
            <Mini label="用工总费用" value={`${formatWan(laborCost)} 万`} />
            <Mini label="日均用工天数" value={(laborDays / 30).toFixed(1)} />
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-4">
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={laborTrades.map((t) => ({ ...t, name: t.trade }))} layout="vertical" margin={{ left: 8 }}>
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="name" width={64} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="cost" name="费用(万)" fill="#FAAD14" radius={[0, 6, 6, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-auto max-h-48 border border-steel-100 rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr>
                    {['工种', '日单价', '天数', '人数', '费用', '占比'].map((h) => (
                      <th key={h} className="px-2 py-1.5 text-xs text-steel-500 text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {laborTrades.map((t) => (
                    <tr key={t.trade} className="border-t border-steel-50">
                      <td className="px-2 py-1.5">{t.trade}</td>
                      <td className="px-2 py-1.5 tabular-nums">{t.dayPrice}</td>
                      <td className="px-2 py-1.5 tabular-nums">{t.days}</td>
                      <td className="px-2 py-1.5 tabular-nums">{t.workers}</td>
                      <td className="px-2 py-1.5 tabular-nums">{formatWan(t.cost)}</td>
                      <td className="px-2 py-1.5 tabular-nums">{pct(t.cost / tradeTotalCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="overflow-auto max-h-40 border border-steel-100 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  {['用工日期', '工种', '施工人数', '用工天数', '费用(万)', '用工申请单'].map((h) => (
                    <th key={h} className="px-2 py-1.5 text-xs text-steel-500 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {laborDaily.slice(0, 12).map((r) => (
                  <tr key={r.id} className="border-t border-steel-50">
                    <td className="px-2 py-1.5">{r.date}</td>
                    <td className="px-2 py-1.5">{r.trade}</td>
                    <td className="px-2 py-1.5 tabular-nums">{r.workers}</td>
                    <td className="px-2 py-1.5 tabular-nums">{r.days}</td>
                    <td className="px-2 py-1.5 tabular-nums">{formatWan(r.cost)}</td>
                    <td className="px-2 py-1.5 font-mono text-xs">{r.applyNo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 区7 质量安全 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Panel title="检查与问题概览">
            <div className="grid grid-cols-2 gap-2 mb-3">
              <Mini label="检查次数" value={String(qi.length + 2)} />
              <Mini label="发现问题" value={String(qi.length)} />
              <Mini label="已闭环" value={String(closedQi.length)} />
              <Mini label="未闭环" value={String(openQi.length)} danger={openQi.length > 0} />
            </div>
            <p className="text-xs text-steel-500 mb-1">闭环率 {pct(closeRate)}</p>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${closeRate * 100}%` }} />
            </div>
          </Panel>
          <Panel title="未闭环问题清单">
            {openQi.length === 0 ? <Empty /> : (
              <ul className="divide-y divide-steel-100 max-h-40 overflow-auto">
                {openQi.map((q) => (
                  <li key={q.id} className="py-2">
                    <p className={`text-sm ${q.overdue ? 'text-red-600' : 'text-steel-800'}`}>{q.desc}</p>
                    <p className="text-[11px] text-steel-400">{q.agreementNo} · {q.owner} · {q.deadline}{q.overdue ? ' · 超期' : ''}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {/* 区8 协议单列表 */}
        <div className="bg-white rounded-xl border border-steel-200 overflow-hidden" style={{ borderRadius: 12 }}>
          <div className="px-4 py-3 border-b border-steel-100">
            <h2 className="text-sm font-semibold text-steel-800">协议单列表</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1100px] border-separate border-spacing-0">
              <thead>
                <tr className="bg-slate-50">
                  <th className="sticky left-0 z-20 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-steel-500 border-b border-r min-w-[120px]">编号</th>
                  <th className="sticky z-20 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-steel-500 border-b border-r min-w-[80px]" style={{ left: 120 }}>类型</th>
                  {['申报部门', '维修内容', '申报/修正/结算', '当前阶段', '计划~实际完工', '用工天数', '用工费用', '付款进度', '质量状态'].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-xs font-semibold text-steel-500 border-b whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {agreements.map((a) => {
                  const sm = agreementExecStatusMap[a.status];
                  const payP = a.revisedAmount > 0 ? a.paidAmount / a.revisedAmount : 0;
                  return (
                    <tr key={a.id} className="group hover:bg-sky-50/40">
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-sky-50 px-3 py-2.5 font-mono text-xs border-r">{a.agreementNo}</td>
                      <td className="sticky z-10 bg-white group-hover:bg-sky-50 px-3 py-2.5 text-sm border-r" style={{ left: 120 }}>{agreementTypeMap[a.type]}</td>
                      <td className="px-3 py-2.5 text-sm whitespace-nowrap">{a.department}</td>
                      <td className="px-3 py-2.5 text-sm max-w-[160px]"><span className="line-clamp-2">{a.content}</span></td>
                      <td className="px-3 py-2.5 text-xs tabular-nums whitespace-nowrap">{formatWan(a.declareAmount)} / {formatWan(a.revisedAmount)} / {formatWan(a.settlementAmount)}</td>
                      <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded text-xs ${sm.cls}`}>{sm.label}</span></td>
                      <td className="px-3 py-2.5 text-xs whitespace-nowrap">{a.planEnd || '—'} / {a.actualEnd || '—'}</td>
                      <td className="px-3 py-2.5 text-sm text-center tabular-nums">{a.laborDays}</td>
                      <td className="px-3 py-2.5 text-sm text-right tabular-nums">{formatWan(a.laborCost)}</td>
                      <td className="px-3 py-2.5 text-sm tabular-nums">{formatWan(a.requestAmount)}/{formatWan(a.paidAmount)} ({pct(payP)})</td>
                      <td className={`px-3 py-2.5 text-sm sticky right-0 z-10 bg-white group-hover:bg-sky-50 border-l ${a.hasOpenQuality ? 'text-red-600' : 'text-emerald-600'}`}>{a.hasOpenQuality ? '存在未闭环' : '正常'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-steel-200 p-4" style={{ borderRadius: 12 }}>
      <h3 className="text-sm font-semibold text-steel-800 mb-2">{title}</h3>
      {children}
    </div>
  );
}
function Mini({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className={`rounded-lg border px-3 py-2 ${danger ? 'border-red-200 bg-red-50' : 'border-steel-100 bg-slate-50'}`}>
      <p className={`text-[11px] ${danger ? 'text-red-600' : 'text-steel-500'}`}>{label}</p>
      <p className={`text-base font-semibold tabular-nums mt-0.5 ${danger ? 'text-red-600' : 'text-steel-800'}`}>{value}</p>
    </div>
  );
}
function Empty() {
  return <div className="h-full flex items-center justify-center text-xs text-steel-400">暂无数据</div>;
}
