import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { assetCards, cardDep, cardOriginal, projectName, transferProjects, wan, type AssetCard } from '@/mocks/assetTransferMocks';
import { DetailModal, StatusTag } from '../../components/ui';

const TABS = ['正式卡片', '暂估卡片'] as const;

export default function AssetCardBoardPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const projectId = params.get('projectId') || transferProjects[0].id;
  const project = transferProjects.find((p) => p.id === projectId);
  const mine = useMemo(() => assetCards.filter((c) => c.prj === projectId), [projectId]);
  const provisionalCount = mine.filter((c) => c.cardSt === '暂估卡片').length;
  const formalCount = mine.filter((c) => c.cardSt === '正式卡片').length;
  const [tab, setTab] = useState<(typeof TABS)[number]>('暂估卡片');
  const [view, setView] = useState<AssetCard | null>(null);

  useEffect(() => {
    setTab(provisionalCount > 0 ? '暂估卡片' : '正式卡片');
    setView(null);
  }, [projectId, provisionalCount]);

  const list = mine.filter((c) => c.cardSt === tab);

  return (
    <Layout>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg font-semibold text-steel-900">资产卡片</h1>
            <p className="text-xs text-steel-400 mt-0.5">{project ? `${project.id} · ${project.name}` : projectName(projectId)}</p>
          </div>
          <button type="button" onClick={() => navigate('/asset-transfer/cards')} className="px-3 py-1.5 text-sm border border-steel-200 rounded-md cursor-pointer">返回项目列表</button>
        </div>
        <div className="bg-white rounded-lg border border-steel-200 px-2 inline-flex">
          {TABS.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm cursor-pointer ${tab === t ? 'text-emerald-600 font-medium border-b-2 border-emerald-500' : 'text-steel-500'}`}>
              {t}
              <span className="ml-1 text-xs text-steel-400">({t === '正式卡片' ? formalCount : provisionalCount})</span>
            </button>
          ))}
        </div>
        {list.length === 0 ? (
          <div className="bg-amber-50 border border-amber-100 text-amber-700 text-sm rounded-lg px-4 py-6 text-center">本项目当前没有{tab}，已保留页签以便对照另一类卡片。</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {list.map((c) => {
              const dep = cardDep(c);
              return (
                <button key={c.code} type="button" onClick={() => setView(c)} className="text-left bg-white border border-steel-200 rounded-xl p-4 hover:border-emerald-300 hover:shadow-sm cursor-pointer">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-steel-900 truncate">{c.name}</div>
                      <div className="text-xs font-mono text-steel-400 mt-0.5">{c.code}</div>
                    </div>
                    <StatusTag text={c.cardSt} />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div><div className="text-steel-400">原值(万)</div><div className="font-medium text-steel-800 mt-0.5">{wan(cardOriginal(c))}</div></div>
                    <div><div className="text-steel-400">累计折旧</div><div className="font-medium text-steel-800 mt-0.5">{wan(dep.acc)}</div></div>
                    <div><div className="text-steel-400">净值</div><div className="font-medium text-emerald-700 mt-0.5">{wan(dep.net)}</div></div>
                  </div>
                  <div className="mt-3 text-xs text-steel-500 flex justify-between">
                    <span>{c.cat} · {c.dept}</span>
                    <span>{c.keeper}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {view && (
        <DetailModal title="资产卡片详情" onClose={() => setView(null)} pairs={[
          { label: '资产编码', value: view.code },
          { label: '资产名称', value: view.name },
          { label: '卡片状态', value: view.cardSt },
          { label: '资产类别', value: view.cat },
          { label: '规格型号', value: view.spec },
          { label: '数量', value: `${view.qty}${view.uom}` },
          { label: '使用单位', value: view.dept },
          { label: '保管人', value: view.keeper },
          { label: '供应商', value: view.supplier },
          { label: '对应单元', value: view.unit },
          { label: '开始使用日期', value: view.start },
          { label: '暂估原值(万)', value: wan(view.est) },
          { label: '决算原值(万)', value: wan(view.fin) },
          { label: '已提月数', value: `${view.depPeriods} / ${view.periods}` },
          { label: '月折旧(万)', value: wan(cardDep(view).monthly) },
          { label: '累计折旧(万)', value: wan(cardDep(view).acc) },
          { label: '净值(万)', value: wan(cardDep(view).net) },
        ]} />
      )}
    </Layout>
  );
}
