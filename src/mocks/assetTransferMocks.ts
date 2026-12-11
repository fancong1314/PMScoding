/** 工程项目转固管理 · 演示数据（贵港钢铁） */

export interface TransferProject {
  id: string;
  name: string;
  type: string;
  dept: string;
  accept: string;
  stage: string;
  budget: number;
}

export interface AssetBook {
  id: string;
  prj: string;
  contract: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  supplier: string;
  mfr: string;
  sn: string;
  attach: string;
  docs: string;
  loc: string;
  st: string;
}

export interface AssetUnit {
  id: string;
  prj: string;
  name: string;
  cat: string;
  spec: string;
  qty: number;
  unit: string;
  handle: string;
  src: string;
  dept: string;
  ecoUse: string;
  dep: string;
  years: number;
  rate: number;
  direct: number;
  alloc: number;
  fin: number | null;
  st: string;
  loc: string;
  note: string;
}

export interface PreOrder {
  id: string;
  prj: string;
  units: number;
  est: number;
  audit: string;
  node: string;
  push: string;
  by: string;
  date: string;
}

export interface SettleOrder {
  id: string;
  prj: string;
  budget: number;
  est: number;
  fin: number;
  st: string;
  audit: string;
  by: string;
}

export interface FinalOrder {
  id: string;
  prj: string;
  src: string;
  n: number;
  est: number;
  fin: number;
  st: string;
  back: string;
}

export interface AssetCard {
  code: string;
  name: string;
  cat: string;
  unit: string;
  prj: string;
  est: number;
  fin: number | null;
  start: string;
  periods: number;
  depPeriods: number;
  cardSt: '正式卡片' | '暂估卡片';
  spec: string;
  qty: number;
  uom: string;
  dept: string;
  supplier: string;
  keeper: string;
}

export const transferProjects: TransferProject[] = [
  { id: 'GC2026-018', name: '炼铁厂2#高炉除尘系统技改', type: '技改', dept: '设备工程部', accept: '2026-10-18', stage: '竣工决算', budget: 1500 },
  { id: 'GC2026-015', name: '烧结厂循环水泵站改造', type: '技改', dept: '设备工程部', accept: '2026-11-02', stage: '预转固', budget: 520 },
  { id: 'GC2026-021', name: '炼钢车间行车更新购置', type: '零固', dept: '炼钢厂', accept: '2026-11-20', stage: '待预转固', budget: 380 },
  { id: 'GC2026-022', name: '原料场抑尘网墙新建', type: '新建', dept: '原料场', accept: '2026-11-25', stage: '待预转固', budget: 260 },
  { id: 'GC2025-032', name: '轧钢加热炉节能改造', type: '技改', dept: '轧钢厂', accept: '2025-09-10', stage: '正式转固', budget: 1100 },
  { id: 'GC2025-027', name: '原料场皮带通廊修复', type: '大中修', dept: '原料场', accept: '2025-08-22', stage: '正式转固', budget: 330 },
];

