/** 项目甲供材明细 — 演示数据 */

export type OwnerSupplyProjectStatus = '正常' | '暂停' | '终止';

export interface OwnerSupplyProject {
  id: string;
  projectName: string;
  /** 立项号 */
  approvalNo: string;
  reportUnit: string;
  projectType: string;
  managerName: string;
  managerPhone: string;
  /** 项目实际金额（万元） */
  actualAmountWan: number;
  /** 甲供材金额（万元） */
  ownerSupplyAmountWan: number;
  /** 设备费可用金额（万元） */
  equipmentAvailableWan: number;
  status: OwnerSupplyProjectStatus;
  /** 合同签订设备金额（元） */
  contractEquipSignedYuan: number;
  /** 合同修正设备金额（万元） */
  contractEquipRevisedWan: number;
  /** 甲供材占用总额（万元） */
  ownerSupplyOccupiedWan: number;
}

export type StockDirection = '出库' | '入库';

export interface OwnerSupplyMaterialLine {
  id: string;
  projectId: string;
  /** 合同名称 */
  contractName: string;
  /** 合同号 */
  contractNo: string;
  /** 领料单号 */
  requisitionNo: string;
  /** 物料编码 */
  materialCode: string;
  quantity: number;
  unit: string;
  /** 金额（元） */
  amountYuan: number;
  direction: StockDirection;
  factory: string;
  postingDate: string;
  requester: string;
  supplierName: string;
  storageLocationCode: string;
}

export const ownerSupplyProjectStatusMap: Record<
  OwnerSupplyProjectStatus,
  { label: string; color: string; bg: string }
