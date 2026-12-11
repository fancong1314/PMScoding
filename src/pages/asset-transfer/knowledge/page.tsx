import { useState } from 'react';
import Layout from '@/components/feature/Layout';
import {
  knowledgeSections,
  LIFE_FLOW,
  TOPIC_CARDS,
  HOME_NOTE,
  type KbBlock,
  type KbTable,
} from '@/mocks/fixedAssetKnowledgeContent';

function KbTableView({ table }: { table: KbTable }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-steel-200">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-slate-50 text-steel-600">
            {table.heads.map((h) => (
              <th key={h} className="px-3 py-2 text-left font-medium whitespace-nowrap border-b border-steel-200">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i} className="border-b border-steel-100 last:border-0">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 text-steel-700 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
          {table.foot && (
            <tr className="bg-slate-50 font-medium text-steel-800">
              {table.foot.map((cell, j) => (
                <td key={j} className="px-3 py-2">
                  {cell}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function FlowStrip({ nodes }: { nodes: { title: string; desc: string }[] }) {
  return (
    <div className="flex flex-wrap items-stretch gap-2">
      {nodes.map((item, idx) => (
        <div key={`${item.title}-${idx}`} className="flex items-center gap-2 min-w-0">
          <div className="rounded-lg border border-steel-200 bg-slate-50 px-3 py-2.5 min-w-[120px]">
            <div className="text-xs text-emerald-600 font-semibold">{item.title}</div>
            <div className="text-xs text-steel-500 mt-1">{item.desc}</div>
          </div>
          {idx < nodes.length - 1 && (
            <i className="ri-arrow-right-s-line text-steel-300 text-lg hidden sm:inline" />
          )}
        </div>
      ))}
    </div>
  );
}

function SourceLine({ text }: { text: string }) {
  return <p className="text-xs text-steel-400 mt-2">来源：{text}</p>;
}

function BlockTitle({ icon, title }: { icon?: string; title: string }) {
  if (!title) return null;
  return (
    <h2 className="text-sm font-semibold text-steel-900 mb-2">
      {icon ? <span className="mr-1">{icon}</span> : null}
      {title}
    </h2>
  );
}

function renderBlock(block: KbBlock, key: number) {
  if (block.type === 'note') {
    return (
      <div
        key={key}
        className="rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-steel-700 leading-relaxed"
      >
        {block.text}
      </div>
    );
  }

  if (block.type === 'card') {
    return (
      <section key={key} className="bg-white rounded-lg border border-steel-200 p-5">
        <BlockTitle icon={block.icon} title={block.title} />
        {block.paragraphs?.map((p) => (
          <p key={p} className="text-sm text-steel-700 leading-relaxed mb-2 last:mb-0">
            {p}
          </p>
        ))}
        {block.list && (
          <ul className="mt-1 space-y-1.5">
            {block.list.map((item) => (
              <li key={item} className="text-sm text-steel-700 leading-relaxed pl-3 border-l-2 border-emerald-200">
                {item}
              </li>
            ))}
          </ul>
        )}
        {block.after && <p className="text-sm text-steel-700 leading-relaxed mt-2">{block.after}</p>}
        {block.source && <SourceLine text={block.source} />}
      </section>
    );
  }

  if (block.type === 'table') {
    return (
      <section key={key} className="bg-white rounded-lg border border-steel-200 p-5 space-y-3">
        <BlockTitle icon={block.icon} title={block.title} />
        {block.intro?.map((p) => (
          <p key={p} className="text-sm text-steel-700 leading-relaxed">
            {p}
          </p>
        ))}
        <KbTableView table={block.table} />
        {block.note && (
          <div className="rounded-md bg-sky-50 border border-sky-100 px-3 py-2 text-sm text-steel-700 leading-relaxed">
            {block.note}
          </div>
        )}
        {block.source && <SourceLine text={block.source} />}
      </section>
    );
  }

  if (block.type === 'flow') {
    return (
      <section key={key} className="bg-white rounded-lg border border-steel-200 p-5 space-y-3">
        <BlockTitle icon={block.icon} title={block.title} />
        {block.intro && <p className="text-sm text-steel-700 leading-relaxed">{block.intro}</p>}
        <FlowStrip nodes={block.nodes} />
        {block.after && <p className="text-sm text-steel-700 leading-relaxed">{block.after}</p>}
        {block.source && <SourceLine text={block.source} />}
      </section>
    );
  }

  if (block.type === 'relation') {
    return (
      <section key={key} className="bg-white rounded-lg border border-steel-200 p-5 space-y-3">
        <BlockTitle icon={block.icon} title={block.title} />
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          <div className="rounded-lg border border-steel-200 bg-slate-50 px-4 py-3 text-center text-sm text-steel-700 whitespace-pre-line min-w-[140px]">
            {block.left}
          </div>
          <div className="text-emerald-600 font-semibold text-sm">{block.mid}</div>
          <div className="rounded-lg border border-steel-200 bg-slate-50 px-4 py-3 text-center text-sm text-steel-700 whitespace-pre-line min-w-[140px]">
            {block.right}
          </div>
        </div>
        <p className="text-sm text-steel-700 leading-relaxed">{block.after}</p>
      </section>
    );
  }

  if (block.type === 'calc') {
    const firstTable = block.tables?.[0];
    const restTables = block.tables?.slice(1) || [];
    return (
      <section key={key} className="bg-white rounded-lg border border-steel-200 p-5 space-y-3">
        <BlockTitle icon={block.icon} title={block.title} />
        {block.intro && <p className="text-sm text-steel-700 leading-relaxed">{block.intro}</p>}
        {firstTable && <KbTableView table={firstTable} />}
        {block.steps.map((step) => (
          <div key={step.title} className="rounded-lg border border-steel-100 bg-slate-50 px-4 py-3">
            <div className="text-sm font-medium text-steel-800 mb-1.5">{step.title}</div>
            {step.lines.length > 0 && (
              <div className="space-y-1">
                {step.lines.map((line) => (
                  <p key={line} className="text-sm text-steel-700 font-mono leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))}
        {restTables.map((t, i) => (
          <KbTableView key={i} table={t} />
        ))}
        {block.balance && (
          <div className="rounded-md bg-emerald-50 border border-emerald-100 px-3 py-2 text-sm text-steel-700 leading-relaxed whitespace-pre-line">
            {block.balance}
          </div>
        )}
      </section>
    );
  }

  return null;
}

export default function FixedAssetKnowledgePage() {
  const [active, setActive] = useState(knowledgeSections[0].id);
  const current = knowledgeSections.find((s) => s.id === active) || knowledgeSections[0];
  const isHome = active === 'home';

  return (
    <Layout>
      <div className="space-y-3">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">固定资产知识库</h1>
          <p className="text-xs text-steel-400 mt-0.5">固资知识中心专题整合为页签，切换即可查看对应知识内容</p>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 px-2 overflow-x-auto">
          <div className="flex min-w-max">
            {knowledgeSections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(s.id)}
                className={`px-4 py-2.5 text-sm whitespace-nowrap cursor-pointer transition-colors ${
                  active === s.id
                    ? 'text-emerald-600 font-medium border-b-2 border-emerald-500'
                    : 'text-steel-500 hover:text-steel-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {isHome ? (
          <div className="space-y-3">
            <div className="bg-white rounded-lg border border-steel-200 p-5">
              <h2 className="text-sm font-semibold text-steel-900 mb-3">固定资产全生命周期一图看懂</h2>
              <FlowStrip nodes={LIFE_FLOW} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {TOPIC_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActive(card.id)}
                  className="text-left bg-white border border-steel-200 rounded-xl p-4 hover:border-emerald-300 hover:shadow-sm cursor-pointer transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                    <i className={`${card.icon} text-lg`} />
                  </div>
                  <div className="text-sm font-semibold text-steel-900">{card.title}</div>
                  <div className="text-xs text-steel-500 mt-1 leading-relaxed">{card.desc}</div>
                </button>
              ))}
            </div>

            <div className="bg-white rounded-lg border border-steel-200 px-4 py-3 text-xs text-steel-500 leading-relaxed">
              {HOME_NOTE}
            </div>
          </div>
        ) : (
          <div className="space-y-3">{current.blocks.map((b, i) => renderBlock(b, i))}</div>
        )}
      </div>
    </Layout>
  );
}
