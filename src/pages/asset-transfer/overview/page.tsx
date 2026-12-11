import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { assetCards, preOrders, projectName, settleOrders, transferProjects, wan, type TransferProject } from '@/mocks/assetTransferMocks';
import { DetailModal, GhostBtn, PageHead, StatusTag, WideTable, useToast } from '../components/ui';

export default function TransferOverviewPage() {
  const navigate = useNavigate();
  const { show, node } = useToast();
  const [kw, setKw] = useState('');
  const [stage, setStage] = useState('');
  const [view, setView] = useState<TransferProject | null>(null);
  const [fallback, setFallback] = useState(false);

  const stages = [...new Set(transferProjects.map((p) => p.stage))];
  const matched = useMemo(() => transferProjects.filter((p) => {
    if (kw && !`${p.id}${p.name}`.includes(kw)) return false;
    if (stage && p.stage !== stage) return false;
    return true;
  }), [kw, stage]);
  const rows = matched.length ? matched : transferProjects;

  const kpis = [
    { label: '在转固项目', value: transferProjects.length, unit: '个' },
    { label: '预转固申请', value: preOrders.length, unit: '单' },
    { label: '竣工决算', value: settleOrders.length, unit: '单' },
    { label: '资产卡片', value: assetCards.length, unit: '张' },
  ];

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead title="转固总览" desc="按项目查看验收后的转固阶段、暂估原值与决算审定情况" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white border border-steel-200 rounded-lg px-4 py-3">
              <div className="text-xs text-steel-400">{k.label}</div>
              <div className="mt-1 text-xl font-semibold text-steel-900">{k.value}<span className="text-xs font-normal text-steel-400 ml-1">{k.unit}</span></div>
            </div>
          ))}
        </div>
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3">
          <div className="text-sm font-semibold text-steel-800 mb-2">转固阶段分布</div>
          <div className="flex flex-wrap gap-2">
            {stages.map((s) => {
              const n = transferProjects.filter((p) => p.stage === s).length;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setStage(s); setFallback(false); }}
                  className={`px-3 py-1.5 text-xs rounded-full border cursor-pointer ${
                    stage === s ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-steel-600 border-steel-200'
                  }`}
                >
                  {s}
                  <span className="ml-1 text-steel-400">({n})</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex flex-wrap items-center gap-2">
          <input value={kw} onChange={(e) => { setKw(e.target.value); setFallback(false); }} placeholder="项目编号 / 名称" className="px-3 py-2 text-sm border border-steel-200 rounded-md w-56" />
          <select value={stage} onChange={(e) => { setStage(e.target.value); setFallback(false); }} className="px-3 py-2 text-sm border border-steel-200 rounded-md">
            <option value="">全部阶段</option>
            {stages.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到数据，已回退全部演示项目'); } }}>查询</button>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          headers={['项目编号', '项目名称', '项目类型', '归口部门', '验收日期', '当前阶段', '概算(万)', '操作']}
          rows={rows}
          renderCells={(row) => {
            const p = row as TransferProject;
            return [
              p.id,
              projectName(p.id),
              p.type,
              p.dept,
              p.accept,
              <StatusTag key="s" text={p.stage} />,
              wan(p.budget),
              <div key="op" className="inline-flex gap-1">
                <GhostBtn onClick={() => setView(p)}>详情</GhostBtn>
                <GhostBtn tone="sky" onClick={() => navigate(`/asset-transfer/cards/board?projectId=${p.id}`)}>资产卡片</GhostBtn>
              </div>,
            ];
          }}
        />
      </div>
      {view && (
        <DetailModal
          title="项目转固详情"
          onClose={() => setView(null)}
          pairs={[
            { label: '项目编号', value: view.id },
            { label: '项目名称', value: view.name },
            { label: '项目类型', value: view.type },
            { label: '归口部门', value: view.dept },
            { label: '验收日期', value: view.accept },
            { label: '当前阶段', value: view.stage },
            { label: '概算(万)', value: wan(view.budget) },
            { label: '卡片张数', value: String(assetCards.filter((c) => c.prj === view.id).length) },
          ]}
        />
      )}
      {node}
    </Layout>
  );
}
