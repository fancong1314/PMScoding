import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocumentBasePath } from '../useDocumentBasePath';
import Layout from '@/components/feature/Layout';
import { getContractDocumentById, formatPercent } from '@/mocks/contractDocumentMocks';

const ratioFields = [
  { key: 'designPrepayRatio', label: '设计费预付款比例(%)' },
  { key: 'designWarrantyRatio', label: '设计费质保金比例(%)' },
  { key: 'jiananPrepayRatio', label: '建安费预付款比例(%)' },
  { key: 'jiananWarrantyRatio', label: '建安费质保金比例(%)' },
  { key: 'equipmentPrepayRatio', label: '设备费预付款比例(%)' },
  { key: 'equipmentWarrantyRatio', label: '设备质保金比例(%)' },
  { key: 'otherPrepayRatio', label: '其他预付款比例(%)' },
  { key: 'otherWarrantyRatio', label: '其他质保金比例(%)' },
  { key: 'acceptanceRatio', label: '承兑比例(%)' },
  { key: 'wireTransferRatio', label: '电汇比例(%)' },
] as const;

type RatioKey = (typeof ratioFields)[number]['key'];

export default function ContractDocumentPaymentRatioPage() {
  const navigate = useNavigate();
  const basePath = useDocumentBasePath();
  const [urlParams] = useSearchParams();
  const contractId = urlParams.get('contractId') || '';
  const contract = useMemo(() => getContractDocumentById(contractId), [contractId]);

  const [ratios, setRatios] = useState<Record<RatioKey, number>>(() => ({
    designPrepayRatio: contract?.designPrepayRatio ?? 0,
    designWarrantyRatio: contract?.designWarrantyRatio ?? 0,
    jiananPrepayRatio: contract?.jiananPrepayRatio ?? 0,
    jiananWarrantyRatio: contract?.jiananWarrantyRatio ?? 0,
    equipmentPrepayRatio: contract?.equipmentPrepayRatio ?? 0,
    equipmentWarrantyRatio: contract?.equipmentWarrantyRatio ?? 0,
    otherPrepayRatio: contract?.otherPrepayRatio ?? 0,
    otherWarrantyRatio: contract?.otherWarrantyRatio ?? 0,
    acceptanceRatio: contract?.acceptanceRatio ?? 0,
    wireTransferRatio: contract?.wireTransferRatio ?? 0,
  }));

  const [toast, setToast] = useState('');
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleChange = (field: RatioKey, value: number) => {
    setRatios((prev) => ({ ...prev, [field]: Math.max(0, Math.min(100, value)) }));
  };

  if (!contract) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-slate-500 mb-4">未找到合同信息</p>
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-4 py-2 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
          >
            返回列表
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-slate-200 p-5 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-lg font-semibold text-slate-800">修改付款比例</h1>
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-3 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
          >
            返回
          </button>
        </div>

        <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <div>立项号：{contract.approvalNo}</div>
          <div>合同编号：{contract.contractNo}</div>
          <div className="truncate">合同名称：{contract.contractName}</div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 rounded-full bg-amber-500" />
            <span className="text-sm font-semibold text-slate-800">付款比例修改</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {ratioFields.map((f) => (
              <div key={f.key} className="grid grid-cols-[160px_1fr] gap-3 items-center">
                <label className="text-sm text-slate-600 text-right">{f.label}</label>
                <input
                  type="number"
                  step="0.01"
                  value={ratios[f.key]}
                  onChange={(e) => handleChange(f.key, Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">
            当前承兑 {formatPercent(ratios.acceptanceRatio)}%，电汇 {formatPercent(ratios.wireTransferRatio)}%
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-6 py-2 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => showToast('付款比例保存成功')}
            className="px-6 py-2 text-sm text-white rounded-md cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}
          >
            保存
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
