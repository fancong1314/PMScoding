import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { assetBooks, bookStatuses, projectName, type AssetBook } from '@/mocks/assetTransferMocks';
import { DetailModal, GhostBtn, PageHead, PrimaryBtn, SimpleFormModal, StatusTag, WideTable, useToast } from '../components/ui';

export default function AssetInventoryPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState(assetBooks);
  const [kw, setKw] = useState('');
  const [st, setSt] = useState('');
  const [view, setView] = useState<AssetBook | null>(null);
  const [adding, setAdding] = useState(false);
  const [fallback, setFallback] = useState(false);
  const matched = useMemo(() => rows.filter((r) => {
    if (kw && !`${r.id}${r.name}${r.supplier}`.includes(kw)) return false;
    if (st && r.st !== st) return false;
    return true;
  }), [rows, kw, st]);
  const list = matched.length ? matched : rows;

  return (
    <Layout>
      <div className="space-y-3">
        <PageHead
          title="供应商资产清册"
          desc="供应商按合同交付范围填报实物清单，甲方核对后作为拆分资产单元的输入"
          extra={<PrimaryBtn onClick={() => setAdding(true)}><i className="ri-add-line mr-1" />新增清册</PrimaryBtn>}
        />
        <div className="bg-white border border-steel-200 rounded-lg px-4 py-3 flex flex-wrap gap-2 items-center">
          <input value={kw} onChange={(e) => { setKw(e.target.value); setFallback(false); }} placeholder="编号 / 名称 / 供应商" className="px-3 py-2 text-sm border border-steel-200 rounded-md w-64" />
          <select value={st} onChange={(e) => { setSt(e.target.value); setFallback(false); }} className="px-3 py-2 text-sm border border-steel-200 rounded-md">
            <option value="">全部状态</option>
            {bookStatuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="button" className="px-4 py-2 text-sm text-white rounded-md cursor-pointer" style={{ background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' }} onClick={() => { if (!matched.length) { setFallback(true); show('未匹配到数据，已回退本列表全部演示数据'); } }}>查询</button>
          {fallback && <span className="text-xs text-amber-600">查询无匹配，已回退全部演示数据</span>}
        </div>
        <WideTable
          minWidth={1480}
          headers={['清册编号', '项目', '来源合同', '实物名称', '规格型号', '数量', '供应商', '状态', '操作']}
          rows={list}
          renderCells={(row) => {
            const r = row as AssetBook;
            return [
              r.id,
              projectName(r.prj),
              r.contract,
              r.name,
              r.spec,
              `${r.qty}${r.unit}`,
              r.supplier,
              <StatusTag key="s" text={r.st} />,
              <div key="op" className="inline-flex gap-1">
                <GhostBtn onClick={() => setView(r)}>详情</GhostBtn>
                <GhostBtn tone="sky" onClick={() => show('已提交审核')}>提交审核</GhostBtn>
                <GhostBtn tone="red" onClick={() => { setRows((p) => p.filter((x) => x.id !== r.id)); show('已删除'); }}>删除</GhostBtn>
              </div>,
            ];
          }}
        />
      </div>
      {view && (
        <DetailModal title="清册详情" onClose={() => setView(null)} pairs={[
          { label: '清册编号', value: view.id },
          { label: '项目', value: `${view.prj} ${projectName(view.prj)}` },
          { label: '来源合同', value: view.contract },
          { label: '实物名称', value: view.name },
          { label: '规格型号', value: view.spec },
          { label: '数量', value: `${view.qty}${view.unit}` },
          { label: '供应商', value: view.supplier },
          { label: '制造商', value: view.mfr },
          { label: '出厂编号', value: view.sn },
          { label: '存放地点', value: view.loc },
          { label: '附属设备', value: view.attach },
          { label: '随机资料', value: view.docs },
          { label: '状态', value: view.st },
        ]} />
      )}
      {adding && (
        <SimpleFormModal
          title="新增清册"
          onClose={() => setAdding(false)}
          fields={[
            { key: 'name', label: '实物名称', required: true, full: true },
            { key: 'spec', label: '规格型号', required: true },
            { key: 'supplier', label: '供应商', required: true },
            { key: 'contract', label: '来源合同', required: true, full: true },
          ]}
          onSubmit={(v) => {
            setRows((p) => [{ id: `QC-NEW-${p.length + 1}`, prj: 'GC2026-018', contract: v.contract, name: v.name, spec: v.spec, qty: 1, unit: '套', supplier: v.supplier, mfr: v.supplier, sn: '—', attach: '—', docs: '—', loc: '待明确', st: '草稿' }, ...p]);
            setAdding(false);
            show('清册已保存为草稿');
          }}
        />
      )}
      {node}
    </Layout>
  );
}
