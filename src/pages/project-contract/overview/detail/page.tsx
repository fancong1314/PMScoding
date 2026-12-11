import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocumentBasePath } from '@/pages/project-contract/document/useDocumentBasePath';
import Layout from '@/components/feature/Layout';
import {
  contractOverviewStatusMap,
  formatWan,
  getContractOverviewById,
} from '@/mocks/contractOverviewMocks';
import ContractStageStepper from '../components/ContractStageStepper';
import ContractOverviewDashboard from '../components/ContractOverviewDashboard';

export default function ContractOverviewDetailPage() {
  const navigate = useNavigate();
  const basePath = useDocumentBasePath();
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get('contractId') || searchParams.get('id') || '';
  const record = useMemo(() => getContractOverviewById(contractId), [contractId]);

  if (!record) {
    return (
      <Layout>
        <div className="bg-white rounded-lg border border-steel-200 p-10 text-center">
          <p className="text-sm text-steel-500 mb-4">未找到对应合同总览数据</p>
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md cursor-pointer hover:bg-slate-50"
          >
            返回合同资料
          </button>
        </div>
      </Layout>
    );
  }

  const statusMeta = contractOverviewStatusMap[record.status];
  const pendingPay = Math.max(0, record.costSummary.revisedAmount - record.costSummary.paidAmount);

  return (
    <Layout>
      <div className="space-y-4 pb-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => navigate(basePath)}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 text-steel-500 hover:bg-slate-50 cursor-pointer"
                title="返回合同资料"
              >
                <i className="ri-arrow-left-line" />
              </button>
              <h1 className="text-lg font-semibold text-steel-900 truncate">{record.contractName}</h1>
              <span className={`px-2 py-0.5 text-xs rounded-full ${statusMeta.cls}`}>{statusMeta.label}</span>
            </div>
            <p className="text-xs text-steel-400 mt-1 ml-10">
              合同编号 {record.contractNo}
              {` · 立项号 ${record.approvalNo}`}
              {` · ${record.businessType}`}
              {record.projectName ? ` · ${record.projectName}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="px-3 py-1.5 rounded-md bg-white border border-steel-200 text-xs text-steel-500">
              修正金额 <b className="text-sky-700 tabular-nums ml-1">{formatWan(record.costSummary.revisedAmount)}</b> 万
            </div>
            <div className="px-3 py-1.5 rounded-md bg-white border border-steel-200 text-xs text-steel-500">
              累计支付 <b className="text-emerald-700 tabular-nums ml-1">{formatWan(record.costSummary.paidAmount)}</b> 万
            </div>
            <div className="px-3 py-1.5 rounded-md bg-white border border-steel-200 text-xs text-steel-500">
              待支付 <b className="text-amber-700 tabular-nums ml-1">{formatWan(pendingPay)}</b> 万
            </div>
          </div>
        </div>

        <ContractStageStepper current={record.lifecycleStage} />

        <ContractOverviewDashboard record={record} />
      </div>
    </Layout>
  );
}