export const assetBooks: AssetBook[] = [
  { id: 'QC-2026-031-01', prj: 'GC2026-018', contract: 'HT-2026-031 除尘器设备采购合同', name: '布袋除尘器本体', spec: 'FD-960㎡ 低压脉冲', qty: 1, unit: '套', supplier: '江苏中天环保科技', mfr: '江苏中天环保科技', sn: 'FD960-2026-001', attach: '滤袋、袋笼、喷吹系统、灰斗', docs: '合格证、说明书、材质单', loc: '炼铁厂2#高炉区', st: '已通过' },
  { id: 'QC-2026-031-02', prj: 'GC2026-018', contract: 'HT-2026-031 除尘器设备采购合同', name: '风机及电机组', spec: 'Y4-73 No.16D 630kW', qty: 1, unit: '套', supplier: '江苏中天环保科技', mfr: '上海应达风机', sn: 'Y473-16-2026-007', attach: '电机、联轴器、减振器、变频柜', docs: '合格证、说明书、动平衡报告', loc: '炼铁厂2#高炉区', st: '已通过' },
  { id: 'QC-2026-031-03', prj: 'GC2026-018', contract: 'AZ-2026-014 除尘管道安装合同', name: '除尘管道及支架', spec: 'φ1600 Q235B', qty: 1, unit: '批', supplier: '广西华安安装工程', mfr: '广西华安安装工程', sn: '—', attach: '支架、膨胀节、补偿器', docs: '材质单、焊缝检测报告', loc: '炼铁厂2#高炉区', st: '已通过' },
  { id: 'QC-2026-031-04', prj: 'GC2026-018', contract: 'JZ-2026-009 除尘基础土建合同', name: '设备基础及土建构筑物', spec: 'C30 钢筋混凝土', qty: 1, unit: '项', supplier: '广西华安安装工程', mfr: '—', sn: '—', attach: '设备基础、风机基础、检修平台', docs: '混凝土试块报告、隐蔽验收记录', loc: '炼铁厂2#高炉区', st: '已通过' },
  { id: 'QC-2026-015-01', prj: 'GC2026-015', contract: 'HT-2026-041 水泵采购合同', name: '循环水泵组', spec: 'KQSN350-M26 315kW', qty: 3, unit: '台', supplier: '长沙湘电凯士比', mfr: '长沙湘电凯士比', sn: 'KQSN-2026-11~13', attach: '电机、底座、联轴器', docs: '合格证、性能试验报告', loc: '烧结厂循环水泵站', st: '已通过' },
  { id: 'QC-2026-021-01', prj: 'GC2026-021', contract: 'HT-2026-052 行车采购合同', name: '桥式起重机 32/5t', spec: 'LH32/5t A5', qty: 1, unit: '台', supplier: '河南卫华起重', mfr: '河南卫华起重', sn: 'WH-2026-3201', attach: '电动葫芦、大车运行机构', docs: '合格证、特种设备制造许可', loc: '炼钢车间', st: '待审核' },
  { id: 'QC-2026-021-02', prj: 'GC2026-021', contract: 'HT-2026-052 行车采购合同', name: '轨道及供电滑触线', spec: 'QU70 120m', qty: 1, unit: '批', supplier: '河南卫华起重', mfr: '—', sn: '—', attach: '轨道压板、滑触线支架', docs: '材质单', loc: '炼钢车间', st: '草稿' },
  { id: 'QC-2026-022-01', prj: 'GC2026-022', contract: 'HT-2026-058 抑尘网墙施工合同', name: '抑尘网墙钢结构', spec: '高 18m 挡风板', qty: 1, unit: '项', supplier: '广西建工集团', mfr: '—', sn: '—', attach: '钢立柱、挡风板、基础', docs: '材质单、焊缝检测报告', loc: '原料场', st: '已驳回' },
];

export const assetUnits: AssetUnit[] = [
  { id: 'DY-2026-018-01', prj: 'GC2026-018', name: '布袋除尘器本体', cat: '机器设备', spec: 'FD-960㎡', qty: 1, unit: '套', handle: '保留', src: 'QC-2026-031-01', dept: '炼铁厂', ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 442, alloc: 38, fin: 498, st: '已确认', loc: '炼铁厂2#高炉区', note: '主机单元' },
  { id: 'DY-2026-018-02', prj: 'GC2026-018', name: '风机及电机组', cat: '机器设备', spec: 'Y4-73 No.16D', qty: 1, unit: '套', handle: '保留', src: 'QC-2026-031-02', dept: '炼铁厂', ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 240, alloc: 20, fin: 271, st: '已确认', loc: '炼铁厂2#高炉区', note: '电机并入主机' },
  { id: 'DY-2026-018-03', prj: 'GC2026-018', name: '除尘管道及支架', cat: '机器设备', spec: 'φ1600', qty: 1, unit: '批', handle: '合并', src: 'QC-2026-031-03', dept: '炼铁厂', ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 138, alloc: 12, fin: 158, st: '待确认', loc: '炼铁厂2#高炉区', note: '建议并入除尘器本体' },
  { id: 'DY-2026-018-04', prj: 'GC2026-018', name: '设备基础及土建构筑物', cat: '房屋及构筑物', spec: 'C30 钢筋混凝土', qty: 1, unit: '项', handle: '保留', src: 'QC-2026-031-04', dept: '炼铁厂', ecoUse: '生产经营用', dep: '平均年限法', years: 20, rate: 5, direct: 166, alloc: 14, fin: 186, st: '待确认', loc: '炼铁厂2#高炉区', note: '构筑物按 20 年' },
  { id: 'DY-2026-015-01', prj: 'GC2026-015', name: '循环水泵组', cat: '机器设备', spec: 'KQSN350-M26', qty: 3, unit: '台', handle: '新建', src: 'QC-2026-015-01', dept: '烧结厂', ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 402, alloc: 60.5, fin: null, st: '已锁定', loc: '烧结厂循环水泵站', note: '已推送暂估卡片' },
  { id: 'DY-2026-021-01', prj: 'GC2026-021', name: '桥式起重机 32/5t', cat: '机器设备', spec: 'LH32/5t A5', qty: 1, unit: '台', handle: '新建', src: 'QC-2026-021-01', dept: '炼钢厂', ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 318, alloc: 0, fin: null, st: '待确认', loc: '炼钢车间', note: '清册待审核' },
  { id: 'DY-2026-022-01', prj: 'GC2026-022', name: '抑尘网墙钢结构', cat: '房屋及构筑物', spec: '高 18m', qty: 1, unit: '项', handle: '新建', src: 'QC-2026-022-01', dept: '原料场', ecoUse: '生产经营用', dep: '平均年限法', years: 20, rate: 5, direct: 241, alloc: 0, fin: null, st: '已驳回', loc: '原料场', note: '清册已驳回，待重报' },
  { id: 'DY-2025-032-01', prj: 'GC2025-032', name: '加热炉炉体及燃烧系统', cat: '机器设备', spec: '步进梁式 180t/h', qty: 1, unit: '座', handle: '保留', src: 'QC-2025-032-01', dept: '轧钢厂', ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 450, alloc: 36.2, fin: 486.2, st: '已确认', loc: '轧钢厂加热炉跨', note: '已正式调卡' },
];

