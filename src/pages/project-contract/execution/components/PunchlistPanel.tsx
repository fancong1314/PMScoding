import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  canRecheckPunchlist,
  createPunchlistItem,
  deletePunchlistItems,
  getPunchlistImportTemplateCsv,
  getPunchlistsByContractId,
  importPunchlistItems,
  isPunchlistOverdue,
  punchlistStatusMap,
  recheckPunchlistItem,
  type PunchlistItem,
} from '@/mocks/punchlists';
import {
  getPunchlistIssueAttachmentConfigs,
  type AttachmentConfig,
} from '@/mocks/archiveConfigMocks';
import PunchlistRecheckModal from './PunchlistRecheckModal';

interface Props {
  contractId: string;
  pageSize?: number;
}

interface DraftFile {
  id: string;
  name: string;
  size: number;
  configId: string;
}

interface DraftRow {
  key: string;
  name: string;
  description: string;
  checkerId: string;
  checkerName: string;
  publishTime: string;
  files: DraftFile[];
  fieldError: string;
}

function nowLocalDatetime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createDraft(): DraftRow {
  return {
    key: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    description: '',
    checkerId: 'GG1028',
    checkerName: '当前用户',
    publishTime: nowLocalDatetime(),
    files: [],
    fieldError: '',
  };
}

function acceptFromFormats(formats: string[]) {
  const map: Record<string, string> = {
    PDF: '.pdf',
    'Word(doc/docx)': '.doc,.docx',
    'Excel(xls/xlsx)': '.xls,.xlsx',
    '图片(jpg/png/bmp)': '.jpg,.jpeg,.png,.bmp',
    'CAD(dwg/dxf)': '.dwg,.dxf',
    '压缩包(zip/rar/7z)': '.zip,.rar,.7z',
    '视频(mp4/avi)': '.mp4,.avi',
  };
  return formats.map((f) => map[f] || '').filter(Boolean).join(',') || undefined;
}

function sizeLimitBytes(cfg: AttachmentConfig) {
  const unit = (cfg.fileSizeUnit || 'MB').toUpperCase();
  const n = cfg.fileSize || 0;
  if (unit === 'KB') return n * 1024;
  if (unit === 'GB') return n * 1024 * 1024 * 1024;
  return n * 1024 * 1024;
}

const inputCls =
  'w-full min-w-[80px] px-2 py-1.5 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white';

