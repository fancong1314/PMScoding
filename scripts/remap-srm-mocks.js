const fs = require('fs');
const path = require('path');

const srm = path.join(__dirname, '../../SRMcoding/src/mocks');
const pms = path.join(__dirname, '../src/mocks');
const files = ['delays.ts', 'changes.ts', 'pricings.ts', 'handovers.ts', 'punchlists.ts', 'completions.ts'];

function transform(content) {
  let s = content;
  s = s.replace(/"C(\d{3})"/g, (_, n) => `"c-${n}"`);
  s = s.replace(/HT-2024-(\d{3})/g, 'HT-2026-$1');
  s = s.replace(/export function getDelaysByContract\(/g, 'export function getDelaysByContractId(');
  s = s.replace(/export function getChangesByContract\(/g, 'export function getChangesByContractId(');
  s = s.replace(/bg-amber-100/g, 'bg-amber-50');
  s = s.replace(/bg-blue-100/g, 'bg-blue-50');
  s = s.replace(/bg-emerald-100/g, 'bg-emerald-50');
  s = s.replace(/bg-red-100/g, 'bg-red-50');
  s = s.replace(/bg-sky-100/g, 'bg-sky-50');
  s = s.replace(/text-amber-600/g, 'text-amber-700');
  s = s.replace(/text-blue-600/g, 'text-blue-700');
  s = s.replace(/text-emerald-600/g, 'text-emerald-700');
  s = s.replace(/text-red-600/g, 'text-red-700');
  s = s.replace(/text-sky-600/g, 'text-sky-700');
  return s;
}

const tailGetters = {
  'changes.ts': `
export function getChangeApplication(id: string) {
  return changeApplications.find((c) => c.id === id);
}
`,
  'pricings.ts': `
export function getPricingApplication(id: string) {
  return pricingApplications.find((p) => p.id === id);
}

export function getPricingsByContractId(contractId: string) {
  return pricingApplications.filter((p) => p.contractId === contractId);
}
`,
  'handovers.ts': `
export function getHandoverApplication(id: string) {
  return handoverApplications.find((h) => h.id === id);
}

export function getHandoversByContractId(contractId: string) {
  return handoverApplications.filter((h) => h.contractId === contractId);
}
`,
  'punchlists.ts': `
export function getPunchlistsByContractId(contractId: string) {
  return punchlistItems.filter((p) => p.contractId === contractId);
}
`,
  'completions.ts': `
export function getCompletionApplication(id: string) {
  return completionApplications.find((c) => c.id === id);
}

export function getCompletionsByContractId(contractId: string) {
  return completionApplications.filter((c) => c.contractId === contractId);
}
`,
};

for (const f of files) {
  let s = transform(fs.readFileSync(path.join(srm, f), 'utf8'));
  const tail = tailGetters[f];
  if (tail) {
    const marker = tail.trim().split('\n')[0];
    if (!s.includes(marker)) {
      s = s.trimEnd() + '\n' + tail;
    }
  }
  fs.writeFileSync(path.join(pms, f), s);
  console.log('wrote', f);
}