export const preOrders: PreOrder[] = [
  { id: 'YG-2026-0031', prj: 'GC2026-015', units: 1, est: 462.5, audit: '3/4', node: '财务资产岗审批', push: '已建卡', by: '设备工程部 梁工', date: '2026-11-05' },
  { id: 'YG-2026-0027', prj: 'GC2026-018', units: 6, est: 1286, audit: '4/4', node: '已推送 BIP', push: '已建卡', by: '设备工程部 梁工', date: '2026-10-22' },
  { id: 'YG-2026-0022', prj: 'GC2025-032', units: 4, est: 980, audit: '4/4', node: '已建卡（后已调卡）', push: '已建卡', by: '轧钢厂 陈工', date: '2025-09-15' },
  { id: 'YG-2026-0019', prj: 'GC2025-027', units: 2, est: 310, audit: '4/4', node: '已建卡（后已调卡）', push: '已建卡', by: '原料场 黄工', date: '2025-08-28' },
  { id: 'YG-2026-0038', prj: 'GC2026-021', units: 1, est: 318, audit: '0/4', node: '草稿', push: '未推送', by: '炼钢厂 张工', date: '2026-11-22' },
  { id: 'YG-2026-0036', prj: 'GC2026-022', units: 1, est: 241, audit: '1/4', node: '使用单位会审', push: '未推送', by: '原料场 黄工', date: '2026-11-26' },
];

export const settleOrders: SettleOrder[] = [
  { id: 'JS-2026-018', prj: 'GC2026-018', budget: 1500, est: 1286, fin: 1342, st: '编制中', audit: '未提交', by: '财务部 覃会计' },
  { id: 'JS-2026-015', prj: 'GC2026-015', budget: 520, est: 462.5, fin: 0, st: '审核中', audit: '审计所初审', by: '财务部 覃会计' },
  { id: 'JS-2025-032', prj: 'GC2025-032', budget: 1100, est: 980, fin: 1015.8, st: '已批复', audit: '已批复 贵钢财决〔2025〕88号', by: '财务部 覃会计' },
  { id: 'JS-2025-027', prj: 'GC2025-027', budget: 330, est: 310, fin: 298.4, st: '已批复', audit: '已批复 贵钢财决〔2025〕79号', by: '财务部 覃会计' },
  { id: 'JS-2026-021', prj: 'GC2026-021', budget: 380, est: 318, fin: 0, st: '已驳回', audit: '概算口径不一致，退回重编', by: '财务部 覃会计' },
];

