import {
  contractDocuments,
  isSupervisorContract,
  type ContractDocument,
} from './contractDocumentMocks';

export interface SupervisorContractLink {
  contractId: string;
  linkedSupervisorContractId: string;
  linkedSupervisorContractName: string;
  supervisorManagerName: string;
  supervisorManagerPhone: string;
}

const STORAGE_KEY = 'pms_supervisor_contract_links_v2';

const seedLinks: SupervisorContractLink[] = [
  {
    contractId: 'cd-001',
    linkedSupervisorContractId: 'cd-sup-001',
    linkedSupervisorContractName: '高炉大修工程监理合同',
    supervisorManagerName: '周监理',
    supervisorManagerPhone: '13800001101',
  },
  {
    contractId: 'cd-002',
    linkedSupervisorContractId: 'cd-sup-002',
    linkedSupervisorContractName: '转炉改造工程监理合同',
    supervisorManagerName: '李监理',
    supervisorManagerPhone: '13800001102',
  },
  {
    contractId: 'cd-003',
    linkedSupervisorContractId: 'cd-sup-003',
    linkedSupervisorContractName: '轧钢产线升级监理合同',
    supervisorManagerName: '陈监理',
    supervisorManagerPhone: '13800001103',
  },
  {
    contractId: 'cd-005',
    linkedSupervisorContractId: 'cd-sup-004',
    linkedSupervisorContractName: '原料场智能化监理合同',
    supervisorManagerName: '吴监理',
    supervisorManagerPhone: '13800001104',
  },
  {
    contractId: 'cd-006',
    linkedSupervisorContractId: '',
    linkedSupervisorContractName: '',
    supervisorManagerName: '',
    supervisorManagerPhone: '',
  },
  {
    contractId: 'cd-007',
    linkedSupervisorContractId: 'cd-sup-006',
    linkedSupervisorContractName: '余热发电工程监理合同',
    supervisorManagerName: '韩监理',
    supervisorManagerPhone: '13800001106',
  },
  {
    contractId: 'cd-011',
    linkedSupervisorContractId: '',
    linkedSupervisorContractName: '',
    supervisorManagerName: '待指定',
    supervisorManagerPhone: '',
  },
  {
    contractId: 'cd-013',
    linkedSupervisorContractId: '',
    linkedSupervisorContractName: '',
    supervisorManagerName: '',
    supervisorManagerPhone: '13900002200',
  },
];

function loadLinks(): SupervisorContractLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SupervisorContractLink[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedLinks));
  return [...seedLinks];
}

function saveLinks(links: SupervisorContractLink[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

export function getNonSupervisorContracts(): ContractDocument[] {
  return contractDocuments.filter((c) => !isSupervisorContract(c));
}

export function getSupervisorContractsByProject(approvalNo: string): ContractDocument[] {
  return contractDocuments.filter(
    (c) => isSupervisorContract(c) && c.approvalNo === approvalNo,
  );
}

export function getAllSupervisorContracts(): ContractDocument[] {
  return contractDocuments.filter((c) => isSupervisorContract(c));
}

export function getSupervisorLinkMap(): Record<string, SupervisorContractLink> {
  const links = loadLinks();
  const map: Record<string, SupervisorContractLink> = {};
  links.forEach((l) => {
    map[l.contractId] = l;
  });
  return map;
}

export function upsertSupervisorLink(patch: SupervisorContractLink) {
  const links = loadLinks();
  const idx = links.findIndex((l) => l.contractId === patch.contractId);
  if (idx >= 0) {
    links[idx] = { ...links[idx], ...patch };
  } else {
    links.push(patch);
  }
  saveLinks(links);
  return links;
}

export function getOrCreateLink(contractId: string): SupervisorContractLink {
  const map = getSupervisorLinkMap();
  if (map[contractId]) return map[contractId];
  return {
    contractId,
    linkedSupervisorContractId: '',
    linkedSupervisorContractName: '',
    supervisorManagerName: '',
    supervisorManagerPhone: '',
  };
}
