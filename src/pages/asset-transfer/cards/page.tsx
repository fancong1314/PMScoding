import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { assetCards, transferProjects, type TransferProject } from '@/mocks/assetTransferMocks';
import { GhostBtn, PageHead, StatusTag, WideTable, useToast } from '../components/ui';

export default function AssetCardProjectPage() {
  const navigate = useNavigate();
  const { show, node } = useToast();
  const [kw, setKw] = useState('');
  const [fallback, setFallback] = useState(false);
  const matched = useMemo(() => transferProjects.filter((p) => !kw || `${p.id}${p.name}`.includes(kw)), [kw]);
  const rows = matched.length ? matched : transferProjects;

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead title="资产卡片管理" desc="先按项目进入，再以卡片查看正式卡片与暂估卡片" />
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex gap-2 items-center">
          <input value={kw} onChange={(e) => { setKw(e.target.value); setFallback(false); }} placeholder="项目编号 / 名称" className="px-3 py-2 text-sm border border-steel-200 rounded-md w-64" />
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到项目，已回退全部演示项目'); } }}>查询</button>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          headers={['项目编号', '项目名称', '项目类型', '归口部门', '当前阶段', '暂估卡片', '正式卡片', '操作']}
          rows={rows}
          renderCells={(row) => {
            const p = row as TransferProject;
            const mine = assetCards.filter((c) => c.prj === p.id);
            return [
              p.id, p.name, p.type, p.dept, <StatusTag key="s" text={p.stage} />,
              mine.filter((c) => c.cardSt === '暂估卡片').length,
              mine.filter((c) => c.cardSt === '正式卡片').length,
              <GhostBtn key="op" tone="sky" onClick={() => navigate(`/asset-transfer/cards/board?projectId=${p.id}`)}>进入卡片</GhostBtn>,
            ];
          }}
        />
      </div>
      {node}
    </Layout>
  );
}
