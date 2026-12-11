import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { preOrders, projectName, wan, type PreOrder } from '@/mocks/assetTransferMocks';
import { DetailModal, GhostBtn, PageHead, PrimaryBtn, SimpleFormModal, StatusTag, WideTable, useToast } from '../components/ui';

export default function PreTransferPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState(preOrders);
  const [kw, setKw] = useState('');
  const [view, setView] = useState<PreOrder | null>(null);
  const [adding, setAdding] = useState(false);
  const [fallback, setFallback] = useState(false);
  const matched = useMemo(() => rows.filter((r) => !kw || `${r.id}${projectName(r.prj)}`.includes(kw)), [rows, kw]);
  const list = matched.length ? matched : rows;

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead title="预转固管理" desc="达到预定可使用状态后，按估计价值发起暂估建卡，次月起计提折旧" extra={<PrimaryBtn onClick={() => setAdding(true)}>发起预转固</PrimaryBtn>} />
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex gap-2 items-center">
          <input value={kw} onChange={(e) => { setKw(e.target.value); setFallback(false); }} placeholder="申请单号 / 项目" className="px-3 py-2 text-sm border border-steel-200 rounded-md w-64" />
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到数据，已回退全部预转固申请'); } }}>查询</button>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          headers={['申请单号', '项目', '单元数', '暂估原值(万)', '会审进度', '当前节点', 'BIP 推送', '发起人 / 日期', '操作']}
          rows={list}
          renderCells={(row) => {
            const r = row as PreOrder;
            return [
              r.id, projectName(r.prj), r.units, wan(r.est), r.audit,
              <StatusTag key="n" text={r.node} />, r.push, `${r.by} ${r.date}`,
              <div key="op" className="inline-flex gap-1">
                <GhostBtn onClick={() => setView(r)}>详情</GhostBtn>
                <GhostBtn tone="sky" onClick={() => show(r.push === '已建卡' ? '该单已建卡' : '已提交下一会审节点')}>送审</GhostBtn>
              </div>,
            ];
          }}
        />
      </div>
      {view && <DetailModal title="预转固申请详情" onClose={() => setView(null)} pairs={[
        { label: '申请单号', value: view.id }, { label: '项目', value: projectName(view.prj) },
        { label: '单元数', value: String(view.units) }, { label: '暂估原值(万)', value: wan(view.est) },
        { label: '会审进度', value: view.audit }, { label: '当前节点', value: view.node },
        { label: 'BIP 推送', value: view.push }, { label: '发起人', value: view.by }, { label: '发起日期', value: view.date },
      ]} />}
      {adding && (
        <SimpleFormModal title="发起预转固" onClose={() => setAdding(false)} fields={[{ key: 'prj', label: '项目名称', required: true, full: true }, { key: 'est', label: '暂估原值(万)', required: true }]} onSubmit={(v) => {
          setRows((p) => [{ id: `YG-NEW-${p.length + 1}`, prj: 'GC2026-021', units: 1, est: Number(v.est) || 0, audit: '0/4', node: '草稿', push: '未推送', by: '当前用户', date: '2026-12-09' }, ...p]);
          setAdding(false);
          show('预转固申请已保存');
        }} />
      )}
      {node}
    </Layout>
  );
}
