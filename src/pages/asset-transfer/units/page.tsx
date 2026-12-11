import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { assetUnits, projectName, unitStatuses, wan, type AssetUnit } from '@/mocks/assetTransferMocks';
import { DetailModal, GhostBtn, PageHead, PrimaryBtn, SimpleFormModal, StatusTag, WideTable, useToast } from '../components/ui';

export default function AssetUnitPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState(assetUnits);
  const [kw, setKw] = useState('');
  const [st, setSt] = useState('');
  const [view, setView] = useState<AssetUnit | null>(null);
  const [adding, setAdding] = useState(false);
  const [fallback, setFallback] = useState(false);
  const matched = useMemo(() => rows.filter((r) => (!kw || `${r.id}${r.name}`.includes(kw)) && (!st || r.st === st)), [rows, kw, st]);
  const list = matched.length ? matched : rows;
  const valueOf = (r: AssetUnit) => r.fin ?? (r.direct + r.alloc);

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead
          title="资产单元管理"
          desc="按独立使用、独立折旧原则，对清册拆分或合并后形成建卡对象"
          extra={<PrimaryBtn onClick={() => setAdding(true)}><i className="ri-add-line mr-1" />新增单元</PrimaryBtn>}
        />
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex flex-wrap gap-2 items-center">
          <input value={kw} onChange={(e) => { setKw(e.target.value); setFallback(false); }} placeholder="单元编号 / 名称" className="px-3 py-2 text-sm border border-steel-200 rounded-md w-56" />
          <select value={st} onChange={(e) => { setSt(e.target.value); setFallback(false); }} className="px-3 py-2 text-sm border border-steel-200 rounded-md">
            <option value="">全部状态</option>
            {unitStatuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到数据，已回退全部演示单元'); } }}>查询</button>
          <GhostBtn tone="sky" onClick={() => show('已按所选清册生成待确认单元')}>拆分所选</GhostBtn>
          <GhostBtn onClick={() => show('合并需选择同一项目的两个以上单元')}>合并所选</GhostBtn>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          minWidth={1560}
          headers={['单元编号', '资产单元名称', '项目', '资产类别', '处理方式', '使用单位', '直接成本', '分摊待摊', '单元原值(万)', '状态', '操作']}
          rows={list}
          renderCells={(row) => {
            const r = row as AssetUnit;
            return [
              r.id, r.name, projectName(r.prj), r.cat, r.handle, r.dept, wan(r.direct), wan(r.alloc), wan(valueOf(r)),
              <StatusTag key="s" text={r.st} />,
              <div key="op" className="inline-flex gap-1">
                <GhostBtn onClick={() => setView(r)}>详情</GhostBtn>
                <GhostBtn tone="sky" onClick={() => { setRows((p) => p.map((x) => x.id === r.id ? { ...x, st: '已确认' } : x)); show('单元已确认'); }}>确认</GhostBtn>
              </div>,
            ];
          }}
        />
      </div>
      {view && (
        <DetailModal title="资产单元详情" onClose={() => setView(null)} pairs={[
          { label: '单元编号', value: view.id },
          { label: '单元名称', value: view.name },
          { label: '项目', value: projectName(view.prj) },
          { label: '资产类别', value: view.cat },
          { label: '规格型号', value: view.spec },
          { label: '数量', value: `${view.qty}${view.unit}` },
          { label: '处理方式', value: view.handle },
          { label: '来源清册', value: view.src },
          { label: '使用单位', value: view.dept },
          { label: '经济用途', value: view.ecoUse },
          { label: '折旧方法', value: `${view.dep} / ${view.years}年 / 残值率${view.rate}%` },
          { label: '存放地点', value: view.loc },
          { label: '直接成本(万)', value: wan(view.direct) },
          { label: '分摊待摊(万)', value: wan(view.alloc) },
          { label: '决算原值(万)', value: wan(view.fin) },
          { label: '说明', value: view.note || '—' },
          { label: '状态', value: view.st },
        ]} />
      )}
      {adding && (
        <SimpleFormModal
          title="新增资产单元"
          onClose={() => setAdding(false)}
          fields={[{ key: 'name', label: '单元名称', required: true, full: true }, { key: 'cat', label: '资产类别', required: true }, { key: 'dept', label: '使用单位', required: true }]}
          onSubmit={(v) => {
            setRows((p) => [{ id: `DY-NEW-${p.length + 1}`, prj: 'GC2026-018', name: v.name, cat: v.cat, spec: '—', qty: 1, unit: '套', handle: '新建', src: '—', dept: v.dept, ecoUse: '生产经营用', dep: '平均年限法', years: 10, rate: 5, direct: 0, alloc: 0, fin: null, st: '待确认', loc: '待明确', note: '' }, ...p]);
            setAdding(false);
            show('单元已新增，状态为待确认');
          }}
        />
      )}
      {node}
    </Layout>
  );
}
