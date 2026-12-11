import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { finalOrders, finalStatuses, projectName, wan, type FinalOrder } from '@/mocks/assetTransferMocks';
import { DetailModal, GhostBtn, PageHead, PrimaryBtn, SimpleFormModal, StatusTag, WideTable, useToast } from '../components/ui';

export default function FinalTransferPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState(finalOrders);
  const [st, setSt] = useState('');
  const [view, setView] = useState<FinalOrder | null>(null);
  const [adding, setAdding] = useState(false);
  const [fallback, setFallback] = useState(false);
  const matched = useMemo(() => rows.filter((r) => !st || r.st === st), [rows, st]);
  const list = matched.length ? matched : rows;

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead title="正式转固管理" desc="决算批复后按审定成本调整资产卡片，已计提折旧不追溯" extra={<PrimaryBtn onClick={() => setAdding(true)}>发起调卡</PrimaryBtn>} />
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex gap-2 items-center">
          <select value={st} onChange={(e) => { setSt(e.target.value); setFallback(false); }} className="px-3 py-2 text-sm border border-steel-200 rounded-md">
            <option value="">全部状态</option>
            {finalStatuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到数据，已回退全部调卡单'); } }}>查询</button>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          headers={['调卡单号', '项目', '来源决算单', '调卡单元', '暂估合计(万)', '调整后合计(万)', '差额(万)', '状态', 'BIP 回写', '操作']}
          rows={list}
          renderCells={(row) => {
            const r = row as FinalOrder;
            const diff = r.fin ? Math.round((r.fin - r.est) * 100) / 100 : null;
            return [r.id, projectName(r.prj), r.src, r.n, wan(r.est), r.fin ? wan(r.fin) : '—', diff == null ? '—' : wan(diff), <StatusTag key="s" text={r.st} />, r.back,
              <GhostBtn key="op" onClick={() => setView(r)}>详情</GhostBtn>];
          }}
        />
      </div>
      {view && <DetailModal title="正式转固详情" onClose={() => setView(null)} pairs={[
        { label: '调卡单号', value: view.id }, { label: '项目', value: projectName(view.prj) },
        { label: '来源决算', value: view.src }, { label: '调卡单元', value: String(view.n) },
        { label: '暂估合计(万)', value: wan(view.est) }, { label: '调整后合计(万)', value: wan(view.fin) },
        { label: '状态', value: view.st }, { label: 'BIP 回写', value: view.back },
      ]} />}
      {adding && <SimpleFormModal title="发起调卡" onClose={() => setAdding(false)} fields={[{ key: 'src', label: '来源决算单', required: true }]} onSubmit={(v) => {
        setRows((p) => [{ id: `ZG-NEW-${p.length + 1}`, prj: 'GC2026-018', src: v.src, n: 6, est: 1286, fin: 0, st: '草稿', back: '未回写' }, ...p]);
        setAdding(false);
        show('调卡单已保存');
      }} />}
      {node}
    </Layout>
  );
}