/** 行内紧凑附件：按档案配置项上传，不展开独立栏目 */
function InlineRowAttach({
  configs,
  files,
  error,
  onChange,
  onError,
}: {
  configs: AttachmentConfig[];
  files: DraftFile[];
  error?: string;
  onChange: (files: DraftFile[]) => void;
  onError: (msg: string) => void;
}) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handlePick = (cfg: AttachmentConfig, list: FileList | null) => {
    if (!list?.length) return;
    const exist = files.filter((f) => f.configId === cfg.id);
    const remain = Math.max(0, cfg.fileCount - exist.length);
    if (remain <= 0) {
      onError(`「${cfg.docName}」最多上传 ${cfg.fileCount} 个`);
      return;
    }
    const limit = sizeLimitBytes(cfg);
    const next: DraftFile[] = [...files];
    let added = 0;
    Array.from(list).forEach((file) => {
      if (added >= remain) return;
      if (limit > 0 && file.size > limit) {
        onError(`「${file.name}」超过单文件限制 ${cfg.fileSize}${cfg.fileSizeUnit}`);
        return;
      }
      next.push({
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: file.size,
        configId: cfg.id,
      });
      added += 1;
    });
    onChange(next);
  };

  if (!configs.length) {
    return <span className="text-xs text-steel-400">暂无档案附件配置</span>;
  }

  return (
    <div className={`min-w-[200px] max-w-[260px] space-y-1.5 ${error ? 'rounded-md ring-1 ring-red-300 p-1' : ''}`}>
      {configs.map((cfg) => {
        const cfgFiles = files.filter((f) => f.configId === cfg.id);
        const remain = Math.max(0, cfg.fileCount - cfgFiles.length);
        return (
          <div key={cfg.id} className="space-y-1">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-xs text-steel-700 truncate max-w-[120px]" title={cfg.docName}>
                {cfg.docName}
              </span>
              {cfg.required ? (
                <span className="px-1 py-0.5 text-[10px] rounded bg-red-50 text-red-600">必填</span>
              ) : (
                <span className="px-1 py-0.5 text-[10px] rounded bg-slate-50 text-steel-400">选填</span>
              )}
            </div>
            {cfgFiles.map((f) => (
              <div
                key={f.id}
                className="flex items-center gap-1 text-xs text-steel-600 bg-slate-50 border border-steel-100 rounded px-1.5 py-0.5"
              >
                <i className="ri-attachment-2 shrink-0" />
                <span className="truncate flex-1" title={f.name}>{f.name}</span>
                <button
                  type="button"
                  className="text-steel-400 hover:text-red-500 cursor-pointer shrink-0"
                  onClick={() => onChange(files.filter((x) => x.id !== f.id))}
                  title="移除"
                >
                  <i className="ri-close-line" />
                </button>
              </div>
            ))}
            {remain > 0 && (
              <>
                <input
                  ref={(el) => { inputRefs.current[cfg.id] = el; }}
                  type="file"
                  className="hidden"
                  multiple={cfg.fileCount > 1}
                  accept={acceptFromFormats(cfg.fileFormats)}
                  onChange={(e) => {
                    handlePick(cfg, e.target.files);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => inputRefs.current[cfg.id]?.click()}
                  className="w-full px-1.5 py-1 text-xs text-emerald-700 border border-dashed border-emerald-300 rounded hover:bg-emerald-50 cursor-pointer"
                  title={`文件类型：${cfg.fileFormats.join('、')} · ≤${cfg.fileSize}${cfg.fileSizeUnit} · 最多${cfg.fileCount}个`}
                >
                  <i className="ri-upload-2-line mr-0.5" />
                  上传（还可 {remain} 个）
                </button>
              </>
            )}
          </div>
        );
      })}
      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}

export default function PunchlistPanel({ contractId, pageSize = 10 }: Props) {
  const navigate = useNavigate();
  const importRef = useRef<HTMLInputElement | null>(null);
  const attachConfigs = useMemo(() => getPunchlistIssueAttachmentConfigs(), []);
  const [tick, setTick] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<DraftRow[]>([]);
  const [recheckItem, setRecheckItem] = useState<PunchlistItem | null>(null);
  const [toast, setToast] = useState('');

  const list = useMemo(() => getPunchlistsByContractId(contractId), [contractId, tick]);
  const totalPages = Math.ceil(list.length / pageSize) || 1;
  const paginated = list.slice((page - 1) * pageSize, page * pageSize);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const refresh = () => {
    setTick((v) => v + 1);
    setSelectedIds([]);
  };

  const updateDraft = (key: string, patch: Partial<DraftRow>) => {
    setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, ...patch } : d)));
  };

  const handleAddDraft = () => {
    setDrafts((prev) => [createDraft(), ...prev]);
    setPage(1);
  };

  const removeDraft = (key: string) => {
    setDrafts((prev) => prev.filter((d) => d.key !== key));
  };

  const validateDraft = (draft: DraftRow): { ok: true } | { ok: false; fieldError: string } => {
    if (!draft.name.trim()) return { ok: false, fieldError: '请输入尾项名称' };
    if (!draft.description.trim()) return { ok: false, fieldError: '请输入描述' };
    if (!draft.checkerId.trim() || !draft.checkerName.trim()) {
      return { ok: false, fieldError: '请填写检查人工号与姓名' };
    }
    for (const cfg of attachConfigs) {
      if (cfg.required && !draft.files.some((f) => f.configId === cfg.id)) {
        return { ok: false, fieldError: `请上传「${cfg.docName}」` };
      }
    }
    return { ok: true };
  };

  const persistDraft = (draft: DraftRow) => {
    const pt = draft.publishTime.replace('T', ' ');
    createPunchlistItem(contractId, {
      name: draft.name.trim(),
      description: draft.description.trim(),
      checkerId: draft.checkerId.trim(),
      checkerName: draft.checkerName.trim(),
      publishTime: pt.length === 16 ? `${pt}:00` : pt,
      ownerAttachments: draft.files.map((f) => f.name),
    });
  };

  const handleSaveDraft = (key: string) => {
    const draft = drafts.find((d) => d.key === key);
    if (!draft) return;
    const result = validateDraft(draft);
    if (!result.ok) {
      updateDraft(draft.key, { fieldError: result.fieldError });
      showToast(result.fieldError);
      return;
    }
    persistDraft(draft);
    removeDraft(draft.key);
    refresh();
    setPage(1);
    showToast('尾项已新增并下发');
  };

  const handleSaveAllDrafts = () => {
    if (!drafts.length) return;
    const remaining: DraftRow[] = [];
    let ok = 0;
    drafts.forEach((draft) => {
      const result = validateDraft(draft);
      if (!result.ok) {
        remaining.push({ ...draft, fieldError: result.fieldError });
        return;
      }
      persistDraft(draft);
      ok += 1;
    });
    setDrafts(remaining);
    if (ok > 0) {
      refresh();
      setPage(1);
      showToast(`已成功下发 ${ok} 条尾项`);
    } else {
      showToast('请完善各行必填信息与附件后再保存');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    const ids = paginated.map((p) => p.id);
    setSelectedIds((prev) => (prev.length === ids.length ? [] : ids));
  };

  const handleDownloadTemplate = () => {
    const csv = `\uFEFF${getPunchlistImportTemplateCsv()}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '尾项清单导入模板.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('导入模板已开始下载');
  };

  const handleImportFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length <= 1) {
        showToast('导入文件无有效数据');
        return;
      }
      const rows = lines
        .slice(1)
        .map((line) => {
          const cols = line.split(',');
          return {
            name: (cols[0] || '').trim(),
            description: (cols[1] || '').trim(),
            checkerId: (cols[2] || '').trim(),
            checkerName: (cols[3] || '').trim(),
          };
        })
        .filter((r) => r.name);
      if (!rows.length) {
        showToast('未解析到可导入的尾项');
        return;
      }
      importPunchlistItems(contractId, rows);
      refresh();
      setPage(1);
      showToast(`成功导入 ${rows.length} 条尾项`);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleDelete = () => {
    if (!selectedIds.length) {
      showToast('请先勾选要删除的尾项');
      return;
    }
    if (!window.confirm(`确认删除选中的 ${selectedIds.length} 条尾项？`)) return;
    const n = deletePunchlistItems(selectedIds);
    refresh();
    showToast(n > 0 ? `已删除 ${n} 条` : '未删除任何记录');
  };

  const handleRecheckConfirm = useCallback(
    (payload: { passed: boolean; remark: string; recheckFiles: Record<string, string[]> }) => {
      if (!recheckItem) return;
      const updated = recheckPunchlistItem(recheckItem.id, contractId, payload);
      setRecheckItem(null);
      if (!updated) {
        showToast('当前尾项不可复查');
        return;
      }
      refresh();
      showToast(payload.passed ? '复查通过' : '复查不通过已登记');
    },
    [recheckItem, contractId],
  );

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const colCount = 12;

  return (
    <>
      <div className="mb-3 px-3 py-2.5 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-800 flex items-start gap-2">
        <i className="ri-error-warning-line mt-0.5 shrink-0" />
        <span>请在5天内完成复查，否则按公司规定触发考核。</span>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="px-3 py-1.5 text-sm text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer inline-flex items-center gap-1"
          >
            <i className="ri-upload-2-line" />
            导入
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              handleImportFile(e.target.files?.[0] || null);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="px-3 py-1.5 text-sm text-emerald-700 border border-emerald-200 rounded-md hover:bg-emerald-50 cursor-pointer inline-flex items-center gap-1"
          >
            <i className="ri-download-2-line" />
            导入模板下载
          </button>
          <button
            type="button"
            onClick={handleAddDraft}
            className="px-3 py-1.5 text-sm text-white rounded-md cursor-pointer inline-flex items-center gap-1"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
          >
            <i className="ri-add-line" />
            新增
          </button>
          {drafts.length > 1 && (
            <button
              type="button"
              onClick={handleSaveAllDrafts}
              className="px-3 py-1.5 text-sm text-emerald-700 border border-emerald-300 rounded-md hover:bg-emerald-50 cursor-pointer inline-flex items-center gap-1"
            >
              <i className="ri-save-line" />
              全部保存下发（{drafts.length}）
            </button>
          )}
          <button
            type="button"
            onClick={handleDelete}
            className="px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-md hover:bg-red-50 cursor-pointer inline-flex items-center gap-1"
          >
            <i className="ri-delete-bin-line" />
            删除
          </button>
        </div>
        <span className="text-xs text-steel-400">
          {drafts.length > 0 ? `待保存 ${drafts.length} 行 · ` : ''}
          已选 {selectedIds.length} 条
        </span>
      </div>

      <div className="overflow-x-auto border border-steel-200 rounded-lg">
        <table className="w-full text-sm min-w-[1280px]">
          <thead className="sticky top-0 z-20">
            <tr className="bg-slate-50 border-b border-steel-200">
              <th className={`${thCls} w-10`}>
                <input
                  type="checkbox"
                  checked={paginated.length > 0 && selectedIds.length === paginated.length}
                  onChange={toggleAll}
                  className="accent-emerald-600 cursor-pointer"
                />
              </th>
              <th className={`${thCls} sticky left-10 z-30 bg-slate-50 border-r border-steel-200`}>尾项编号</th>
              <th className={thCls}>尾项名称</th>
              <th className={thCls}>描述</th>
              <th className={thCls}>检查人/工号</th>
              <th className={thCls}>下发时间</th>
              <th className={thCls}>附件</th>
              <th className={thCls}>计划完工时间</th>
              <th className={thCls}>实际完工时间</th>
              <th className={thCls}>状态</th>
              <th className={thCls}>检查结果</th>
              <th className={`${thCls} sticky right-0 z-30 bg-slate-50 border-l border-steel-200`}>操作</th>
            </tr>
          </thead>
          <tbody>
            {drafts.map((draft) => (
              <tr key={draft.key} className="border-b border-slate-100 bg-slate-50/60 hover:bg-slate-50">
                <td className="px-3 py-2 text-center text-steel-300">—</td>
                <td className="px-3 py-2 text-sm sticky left-10 bg-slate-50 border-r border-steel-200 whitespace-nowrap text-steel-500">
                  （新）
                </td>
                <td className="px-3 py-2 align-top min-w-[130px]">
                  <input
                    value={draft.name}
                    onChange={(e) => updateDraft(draft.key, { name: e.target.value, fieldError: '' })}
                    className={inputCls}
                    placeholder="尾项名称"
                    maxLength={100}
                  />
                </td>
                <td className="px-3 py-2 align-top min-w-[160px]">
                  <input
                    value={draft.description}
                    onChange={(e) => updateDraft(draft.key, { description: e.target.value, fieldError: '' })}
                    className={inputCls}
                    placeholder="描述"
                    maxLength={500}
                  />
                </td>
                <td className="px-3 py-2 align-top min-w-[120px]">
                  <div className="flex flex-col gap-1">
                    <input
                      value={draft.checkerName}
                      onChange={(e) => updateDraft(draft.key, { checkerName: e.target.value, fieldError: '' })}
                      className={inputCls}
                      placeholder="姓名"
                    />
                    <input
                      value={draft.checkerId}
                      onChange={(e) => updateDraft(draft.key, { checkerId: e.target.value, fieldError: '' })}
                      className={inputCls}
                      placeholder="工号"
                    />
                  </div>
                </td>
                <td className="px-3 py-2 align-top min-w-[160px]">
                  <input
                    type="datetime-local"
                    value={draft.publishTime}
                    onChange={(e) => updateDraft(draft.key, { publishTime: e.target.value })}
                    className={inputCls}
                  />
                </td>
                <td className="px-3 py-2 align-top">
                  <InlineRowAttach
                    configs={attachConfigs}
                    files={draft.files}
                    error={draft.fieldError.includes('上传') ? draft.fieldError : undefined}
                    onChange={(files) => updateDraft(draft.key, { files, fieldError: '' })}
                    onError={(msg) => {
                      updateDraft(draft.key, { fieldError: msg });
                      showToast(msg);
                    }}
                  />
                </td>
                <td className="px-3 py-2 text-sm text-steel-400 whitespace-nowrap">—</td>
                <td className="px-3 py-2 text-sm text-steel-400 whitespace-nowrap">—</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className="px-2 py-0.5 rounded text-xs font-medium text-slate-600 bg-slate-100">草稿</span>
                </td>
                <td className="px-3 py-2 text-sm text-steel-400 whitespace-nowrap">—</td>
                <td className="px-3 py-2 sticky right-0 bg-slate-50 border-l border-steel-200 align-top">
                  <div className="flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleSaveDraft(draft.key)}
                      className="px-2 py-1 text-xs text-white bg-emerald-600 hover:bg-emerald-700 rounded cursor-pointer whitespace-nowrap"
                    >
                      保存下发
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDraft(draft.key)}
                      className="px-2 py-1 text-xs text-slate-600 border border-slate-300 rounded hover:bg-white cursor-pointer whitespace-nowrap"
                    >
                      取消
                    </button>
                  </div>
                  {draft.fieldError && !draft.fieldError.includes('上传') && (
                    <p className="mt-1 text-[11px] text-red-600 max-w-[100px]">{draft.fieldError}</p>
                  )}
                </td>
              </tr>
            ))}

            {paginated.length === 0 && drafts.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="px-3 py-8 text-center text-sm text-steel-400">
                  暂无尾项数据，可点击「新增」在列表中直接填写
                </td>
              </tr>
            ) : (
              paginated.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 border-b border-slate-100">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                      className="accent-emerald-600 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-2 text-sm sticky left-10 bg-white border-r border-steel-200 whitespace-nowrap">
                    {item.itemNumber}
                    {isPunchlistOverdue(item) && <span className="ml-1 text-xs text-red-600">超期</span>}
                  </td>
                  <td className="px-3 py-2 text-sm max-w-[140px] truncate" title={item.name}>
                    {item.name}
                  </td>
                  <td className="px-3 py-2 text-sm max-w-[160px] truncate" title={item.description}>
                    {item.description}
                  </td>
                  <td className="px-3 py-2 text-sm whitespace-nowrap">
                    {item.checkerName}/{item.checkerId}
                  </td>
                  <td className="px-3 py-2 text-sm whitespace-nowrap">{item.publishTime}</td>
                  <td className="px-3 py-2 text-sm max-w-[180px]">
                    {item.ownerAttachments?.length ? (
                      <span className="truncate block" title={item.ownerAttachments.join('、')}>
                        {item.ownerAttachments.join('、')}
                      </span>
                    ) : (
                      <span className="text-steel-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-sm whitespace-nowrap">{item.planCompleteDate || '—'}</td>
                  <td className="px-3 py-2 text-sm whitespace-nowrap">{item.actualCompleteDate || '—'}</td>
                  <td className="px-3 py-2 text-sm whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${punchlistStatusMap[item.status].color} ${punchlistStatusMap[item.status].bg}`}
                    >
                      {punchlistStatusMap[item.status].label}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-sm whitespace-nowrap">{item.checkResult || '—'}</td>
                  <td className="px-3 py-2 text-sm sticky right-0 bg-white border-l border-steel-200">
                    <div className="flex items-center gap-1 flex-wrap">
                      {canRecheckPunchlist(item) && (
                        <button
                          type="button"
                          onClick={() => setRecheckItem(item)}
                          className="px-2 py-1 text-xs text-amber-700 border border-amber-200 rounded hover:bg-amber-50 cursor-pointer whitespace-nowrap"
                        >
                          复查
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/project-contract/execution/punchlist-detail?id=${item.id}&contractId=${contractId}`,
                          )
                        }
                        className="px-2 py-1 text-xs text-slate-600 border border-slate-300 rounded hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        查看详情
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>共 {list.length} 条</span>
          <span>每页 {pageSize} 条</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            上一页
          </button>
          <span className="px-3 py-1 text-sm text-slate-700">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-3 py-1 text-sm border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            下一页
          </button>
        </div>
      </div>

      {recheckItem && (
        <PunchlistRecheckModal
          item={recheckItem}
          onClose={() => setRecheckItem(null)}
          onConfirm={handleRecheckConfirm}
        />
      )}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </>
  );
}
