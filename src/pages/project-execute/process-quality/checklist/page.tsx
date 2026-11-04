import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';

const TABS = [
  { key: 'concealed', label: '隐蔽工程' },
  { key: 'inspection-lot', label: '检验批' },
  { key: 'material-in', label: '物料进场' },
  { key: 'equipment-in', label: '设备进场' },
  { key: 'material-sample', label: '材料抽检' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

export default function ProcessQualityChecklistPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';
  const [activeTab, setActiveTab] = useState<TabKey>('concealed');

  const activeLabel = useMemo(
    () => TABS.find((t) => t.key === activeTab)?.label || '',
    [activeTab],
  );

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg font-semibold text-steel-900">质量控制清单</h1>
            <p className="text-xs text-steel-400 mt-0.5">
              {contractName || '—'}（{contractNo || contractId || '—'}）
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/project-execute/process-quality')}
            className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            返回合同列表
          </button>
        </div>

        <div className="flex items-center gap-1 border-b border-steel-200 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
                activeTab === tab.key
                  ? 'border-emerald-600 text-emerald-700 font-medium'
                  : 'border-transparent text-steel-500 hover:text-steel-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-dashed border-steel-200 bg-slate-50/70 px-6 py-16 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-white border border-steel-100 flex items-center justify-center">
            <i className="ri-tools-line text-xl text-steel-400" />
          </div>
          <p className="text-sm font-medium text-steel-700">{activeLabel}</p>
          <p className="text-sm text-steel-400 mt-2">功能建设中，本 TAB 内容后续提供。</p>
        </div>
      </div>
    </Layout>
  );
}