> = {
  正常: { label: '正常', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  暂停: { label: '暂停', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  终止: { label: '终止', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export const OWNER_SUPPLY_AMOUNT_TIP =
  '甲供材金额为项目累计甲供材占用金额（万元），含已过账出库领料。';

export const ownerSupplyProjects: OwnerSupplyProject[] = [
  {
    id: 'osp-001',
    projectName: '道路改造',
    approvalNo: '2341234',
    reportUnit: '信息部',
    projectType: '技改-基础设施',
    managerName: '小明',
    managerPhone: '15691993333',
    actualAmountWan: 233.33,
    ownerSupplyAmountWan: 233.33,
    equipmentAvailableWan: 233.33,
    status: '暂停',
    contractEquipSignedYuan: 1123220,
    contractEquipRevisedWan: 1123.22,
    ownerSupplyOccupiedWan: 233.33,
  },
  {
    id: 'osp-002',
    projectName: '项目管理系统',
    approvalNo: '1234123',
    reportUnit: '信息部',
    projectType: '技改-基础设施',
    managerName: '小明',
    managerPhone: '15691993333',
    actualAmountWan: 233.33,
    ownerSupplyAmountWan: 233.33,
    equipmentAvailableWan: 233.33,
    status: '终止',
    contractEquipSignedYuan: 980000,
    contractEquipRevisedWan: 980.0,
    ownerSupplyOccupiedWan: 233.33,
  },
  {
    id: 'osp-003',
    projectName: '项目管理系统建设',
    approvalNo: '1234123',
    reportUnit: '信息部',
    projectType: '技改-基础设施',
    managerName: '小明',
    managerPhone: '15691993333',
    actualAmountWan: 233.33,
    ownerSupplyAmountWan: 233.33,
    equipmentAvailableWan: 233.33,
    status: '正常',
    contractEquipSignedYuan: 1500000,
    contractEquipRevisedWan: 1500.0,
    ownerSupplyOccupiedWan: 233.33,
  },
  {
    id: 'osp-004',
    projectName: '项目管理系统建设',
    approvalNo: '1234123',
    reportUnit: '信息部',
    projectType: '技改-基础设施',
    managerName: '小明',
    managerPhone: '15691993333',
    actualAmountWan: 233.33,
    ownerSupplyAmountWan: 233.33,
    equipmentAvailableWan: -233.33,
    status: '正常',
    contractEquipSignedYuan: 1123.22,
    contractEquipRevisedWan: 1123.22,
    ownerSupplyOccupiedWan: 1221.22,
  },
  {
    id: 'osp-005',
    projectName: '高炉本体耐材砌筑工程',
    approvalNo: 'LX-2026-1001',
    reportUnit: '炼铁事业部',
    projectType: '技改-工艺改造',
    managerName: '张明远',
    managerPhone: '13800138001',
    actualAmountWan: 2646.0,
    ownerSupplyAmountWan: 856.5,
    equipmentAvailableWan: 120.8,
    status: '正常',
    contractEquipSignedYuan: 8565000,
    contractEquipRevisedWan: 880.0,
    ownerSupplyOccupiedWan: 759.2,
  },
  {
    id: 'osp-006',
    projectName: '转炉除尘系统改造',
    approvalNo: 'LX-2026-1008',
    reportUnit: '炼钢事业部',
    projectType: '技改-环保改造',
    managerName: '李建国',
    managerPhone: '13900139008',
    actualAmountWan: 1820.5,
    ownerSupplyAmountWan: 420.0,
    equipmentAvailableWan: -15.6,
    status: '暂停',
    contractEquipSignedYuan: 4200000,
    contractEquipRevisedWan: 405.0,
    ownerSupplyOccupiedWan: 420.6,
  },
  {
    id: 'osp-007',
    projectName: '热轧产线智能化升级',
    approvalNo: 'LX-2026-1015',
    reportUnit: '轧钢事业部',
    projectType: '技改-智能化改造',
    managerName: '王芳',
    managerPhone: '13700137015',
    actualAmountWan: 3560.0,
    ownerSupplyAmountWan: 980.25,
    equipmentAvailableWan: 210.0,
    status: '正常',
    contractEquipSignedYuan: 9802500,
    contractEquipRevisedWan: 990.0,
    ownerSupplyOccupiedWan: 780.0,
  },
  {
    id: 'osp-008',
    projectName: '余热发电配套工程',
    approvalNo: 'LX-2025-0888',
    reportUnit: '能源事业部',
    projectType: '技改-节能改造',
    managerName: '赵强',
    managerPhone: '13600136088',
    actualAmountWan: 1288.6,
    ownerSupplyAmountWan: 310.4,
    equipmentAvailableWan: 0,
    status: '终止',
    contractEquipSignedYuan: 3104000,
    contractEquipRevisedWan: 310.4,
    ownerSupplyOccupiedWan: 310.4,
  },
];

const materialNames = [
  { code: 'M-耐材-001', unit: '吨', supplier: '鞍山耐火材料有限公司' },
  { code: 'M-钢材-002', unit: '吨', supplier: '南京钢铁股份有限公司' },
  { code: 'M-电缆-003', unit: '米', supplier: '远东电缆有限公司' },
  { code: 'M-阀门-004', unit: '个', supplier: '苏州阀门集团' },
  { code: 'M-泵-005', unit: '台', supplier: '沈阳水泵厂' },
  { code: 'M-水泥-006', unit: '吨', supplier: '海螺水泥股份有限公司' },
  { code: 'M-电缆桥架-007', unit: '米', supplier: '江苏华鹏集团' },
  { code: 'M-保温棉-008', unit: '立方米', supplier: '欧文斯科宁中国' },
];

const factories = ['贵港钢铁一厂', '贵港钢铁二厂', '原料总库', '机电仓库'];
const requesters = ['刘领料', '陈仓管', '周工', '孙技师', '吴班长'];
const locations = ['A-01-01', 'B-02-03', 'C-11-08', 'D-05-12', 'E-03-06'];
const contractSuffixes = ['施工总承包合同', '设备供货合同', '安装工程合同'];

function buildMaterialLines(): OwnerSupplyMaterialLine[] {
  const lines: OwnerSupplyMaterialLine[] = [];
  let seq = 1;
  ownerSupplyProjects.forEach((p, pi) => {
    const count = pi === 3 ? 48 : 12 + (pi % 5) * 3;
    for (let i = 0; i < count; i++) {
      const m = materialNames[(pi + i) % materialNames.length];
      const direction: StockDirection = i % 5 === 0 ? '入库' : '出库';
      const qty = 1 + ((i * 3 + pi) % 20);
      const amount = Number((qty * (1200 + ((i * 173) % 8000))).toFixed(2));
      const day = String(1 + ((i + pi) % 28)).padStart(2, '0');
      const month = String(1 + ((i + pi) % 9)).padStart(2, '0');
      const contractIdx = (pi + Math.floor(i / 4)) % contractSuffixes.length;
      const contractNo = `HT-2026-${p.approvalNo.slice(-4)}-${String(contractIdx + 1).padStart(2, '0')}`;
      const contractName = `${p.projectName}${contractSuffixes[contractIdx]}`;
      lines.push({
        id: `osl-${String(seq).padStart(4, '0')}`,
        projectId: p.id,
        contractName,
        contractNo,
        requisitionNo: `LL-${p.approvalNo.slice(-4)}-${String(1000 + i).padStart(4, '0')}`,
        materialCode: m.code,
        quantity: qty,
        unit: m.unit,
        amountYuan: amount,
        direction,
        factory: factories[(pi + i) % factories.length],
        postingDate: `2026-${month}-${day}`,
        requester: requesters[(pi + i) % requesters.length],
        supplierName: m.supplier,
        storageLocationCode: locations[(pi + i) % locations.length],
      });
      seq += 1;
    }
  });
  return lines;
}

export const ownerSupplyMaterialLines = buildMaterialLines();

export function getOwnerSupplyProjectById(id: string) {
  return ownerSupplyProjects.find((p) => p.id === id);
}

export function getOwnerSupplyMaterialsByProjectId(projectId: string) {
  return ownerSupplyMaterialLines.filter((l) => l.projectId === projectId);
}

export function formatWan(n: number, digits = 2) {
  return n.toLocaleString('zh-CN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatYuan(n: number) {
  return n.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
