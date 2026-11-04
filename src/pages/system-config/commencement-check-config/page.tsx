import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import {
  createEmptyCheckItem,
  getCommencementCheckConfigs,
  getContractTypeStats,
  saveCommencementCheckForTypes,
  type CommencementCheckConfigItem,
  type CommencementCheckTypeConfig,
} from '@/mocks/commencementCheckConfigMocks';

function shortTypeLabel(type: string) {
  return type.replace(/^工程项目类-/, '');
}

function cloneItems(items: CommencementCheckConfigItem[]): CommencementCheckConfigItem[] {
  return items.map((item) => ({ ...item }));
}

/** 启用项在前、未启用项沉底，并重排 sortOrder */
function orderItems(items: CommencementCheckConfigItem[]): CommencementCheckConfigItem[] {
  const enabled = items.filter((i) => i.enabled);
  const disabled = items.filter((i) => !i.enabled);
  return [...enabled, ...disabled].map((item, i) => ({ ...item, sortOrder: i + 1 }));
}

export default function CommencementCheckConfigPage() {
  const [configs, setConfigs] = useState<CommencementCheckTypeConfig[]>(() => getCommencementCheckConfigs());
  const [selectedTypes, setSelectedTypes] = useState<string[]>(() =>
    configs[0]?.contractType ? [configs[0].contractType] : [],
  );
  const [draftItems, setDraftItems] = useState<CommencementCheckConfigItem[]>(() =>
    orderItems(cloneItems(configs[0]?.items || [])),
  );
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState('');
  const [editingId, setEditingId] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const stats = useMemo(() => getContractTypeStats(configs), [configs]);

  const primaryType = selectedTypes[0] || '';
  const primaryConfig = configs.find((c) => c.contractType === primaryType);

  const loadDraftFromTypes = (types: string[]) => {
    if (types.length === 0) {
      setDraftItems([]);
      return;
    }
    const first = configs.find((c) => c.contractType === types[0]);
    setDraftItems(orderItems(cloneItems(first?.items || [])));
  };

  const toggleType = (type: string) => {
    const exists = selectedTypes.includes(type);
    if (exists && selectedTypes.length === 1) {
      showToast('请至少保留一个合同类型');
      return;
    }

    if (dirty) {
      const ok = window.confirm('当前有未保存修改，调整适用类型后将按首个选中类型重载检查项，是否继续？');
      if (!ok) return;
    }

    const next = exists
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];

    // 新勾选时：若当前为空，用该类型配置；若追加勾选，仍以首个类型为模板
    const ordered = exists
      ? next
      : selectedTypes.length === 0
        ? [type]
        : [...selectedTypes, type];

    setSelectedTypes(ordered);
    loadDraftFromTypes(ordered);
    setDirty(false);
    setEditingId('');
  };

  const selectAllTypes = () => {
    if (dirty) {
      const ok = window.confirm('当前有未保存修改，全选后将按首个类型重载检查项，是否继续？');
      if (!ok) return;
    }
    const all = configs.map((c) => c.contractType);
    setSelectedTypes(all);
    loadDraftFromTypes(all);
    setDirty(false);
    setEditingId('');
  };

  const clearTypesKeepFirst = () => {
    if (!primaryType) return;
    if (dirty) {
      const ok = window.confirm('当前有未保存修改，仅保留首个类型后将重载检查项，是否继续？');
      if (!ok) return;
    }
    setSelectedTypes([primaryType]);
    loadDraftFromTypes([primaryType]);
    setDirty(false);
    setEditingId('');
  };

  const patchItem = (id: string, patch: Partial<CommencementCheckConfigItem>) => {
    setDraftItems((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, ...patch } : item));
      // 启用状态变化后：未启用项沉底，且不参与排序区
      if (Object.prototype.hasOwnProperty.call(patch, 'enabled')) {
        return orderItems(next);
      }
      return next;
    });
    setDirty(true);
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    setDraftItems((prev) => {
      const target = prev.find((i) => i.id === id);
      // 未启用项固定在底部，不可排序
      if (!target?.enabled) return prev;

      const enabled = prev.filter((i) => i.enabled);
      const disabled = prev.filter((i) => !i.enabled);
      const idx = enabled.findIndex((i) => i.id === id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= enabled.length) return prev;
      const nextEnabled = [...enabled];
      [nextEnabled[idx], nextEnabled[nextIdx]] = [nextEnabled[nextIdx], nextEnabled[idx]];
      return orderItems([...nextEnabled, ...disabled]);
    });
    setDirty(true);
  };

  const addItem = () => {
    const item = createEmptyCheckItem(draftItems.filter((i) => i.enabled).length + 1);
    // 新增默认为启用，插入到启用区末尾（未启用区之上）
    setDraftItems((prev) => orderItems([...prev, item]));
    setEditingId(item.id);
    setDirty(true);
  };

  const removeItem = (id: string) => {
    setDraftItems((prev) => orderItems(prev.filter((i) => i.id !== id)));
    setDirty(true);
    showToast('已移除检查项');
  };

  const handleSave = () => {
    if (selectedTypes.length === 0) {
      showToast('请先选择至少一个合同类型');
      return;
    }
    const empty = draftItems.find((i) => !i.content.trim());
    if (empty) {
      showToast('请填写检查项内容');
      setEditingId(empty.id);
      return;
    }
    const ordered = orderItems(draftItems);
    const list = saveCommencementCheckForTypes(selectedTypes, ordered, '管理员');
    setConfigs(list);
    const refreshed = list.find((c) => c.contractType === selectedTypes[0]);
    setDraftItems(orderItems(cloneItems(refreshed?.items || [])));
    setDirty(false);
    setEditingId('');
    showToast(
      selectedTypes.length > 1
        ? `已同步保存至 ${selectedTypes.length} 种合同类型`
        : '开工检查项配置已保存',
    );
  };

  const handleReset = () => {
    loadDraftFromTypes(selectedTypes);
    setDirty(false);
    setEditingId('');
    showToast('已还原未保存修改');
  };

  const requireAttachCount = draftItems.filter((i) => i.attachmentRequired).length;
  const enabledCount = draftItems.filter((i) => i.enabled).length;

  return (
    <Layout>
      <div className="space-y-4 pb-6">
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-2 px-4 py-2.5 bg-steel-800 text-white rounded-lg shadow-lg text-sm">
            <i className="ri-check-line" />
            {toast}
          </div>
        )}

        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg font-semibold text-steel-900">开工检查项配置</h1>
            <p className="text-xs text-steel-400 mt-0.5">
              可同时勾选多个合同类型，编辑同一套开工检查项并批量保存；支持设置是否必须上传附件
            </p>
          </div>
          <div className="flex items-center gap-2">
            {dirty && (
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                还原
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty || selectedTypes.length === 0}
              className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background:
                  dirty && selectedTypes.length > 0
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : '#94a3b8',
              }}
            >
              <i className="ri-save-line mr-1" />
              保存到已选类型
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 items-start">
          {/* 左侧：多选合同类型 */}
          <div className="bg-white rounded-xl border border-steel-200 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-steel-100 bg-slate-50/80 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-steel-600">适用合同类型</p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={selectAllTypes}
                  className="px-1.5 py-0.5 text-[11px] text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer"
                >
                  全选
                </button>
                <span className="text-steel-300 text-[11px]">|</span>
                <button
                  type="button"
                  onClick={clearTypesKeepFirst}
                  className="px-1.5 py-0.5 text-[11px] text-steel-500 hover:bg-slate-100 rounded cursor-pointer"
                >
                  仅首个
                </button>
              </div>
            </div>
            <div className="px-3 py-2 border-b border-steel-50">
              <p className="text-[11px] text-steel-400">
                已选 <span className="font-semibold text-emerald-700">{selectedTypes.length}</span> /{' '}
                {stats.length} 种
              </p>
            </div>
            <div className="p-2 space-y-1 max-h-[calc(100vh-260px)] overflow-y-auto">
              {stats.map((s) => {
                const checked = selectedTypes.includes(s.contractType);
                const isPrimary = selectedTypes[0] === s.contractType;
                return (
                  <label
                    key={s.contractType}
                    className={`flex items-start gap-2.5 w-full px-3 py-2.5 rounded-lg cursor-pointer transition-colors border ${
                      checked
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'hover:bg-slate-50 border-transparent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleType(s.contractType)}
                      className="mt-0.5 w-4 h-4 rounded border-steel-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`text-sm font-medium ${
                            checked ? 'text-emerald-800' : 'text-steel-800'
                          }`}
                        >
                          {shortTypeLabel(s.contractType)}
                        </span>
                        {isPrimary && (
                          <span className="px-1 py-0.5 text-[10px] rounded bg-emerald-100 text-emerald-700">
                            模板
                          </span>
                        )}
                      </span>
                      <span className="block mt-0.5 text-[11px] text-steel-400">
                        {s.enabled} 项启用 · {s.requireAttach} 项须附件
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <div className="px-3 py-2.5 border-t border-steel-100 bg-slate-50/50">
              <p className="text-[11px] text-steel-400 leading-relaxed">
                勾选多个类型后，右侧编辑的检查项将一并保存到所有已选类型。首个选中类型作为编辑模板来源。
              </p>
            </div>
          </div>

          {/* 右侧：检查项列表 */}
          <div className="bg-white rounded-xl border border-steel-200 overflow-hidden min-h-[480px]">
            <div
              className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-steel-100"
              style={{ backgroundColor: '#fafbfd' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <i className="ri-checkbox-multiple-line" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-steel-800 truncate">
                    {selectedTypes.length === 0
                      ? '请选择合同类型'
                      : selectedTypes.length === 1
                        ? selectedTypes[0]
                        : `批量配置 · ${selectedTypes.length} 种合同类型`}
                  </h2>
                  <p className="text-xs text-steel-400 mt-0.5 truncate">
                    {selectedTypes.length > 1 && (
                      <span className="mr-1">
                        {selectedTypes.map(shortTypeLabel).join('、')}
                        {' · '}
                      </span>
                    )}
                    共 {draftItems.length} 项 · {requireAttachCount} 项须上传附件
                    {dirty
                      ? ' · 未保存'
                      : primaryConfig?.updatedAt
                        ? ` · 模板更新于 ${primaryConfig.updatedAt}`
                        : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={addItem}
                disabled={selectedTypes.length === 0}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-sm text-emerald-700 border border-emerald-200 rounded-md hover:bg-emerald-50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <i className="ri-add-line" />
                新增检查项
              </button>
            </div>

            <div className="p-4">
              {selectedTypes.length === 0 ? (
                <div className="py-16 text-center">
                  <i className="ri-checkbox-blank-line text-3xl text-steel-300" />
                  <p className="mt-2 text-sm text-steel-400">请在左侧勾选一个或多个合同类型</p>
                </div>
              ) : draftItems.length === 0 ? (
                <div className="py-16 text-center">
                  <i className="ri-inbox-line text-3xl text-steel-300" />
                  <p className="mt-2 text-sm text-steel-400">暂无检查项，请点击右上角新增</p>
                </div>
              ) : (
                <div className="rounded-lg border border-steel-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-xs text-steel-500">
                        <th className="px-3 py-2.5 text-left font-medium w-14">序号</th>
                        <th className="px-3 py-2.5 text-left font-medium">检查内容</th>
                        <th className="px-3 py-2.5 text-center font-medium w-32">必须上传附件</th>
                        <th className="px-3 py-2.5 text-center font-medium w-24">启用</th>
                        <th className="px-3 py-2.5 text-center font-medium w-28">排序</th>
                        <th className="px-3 py-2.5 text-center font-medium w-20">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draftItems.map((item, idx) => {
                        const isEditing = editingId === item.id;
                        const canSort = item.enabled;
                        const enabledIdx = canSort
                          ? draftItems.slice(0, idx + 1).filter((i) => i.enabled).length - 1
                          : -1;
                        return (
                          <tr
                            key={item.id}
                            className={`border-t border-slate-100 ${
                              item.enabled ? '' : 'bg-slate-50/60 opacity-70'
                            }`}
                          >
                            <td className="px-3 py-2.5 text-steel-500">{idx + 1}</td>
                            <td className="px-3 py-2">
                              {isEditing ? (
                                <input
                                  autoFocus
                                  type="text"
                                  value={item.content}
                                  onChange={(e) => patchItem(item.id, { content: e.target.value })}
                                  onBlur={() => setEditingId('')}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') setEditingId('');
                                  }}
                                  placeholder="请输入检查项内容"
                                  className="w-full px-2.5 py-1.5 text-sm border border-emerald-300 rounded-md outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setEditingId(item.id)}
                                  className="w-full text-left text-steel-800 hover:text-emerald-700 cursor-pointer py-1"
                                  title="点击编辑"
                                >
                                  {item.content || (
                                    <span className="text-steel-400">点击输入检查内容</span>
                                  )}
                                </button>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  patchItem(item.id, {
                                    attachmentRequired: !item.attachmentRequired,
                                  })
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                                  item.attachmentRequired
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-slate-50 text-steel-400 border border-steel-200'
                                }`}
                                title="切换是否必须上传附件"
                              >
                                <i
                                  className={
                                    item.attachmentRequired
                                      ? 'ri-attachment-2'
                                      : 'ri-subtract-line'
                                  }
                                />
                                {item.attachmentRequired ? '必须' : '不必须'}
                              </button>
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => patchItem(item.id, { enabled: !item.enabled })}
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                                  item.enabled ? 'bg-emerald-500' : 'bg-slate-300'
                                }`}
                                title={item.enabled ? '已启用' : '已停用'}
                              >
                                <span
                                  className="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform"
                                  style={{
                                    transform: item.enabled
                                      ? 'translateX(18px)'
                                      : 'translateX(3px)',
                                  }}
                                />
                              </button>
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {canSort ? (
                                <div className="inline-flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    disabled={enabledIdx <= 0}
                                    onClick={() => moveItem(item.id, -1)}
                                    className="w-7 h-7 rounded-md text-steel-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                    title="上移"
                                  >
                                    <i className="ri-arrow-up-s-line" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={enabledIdx < 0 || enabledIdx >= enabledCount - 1}
                                    onClick={() => moveItem(item.id, 1)}
                                    className="w-7 h-7 rounded-md text-steel-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                    title="下移"
                                  >
                                    <i className="ri-arrow-down-s-line" />
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-steel-400" title="未启用项固定在底部，不可排序">
                                  —
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                className="w-7 h-7 rounded-md text-red-500 hover:bg-red-50 cursor-pointer"
                                title="删除"
                              >
                                <i className="ri-delete-bin-line" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="mt-3 text-xs text-steel-400 leading-relaxed">
                提示：未启用的检查项固定在列表底部且不可排序；保存时会将当前检查项同步写入所有已勾选的合同类型。
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
