import { useEffect, useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import { formInputCls } from '@/components/feature/FormLayout';
import { employees } from '@/mocks/projectPrepareMocks';
import {
  createEmptyPostEvalDeptRow,
  ensurePostEvalConfigSeed,
  getPostEvalProfDeptRows,
  getPostEvalTimeRules,
  POST_EVAL_DEPT_OPTIONS,
  POST_EVAL_MAJOR_TYPES,
  POST_EVAL_MINOR_BY_MAJOR,
  savePostEvalProfDeptRowsForPairs,
  savePostEvalTimeRulesForPairs,
  typeKey,
  type PostEvalMajorType,
  type PostEvalProfDeptRow,
  type PostEvalTimeRule,
  type PostEvalTimeUnit,
  type PostEvalTypePair,
} from '@/mocks/postEvaluationConfigMocks';

type PersonField = 'notifyPerson' | 'evaluator';

function PersonPickerModal({
  title,
  currentName,
  onClose,
  onSelect,
}: {
  title: string;
  currentName: string;
  onClose: () => void;
  onSelect: (name: string) => void;
}) {
  const [keyword, setKeyword] = useState('');
  const list = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    if (!k) return employees;
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(k) ||
        e.employeeNo.toLowerCase().includes(k) ||
        e.department.toLowerCase().includes(k),
    );
  }, [keyword]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh]" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-xl border border-slate-200 w-[640px] max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-800">{title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">支持按工号、姓名搜索</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 cursor-pointer">
            <i className="ri-close-line text-slate-500" />
          </button>
        </div>
        <div className="px-5 py-3 border-b border-slate-100">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索工号 / 姓名"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              autoFocus
            />
          </div>
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 sticky top-0">
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">工号</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">姓名</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">部门</th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-600 w-20">操作</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-slate-400">暂无匹配人员</td>
                </tr>
              ) : (
                list.map((emp) => {
                  const active = currentName === emp.name;
                  return (
                    <tr key={emp.id} className={`border-b border-slate-100 ${active ? 'bg-emerald-50/60' : 'hover:bg-slate-50'}`}>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{emp.employeeNo}</td>
                      <td className="px-4 py-2.5 text-slate-800 font-medium text-xs">{emp.name}</td>
                      <td className="px-4 py-2.5 text-slate-600 text-xs">{emp.department}</td>
                      <td className="px-4 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => onSelect(emp.name)}
                          className="px-2.5 py-1 text-xs text-sky-600 hover:bg-sky-50 rounded cursor-pointer"
                        >
                          选择
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-200 flex justify-end">
          <button type="button" onClick={onClose} className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer">
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

function PersonTag({ name, onClick, title }: { name: string; onClick: () => void; title: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-sky-700 bg-sky-50 border border-sky-200 rounded-md hover:bg-sky-100 cursor-pointer max-w-[140px]"
    >
      <span className="truncate">{name || '请选择'}</span>
      <i className="ri-user-line shrink-0 text-sky-500" />
    </button>
  );
}

export default function PostEvaluationConfigPage() {
  const [selectedMajors, setSelectedMajors] = useState<PostEvalMajorType[]>(['新建']);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([typeKey('新建', '消防安全')]);
  const [timeRules, setTimeRules] = useState<PostEvalTimeRule[]>([]);
  const [deptRows, setDeptRows] = useState<PostEvalProfDeptRow[]>([]);
  const [selectedDeptIds, setSelectedDeptIds] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState('');
  const [personPicker, setPersonPicker] = useState<{ index: number; field: PersonField } | null>(null);

  const availableMinors = useMemo(() => {
    const list: PostEvalTypePair[] = [];
    for (const major of selectedMajors) {
      for (const minor of POST_EVAL_MINOR_BY_MAJOR[major]) {
        list.push({ major, minor });
      }
    }
    return list;
  }, [selectedMajors]);

  const selectedPairs = useMemo(
    () =>
      selectedKeys
        .map((k) => {
          const idx = k.indexOf('::');
          if (idx <= 0) return null;
          return { major: k.slice(0, idx) as PostEvalMajorType, minor: k.slice(idx + 2) };
        })
        .filter((p): p is PostEvalTypePair => !!p && selectedMajors.includes(p.major)),
    [selectedKeys, selectedMajors],
  );

  const primaryPair = selectedPairs[0] || null;

  useEffect(() => {
    ensurePostEvalConfigSeed();
  }, []);

  // 大类变化时，清理不在范围内的类型勾选
  useEffect(() => {
    setSelectedKeys((prev) => {
      const allowed = new Set(availableMinors.map((p) => typeKey(p.major, p.minor)));
      const next = prev.filter((k) => allowed.has(k));
      if (next.length === 0 && availableMinors.length > 0) {
        return [typeKey(availableMinors[0].major, availableMinors[0].minor)];
      }
      return next;
    });
  }, [availableMinors]);

  // 以首个已选类型为编辑底稿；仅当首项变化时重载（多选增减不打断未保存编辑）
  const primaryKey = selectedPairs[0] ? typeKey(selectedPairs[0].major, selectedPairs[0].minor) : '';
  useEffect(() => {
    if (!primaryKey) {
      setTimeRules([]);
      setDeptRows([]);
      setSelectedDeptIds(new Set());
      setDirty(false);
      return;
    }
    const idx = primaryKey.indexOf('::');
    const major = primaryKey.slice(0, idx);
    const minor = primaryKey.slice(idx + 2);
    setTimeRules(getPostEvalTimeRules(major, minor));
    setDeptRows(getPostEvalProfDeptRows(major, minor));
    setSelectedDeptIds(new Set());
    setDirty(false);
  }, [primaryKey]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const toggleMajor = (major: PostEvalMajorType) => {
    setSelectedMajors((prev) => {
      if (prev.includes(major)) {
        if (prev.length === 1) {
          showToast('至少保留一个项目大类');
          return prev;
        }
        return prev.filter((m) => m !== major);
      }
      return [...prev, major];
    });
  };

  const toggleMinor = (pair: PostEvalTypePair) => {
    const key = typeKey(pair.major, pair.minor);
    setSelectedKeys((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) {
          showToast('至少保留一个项目类型');
          return prev;
        }
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const selectAllMinors = () => {
    setSelectedKeys(availableMinors.map((p) => typeKey(p.major, p.minor)));
  };

  const clearMinorsKeepFirst = () => {
    if (availableMinors.length === 0) return;
    setSelectedKeys([typeKey(availableMinors[0].major, availableMinors[0].minor)]);
  };

  const patchTime = (index: number, patch: Partial<PostEvalTimeRule>) => {
    setTimeRules((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    setDirty(true);
  };

  const patchDeptRow = (index: number, patch: Partial<PostEvalProfDeptRow>) => {
    setDeptRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    setDirty(true);
  };

  const toggleDeptSelect = (id: string) => {
    setSelectedDeptIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleDeptSelectAll = () => {
    if (selectedDeptIds.size === deptRows.length && deptRows.length > 0) {
      setSelectedDeptIds(new Set());
    } else {
      setSelectedDeptIds(new Set(deptRows.map((r) => r.id)));
    }
  };

  const handleAddDeptRow = () => {
    const customCount = deptRows.filter((r) => !r.builtin).length + 1;
    const row = createEmptyPostEvalDeptRow(customCount);
    setDeptRows((prev) => [...prev, row]);
    setDirty(true);
    showToast(`已新增评价项「${row.evalItem}」`);
  };

  const handleDeleteDeptRows = () => {
    if (selectedDeptIds.size === 0) {
      showToast('请先勾选要删除的评价项');
      return;
    }
    if (!window.confirm(`确定删除已选 ${selectedDeptIds.size} 个评价项吗？`)) return;
    setDeptRows((prev) => prev.filter((r) => !selectedDeptIds.has(r.id)));
    setSelectedDeptIds(new Set());
    setDirty(true);
    showToast('已删除所选评价项');
  };

  const handleSave = () => {
    if (selectedPairs.length === 0) {
      showToast('请先选择项目大类与项目类型');
      return;
    }
    for (const r of timeRules) {
      if (!Number.isFinite(r.value) || r.value < 0) {
        showToast(`请正确填写「${r.label}」`);
        return;
      }
    }
    if (deptRows.length === 0) {
      showToast('请至少保留一个评价项');
      return;
    }
    const names = new Set<string>();
    for (const row of deptRows) {
      const name = row.evalItem.trim();
      if (!name) {
        showToast('评价项名称不能为空');
        return;
      }
      if (names.has(name)) {
        showToast(`评价项「${name}」重复，请修改后再保存`);
        return;
      }
      names.add(name);
      if (row.needEval === '是') {
        if (!row.evalDept.trim() || !row.notifyPerson.trim() || !row.evaluator.trim()) {
          showToast(`请完善「${name}」的部门与人员`);
          return;
        }
      }
    }
    savePostEvalTimeRulesForPairs(selectedPairs, timeRules);
    savePostEvalProfDeptRowsForPairs(selectedPairs, deptRows);
    setDirty(false);
    showToast(
      selectedPairs.length > 1
        ? `已同步保存至 ${selectedPairs.length} 个项目类型`
        : `已保存「${selectedPairs[0].major} / ${selectedPairs[0].minor}」配置`,
    );
  };

  const handleReload = () => {
    if (!primaryPair) return;
    setTimeRules(getPostEvalTimeRules(primaryPair.major, primaryPair.minor));
    setDeptRows(getPostEvalProfDeptRows(primaryPair.major, primaryPair.minor));
    setSelectedDeptIds(new Set());
    setDirty(false);
    showToast('已重新加载当前首个类型的配置');
  };

  const pickerRow = personPicker ? deptRows[personPicker.index] : null;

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
            <h1 className="text-lg font-semibold text-steel-900">后评价配置</h1>
            <p className="text-xs text-steel-400 mt-0.5">
              左侧多选项目大类与项目类型，右侧统一配置评价时间与评价部门；保存时同步到全部勾选项
            </p>
          </div>
          <div className="flex items-center gap-2">
            {dirty && (
              <button
                type="button"
                onClick={handleReload}
                className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                还原
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              保存
            </button>
          </div>
        </div>

        <div className="flex gap-4 items-start">
          {/* 左侧：统一选择 */}
          <aside className="w-64 shrink-0 bg-white rounded-lg border border-slate-200 sticky top-20 max-h-[calc(100vh-8rem)] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-semibold text-slate-800">适用范围</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">项目大类、项目类型均可多选</p>
            </div>

            <div className="px-4 py-3 border-b border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600">项目大类</span>
                <span className="text-[10px] text-slate-400">已选 {selectedMajors.length}</span>
              </div>
              <div className="space-y-1.5">
                {POST_EVAL_MAJOR_TYPES.map((major) => {
                  const checked = selectedMajors.includes(major);
                  return (
                    <label
                      key={major}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm cursor-pointer transition-colors ${
                        checked ? 'bg-sky-50 text-sky-800 border border-sky-200' : 'hover:bg-slate-50 border border-transparent text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMajor(major)}
                        className="accent-sky-500 cursor-pointer"
                      />
                      <span>{major}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">项目类型</span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={selectAllMinors} className="text-[11px] text-sky-600 hover:underline cursor-pointer">
                  全选
                </button>
                <span className="text-slate-300">|</span>
                <button type="button" onClick={clearMinorsKeepFirst} className="text-[11px] text-slate-500 hover:underline cursor-pointer">
                  仅留一项
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
              {availableMinors.length === 0 ? (
                <p className="text-xs text-slate-400 px-2 py-6 text-center">请先勾选项目大类</p>
              ) : (
                availableMinors.map((pair) => {
                  const key = typeKey(pair.major, pair.minor);
                  const checked = selectedKeys.includes(key);
                  return (
                    <label
                      key={key}
                      className={`flex items-start gap-2 px-2.5 py-2 rounded-md text-xs cursor-pointer transition-colors ${
                        checked ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'hover:bg-slate-50 border border-transparent text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMinor(pair)}
                        className="mt-0.5 accent-emerald-500 cursor-pointer"
                      />
                      <span className="min-w-0 leading-relaxed">
                        <span className="text-slate-400">{pair.major}</span>
                        <span className="mx-1 text-slate-300">/</span>
                        <span className="font-medium">{pair.minor}</span>
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500">
              已选类型 <span className="font-semibold text-slate-700">{selectedPairs.length}</span> 个
              {dirty && <span className="ml-2 text-amber-600">· 有未保存修改</span>}
            </div>
          </aside>

          {/* 右侧：统一配置 */}
          <div className="flex-1 min-w-0 space-y-4">
            {!primaryPair ? (
              <div className="bg-white rounded-lg border border-slate-200 px-5 py-16 text-center text-sm text-slate-400">
                请在左侧选择项目大类与项目类型后进行配置
              </div>
            ) : (
              <>
                <div className="bg-sky-50 border border-sky-100 rounded-lg px-4 py-2.5 text-xs text-sky-800 flex items-start gap-2">
                  <i className="ri-information-line mt-0.5 shrink-0" />
                  <p>
                    当前以「
                    <span className="font-medium">{primaryPair.major} / {primaryPair.minor}</span>
                    」配置为编辑底稿
                    {selectedPairs.length > 1 ? (
                      <>，保存后将同步到其余 <span className="font-medium">{selectedPairs.length - 1}</span> 个已选类型</>
                    ) : null}
                    。提示：提前后评价通过后，直接开启后评价。
                  </p>
                </div>

                {/* 评价时间配置 */}
                <div className="bg-white rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-slate-200">
                    <div>
                      <h2 className="text-base font-semibold text-slate-800">评价时间配置</h2>
                      <p className="text-xs text-slate-400 mt-0.5">按所选项目大类 / 类型设置后评价各节点时限</p>
                    </div>
                  </div>
                  <div className="px-5 py-5 space-y-4">
                    {timeRules.map((rule, index) => (
                      <div key={rule.key} className="grid grid-cols-[160px_120px_100px_120px] items-center gap-3 max-w-3xl">
                        <label className="text-sm text-slate-700 text-right whitespace-nowrap">{rule.label}：</label>
                        <span className="text-sm text-slate-600 text-center">{rule.trigger}</span>
                        <input
                          type="number"
                          min={0}
                          value={rule.value}
                          onChange={(e) => patchTime(index, { value: Number(e.target.value) || 0 })}
                          className={`${formInputCls()} text-center`}
                        />
                        <select
                          value={rule.unit}
                          onChange={(e) => patchTime(index, { unit: e.target.value as PostEvalTimeUnit })}
                          className={`${formInputCls()} cursor-pointer`}
                        >
                          <option value="天">天</option>
                          <option value="工作日">工作日</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 评价部门设置 */}
                <div className="bg-white rounded-lg border border-slate-200">
                  <div className="px-5 py-3 border-b border-slate-200 flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h2 className="text-base font-semibold text-slate-800">评价部门设置</h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        配置评价项是否需要评价、评价部门、消息通知人与评价人（共 {deptRows.length} 项）
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddDeptRow}
                        className="px-3 py-1.5 text-xs text-white rounded-md cursor-pointer whitespace-nowrap flex items-center gap-1"
                        style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
                      >
                        <i className="ri-add-line" />
                        新增评价项
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteDeptRows}
                        className="px-3 py-1.5 text-xs text-red-600 border border-red-200 rounded-md hover:bg-red-50 cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <i className="ri-delete-bin-line" />
                        删除评价项
                      </button>
                    </div>
                  </div>
                  {selectedDeptIds.size > 0 && (
                    <div className="mx-5 mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-800">
                      已勾选 {selectedDeptIds.size} 项，可点击「删除评价项」移除
                    </div>
                  )}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[920px]">
                      <thead className="bg-slate-50">
                        <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-center w-10">
                            <input
                              type="checkbox"
                              checked={deptRows.length > 0 && selectedDeptIds.size === deptRows.length}
                              onChange={toggleDeptSelectAll}
                            />
                          </th>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-center w-14">序号</th>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-left min-w-[140px]">评价项</th>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-center min-w-[120px]">是否需要评价</th>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-center min-w-[160px]">评价部门</th>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-center min-w-[140px]">消息通知人</th>
                          <th className="px-3 py-2.5 text-xs font-semibold text-slate-600 text-center min-w-[140px]">评价人</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deptRows.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-3 py-10 text-center text-sm text-slate-400">
                              暂无评价项，请点击「新增评价项」
                            </td>
                          </tr>
                        ) : (
                          deptRows.map((row, index) => (
                            <tr key={row.id} className="hover:bg-slate-50/80" style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td className="px-3 py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  checked={selectedDeptIds.has(row.id)}
                                  onChange={() => toggleDeptSelect(row.id)}
                                />
                              </td>
                              <td className="px-3 py-2.5 text-center text-xs text-slate-600">{index + 1}</td>
                              <td className="px-3 py-2.5">
                                {row.builtin ? (
                                  <span className="text-xs text-slate-800 font-medium">{row.evalItem}</span>
                                ) : (
                                  <input
                                    value={row.evalItem}
                                    onChange={(e) => patchDeptRow(index, { evalItem: e.target.value })}
                                    placeholder="请输入评价项名称"
                                    className="w-full min-w-[120px] px-2 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                  />
                                )}
                              </td>
                              <td className="px-3 py-2.5 text-center">
                                <select
                                  value={row.needEval}
                                  onChange={(e) =>
                                    patchDeptRow(index, { needEval: e.target.value === '否' ? '否' : '是' })
                                  }
                                  className={`px-2 py-1.5 text-xs border rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-w-[88px] ${
                                    row.needEval === '是'
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                      : 'border-slate-200 bg-slate-50 text-slate-600'
                                  }`}
                                >
                                  <option value="是">是</option>
                                  <option value="否">否</option>
                                </select>
                              </td>
                              <td className="px-3 py-2.5 text-center">
                                <select
                                  value={row.evalDept}
                                  onChange={(e) => patchDeptRow(index, { evalDept: e.target.value })}
                                  className="px-2 py-1.5 text-xs border border-slate-300 rounded-md bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 min-w-[140px]"
                                >
                                  {POST_EVAL_DEPT_OPTIONS.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                  ))}
                                  {!POST_EVAL_DEPT_OPTIONS.includes(row.evalDept as (typeof POST_EVAL_DEPT_OPTIONS)[number]) && row.evalDept && (
                                    <option value={row.evalDept}>{row.evalDept}</option>
                                  )}
                                </select>
                              </td>
                              <td className="px-3 py-2.5 text-center">
                                <PersonTag
                                  name={row.notifyPerson}
                                  title="点击选择消息通知人"
                                  onClick={() => setPersonPicker({ index, field: 'notifyPerson' })}
                                />
                              </td>
                              <td className="px-3 py-2.5 text-center">
                                <PersonTag
                                  name={row.evaluator}
                                  title="点击选择评价人"
                                  onClick={() => setPersonPicker({ index, field: 'evaluator' })}
                                />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {personPicker && pickerRow && (
        <PersonPickerModal
          title={personPicker.field === 'notifyPerson' ? '选择消息通知人' : '选择评价人'}
          currentName={pickerRow[personPicker.field]}
          onClose={() => setPersonPicker(null)}
          onSelect={(name) => {
            patchDeptRow(personPicker.index, { [personPicker.field]: name });
            setPersonPicker(null);
            showToast(`已更新为「${name}」`);
          }}
        />
      )}
    </Layout>
  );
}