export const finalOrders: FinalOrder[] = [
  { id: 'ZG-2025-0041', prj: 'GC2025-032', src: 'JS-2025-032', n: 4, est: 980, fin: 1015.8, st: '已调卡', back: '已回写 BIP-690108~111' },
  { id: 'ZG-2025-0037', prj: 'GC2025-027', src: 'JS-2025-027', n: 2, est: 310, fin: 298.4, st: '已调卡', back: '已回写 BIP-689021~022' },
  { id: 'ZG-2026-0012', prj: 'GC2026-018', src: 'JS-2026-018', n: 6, est: 1286, fin: 1342, st: '审批中', back: '待决算批复后回写' },
  { id: 'ZG-2026-0008', prj: 'GC2026-015', src: 'JS-2026-015', n: 1, est: 462.5, fin: 0, st: '草稿', back: '未回写' },
  { id: 'ZG-2025-0033', prj: 'GC2025-032', src: 'JS-2025-032', n: 1, est: 40, fin: 0, st: '已驳回', back: '差额说明不完整' },
];

export const assetCards: AssetCard[] = [
  { code: 'BIP-700231', name: '布袋除尘器本体', cat: '机器设备', unit: 'DY-2026-018-01', prj: 'GC2026-018', est: 480, fin: 498, start: '2026-10-25', periods: 120, depPeriods: 2, cardSt: '暂估卡片', spec: 'FD-960㎡', qty: 1, uom: '套', dept: '炼铁厂', supplier: '江苏中天环保科技', keeper: '陆德明' },
  { code: 'BIP-700232', name: '风机及电机组', cat: '机器设备', unit: 'DY-2026-018-02', prj: 'GC2026-018', est: 260, fin: 271, start: '2026-10-25', periods: 120, depPeriods: 2, cardSt: '暂估卡片', spec: 'Y4-73 No.16D', qty: 1, uom: '套', dept: '炼铁厂', supplier: '江苏中天环保科技', keeper: '陆德明' },
  { code: 'BIP-700233', name: '除尘管道及支架', cat: '机器设备', unit: 'DY-2026-018-03', prj: 'GC2026-018', est: 150, fin: 158, start: '2026-10-25', periods: 120, depPeriods: 2, cardSt: '暂估卡片', spec: 'φ1600', qty: 1, uom: '批', dept: '炼铁厂', supplier: '广西华安安装工程', keeper: '陆德明' },
  { code: 'BIP-700240', name: '检修平台钢结构', cat: '房屋及构筑物', unit: 'DY-2026-018-07', prj: 'GC2026-018', est: 42, fin: 45, start: '2026-09-01', periods: 240, depPeriods: 4, cardSt: '正式卡片', spec: '钢平台 80㎡', qty: 1, uom: '项', dept: '炼铁厂', supplier: '广西华安安装工程', keeper: '陆德明' },
  { code: 'BIP-700301', name: '循环水泵组', cat: '机器设备', unit: 'DY-2026-015-01', prj: 'GC2026-015', est: 462.5, fin: null, start: '2026-11-10', periods: 120, depPeriods: 1, cardSt: '暂估卡片', spec: 'KQSN350-M26', qty: 3, uom: '台', dept: '烧结厂', supplier: '长沙湘电凯士比', keeper: '周建国' },
  { code: 'BIP-700310', name: '泵站配电间', cat: '房屋及构筑物', unit: 'DY-2026-015-02', prj: 'GC2026-015', est: 36, fin: 38.2, start: '2026-08-01', periods: 240, depPeriods: 4, cardSt: '正式卡片', spec: '砖混 60㎡', qty: 1, uom: '项', dept: '烧结厂', supplier: '广西建工集团', keeper: '周建国' },
  { code: 'BIP-700401', name: '桥式起重机 32/5t', cat: '机器设备', unit: 'DY-2026-021-01', prj: 'GC2026-021', est: 318, fin: null, start: '2026-11-21', periods: 120, depPeriods: 0, cardSt: '暂估卡片', spec: 'LH32/5t A5', qty: 1, uom: '台', dept: '炼钢厂', supplier: '河南卫华起重', keeper: '张伟' },
  { code: 'BIP-700402', name: '行车轨道梁', cat: '房屋及构筑物', unit: 'DY-2026-021-02', prj: 'GC2026-021', est: 28, fin: 30, start: '2026-06-01', periods: 240, depPeriods: 6, cardSt: '正式卡片', spec: '混凝土梁', qty: 1, uom: '项', dept: '炼钢厂', supplier: '广西建工集团', keeper: '张伟' },
  { code: 'BIP-700501', name: '抑尘网墙钢结构', cat: '房屋及构筑物', unit: 'DY-2026-022-01', prj: 'GC2026-022', est: 241, fin: null, start: '2026-11-26', periods: 240, depPeriods: 0, cardSt: '暂估卡片', spec: '高 18m', qty: 1, uom: '项', dept: '原料场', supplier: '广西建工集团', keeper: '黄立群' },
  { code: 'BIP-700502', name: '抑尘网基础', cat: '房屋及构筑物', unit: 'DY-2026-022-02', prj: 'GC2026-022', est: 18, fin: 19.6, start: '2026-05-01', periods: 240, depPeriods: 7, cardSt: '正式卡片', spec: '独立基础', qty: 1, uom: '项', dept: '原料场', supplier: '广西建工集团', keeper: '黄立群' },
  { code: 'BIP-690108', name: '加热炉炉体及燃烧系统', cat: '机器设备', unit: 'DY-2025-032-01', prj: 'GC2025-032', est: 460, fin: 486.2, start: '2025-09-20', periods: 120, depPeriods: 15, cardSt: '正式卡片', spec: '步进梁式 180t/h', qty: 1, uom: '座', dept: '轧钢厂', supplier: '中冶京诚', keeper: '文志强' },
  { code: 'BIP-690109', name: '汽化冷却系统', cat: '机器设备', unit: 'DY-2025-032-02', prj: 'GC2025-032', est: 230, fin: 241.5, start: '2025-09-20', periods: 120, depPeriods: 15, cardSt: '正式卡片', spec: '汽包 15m³', qty: 1, uom: '套', dept: '轧钢厂', supplier: '中冶京诚', keeper: '文志强' },
  { code: 'BIP-690120', name: '加热炉仪表盘', cat: '电子设备', unit: 'DY-2025-032-05', prj: 'GC2025-032', est: 22, fin: null, start: '2026-11-01', periods: 36, depPeriods: 1, cardSt: '暂估卡片', spec: 'DCS 扩展柜', qty: 1, uom: '套', dept: '轧钢厂', supplier: '中冶京诚', keeper: '文志强' },
  { code: 'BIP-689021', name: '皮带通廊钢结构', cat: '房屋及构筑物', unit: 'DY-2025-027-01', prj: 'GC2025-027', est: 190, fin: 181.6, start: '2025-09-05', periods: 240, depPeriods: 15, cardSt: '正式卡片', spec: '跨度 24m 长 180m', qty: 1, uom: '项', dept: '原料场', supplier: '广西建工集团', keeper: '黄立群' },
  { code: 'BIP-689030', name: '通廊照明系统', cat: '电子设备', unit: 'DY-2025-027-03', prj: 'GC2025-027', est: 12, fin: null, start: '2026-10-12', periods: 36, depPeriods: 2, cardSt: '暂估卡片', spec: 'LED 线路', qty: 1, uom: '批', dept: '原料场', supplier: '广西建工集团', keeper: '黄立群' },
];

export function projectName(id: string) {
  return transferProjects.find((p) => p.id === id)?.name || id;
}

export function wan(n: number | null | undefined) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return n.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/** 原值：正式卡片取决算审定，暂估卡片取暂估原值 */
export function cardOriginal(c: AssetCard) {
  return c.cardSt === '正式卡片' && c.fin != null ? c.fin : c.est;
}

export function cardDep(c: AssetCard) {
  const origin = cardOriginal(c);
  const monthly = (origin * 0.95) / Math.max(1, c.periods);
  const acc = Math.round(monthly * c.depPeriods * 100) / 100;
  const net = Math.round((origin - acc) * 100) / 100;
  return { monthly: Math.round(monthly * 100) / 100, acc, net };
}

export const bookStatuses = ['草稿', '待审核', '已通过', '已驳回'];
export const unitStatuses = ['待确认', '已确认', '已锁定', '已驳回'];
export const settleStatuses = ['编制中', '审核中', '已批复', '已驳回'];
export const finalStatuses = ['草稿', '审批中', '已调卡', '已驳回'];
