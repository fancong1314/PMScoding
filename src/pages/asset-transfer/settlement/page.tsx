import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { projectName, settleOrders, settleStatuses, wan, type SettleOrder } from '@/mocks/assetTransferMocks';
import { DetailModal, GhostBtn, PageHead, PrimaryBtn, SimpleFormModal, StatusTag, WideTable, useToast } from '../components/ui';

export default function SettlementPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState(settleOrders);
  const [st, setSt] = useState('');
  const [view, setView] = useState<SettleOrder | null>(null);
  const [adding, setAdding] = useState(false);
  const [fallback, setFallback] = useState(false);
  const matched = useMemo(() => rows.filter((r) => !st || r.st === st), [rows, st]);
  const list = matched.length ? matched : rows;

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead title="竣工决算管理" desc="归集项目投资、核定交付资产价值，作为正式转固和核销在建工程的依据" extra={<PrimaryBtn onClick={() => setAdding(true)}>新建决算</PrimaryBtn>} />
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex gap-2 items-center">
          <select value={st} onChange={(e) => { setSt(e.target.value); setFallback(false); }} className="px-3 py-2 text-sm border border-steel-200 rounded-md">
            <option value="">全部编制状态</option>
            {settleStatuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到数据，已回退全部决算单'); } }}>查询</button>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          headers={['决算单号', '项目', '概算(万)', '暂估原值(万)', '决算审定(万)', '编制状态', '审计 / 批复', '编制人', '操作']}
          rows={list}
          renderCells={(row) => {
            const r = row as SettleOrder;
            const rate = r.budget ? `${Math.round((r.fin || r.est) / r.budget * 1000) / 10}%` : '—';
            return [r.id, projectName(r.prj), wan(r.budget), wan(r.est), r.fin ? wan(r.fin) : '—', <StatusTag key="s" text={r.st} />, `${r.audit}（执行 ${rate}）`, r.by,
              <GhostBtn key="op" onClick={() => setView(r)}>详情</GhostBtn>];
          }}
        />
      </div>
      {view && <DetailModal title="竣工决算详情" onClose={() => setView(null)} pairs={[
        { label: '决算单号', value: view.id }, { label: '项目', value: projectName(view.prj) },
        { label: '概算(万)', value: wan(view.budget) }, { label: '暂估原值(万)', value: wan(view.est) },
        { label: '决算审定(万)', value: wan(view.fin) }, { label: '编制状态', value: view.st },
        { label: '审计批复', value: view.audit }, { label: '编制人', value: view.by },
      ]} />}
      {adding && <SimpleFormModal title="新建竣工决算" onClose={() => setAdding(false)} fields={[{ key: 'name', label: '项目名称', required: true, full: true }]} onSubmit={() => {
        setRows((p) => [{ id: `JS-NEW-${p.length + 1}`, prj: 'GC2026-021', budget: 380, est: 318, fin: 0, st: '编制中', audit: '未提交', by: '财务部 覃会计' }, ...p]);
        setAdding(false);
        show('决算单已创建');
      }} />}
      {node}
    </Layout>
  );
}
