import type { VPFileRef, VPPlanItem } from '@/mocks/visualProgressMocks';

export type PlanItemsMode = 'view' | 'photos' | 'accept';

interface Props {
  items: VPPlanItem[];
  mode?: PlanItemsMode;
  onChange?: (items: VPPlanItem[]) => void;
}

function FileChips({
  files,
  editable,
  onRemove,
}: {
  files: VPFileRef[];
  editable?: boolean;
  onRemove?: (id: string) => void;
}) {
  if (!files.length) return <span className="text-steel-400">—</span>;
  return (
    <div className="flex flex-col gap-1 min-w-[120px]">
      {files.map((f) => (
        <div key={f.id} className="inline-flex items-center gap-1 text-xs text-sky-700">
          <i className="ri-image-line flex-shrink-0" />
          <span className="truncate max-w-[140px]" title={f.name}>
            {f.name}
          </span>
          {editable && onRemove && (
            <button
              type="button"
              onClick={() => onRemove(f.id)}
              className="text-steel-400 hover:text-red-500 cursor-pointer"
              title="移除"
            >
              <i className="ri-close-line" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function UploadBtn({ onClick, label = '上传' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-2 py-1 text-xs text-sky-700 border border-sky-200 rounded hover:bg-sky-50 cursor-pointer whitespace-nowrap"
    >
      <i className="ri-upload-2-line mr-0.5" />
      {label}
    </button>
  );
}

/** 申报明细表：详情只读 / 照片上传 / 验收编辑 */
export default function PlanItemsTable({ items, mode = 'view', onChange }: Props) {
  const patchItem = (id: string, patch: Partial<VPPlanItem>) => {
    if (!onChange) return;
    onChange(items.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const addPhoto = (id: string, field: 'photos' | 'acceptPhotos') => {
    const item = items.find((it) => it.id === id);
    if (!item) return;
    const next: VPFileRef = {
      id: `${field}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `现场照片_${(item[field]?.length || 0) + 1}.jpg`,
    };
    patchItem(id, { [field]: [...(item[field] || []), next] });
  };

  const removePhoto = (id: string, field: 'photos' | 'acceptPhotos', fileId: string) => {
    const item = items.find((it) => it.id === id);
    if (!item) return;
    patchItem(id, { [field]: (item[field] || []).filter((f) => f.id !== fileId) });
  };

  const colSpan = 12;

  return (
    <div className="overflow-x-auto border border-steel-200 rounded-lg">
      <table className="w-full text-sm min-w-[1180px]">
        <thead className="bg-slate-50">
          <tr className="border-b border-steel-200">
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center w-14">序号</th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left whitespace-nowrap">
              分部工程
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left min-w-[160px]">
              分项工程
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center whitespace-nowrap">
              计划开始
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center whitespace-nowrap">
              计划结束
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left">责任人</th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center whitespace-nowrap">
              计划完成比例
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left min-w-[140px]">
              照片上传
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-center whitespace-nowrap min-w-[120px]">
              实际完成进度
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left min-w-[140px]">
              验收照片
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left min-w-[120px]">
              验收备注
            </th>
            <th className="px-3 py-2 text-xs font-semibold text-steel-500 text-left">备注</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-steel-100 align-top">
              <td className="px-3 py-2 text-center text-steel-500">{item.seq}</td>
              <td className="px-3 py-2 text-steel-600 whitespace-nowrap">{item.division || '—'}</td>
              <td className="px-3 py-2 text-steel-800">{item.content || '—'}</td>
              <td className="px-3 py-2 text-center text-steel-600 whitespace-nowrap">
                {item.plannedStart || '—'}
              </td>
              <td className="px-3 py-2 text-center text-steel-600 whitespace-nowrap">
                {item.plannedEnd || '—'}
              </td>
              <td className="px-3 py-2 text-steel-600 whitespace-nowrap">
                {item.responsible || '—'}
              </td>
              <td className="px-3 py-2 text-center text-steel-700">
                {item.planRatio != null ? `${item.planRatio}%` : '—'}
              </td>
              <td className="px-3 py-2">
                <div className="space-y-1.5">
                  <FileChips
                    files={item.photos || []}
                    editable={mode === 'photos'}
                    onRemove={(fid) => removePhoto(item.id, 'photos', fid)}
                  />
                  {mode === 'photos' && (
                    <UploadBtn onClick={() => addPhoto(item.id, 'photos')} label="上传照片" />
                  )}
                </div>
              </td>
              <td className="px-3 py-2 text-center">
                {mode === 'accept' ? (
                  <div className="inline-flex items-center gap-1 justify-center">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={1}
                      value={item.actualProgress ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === '') {
                          patchItem(item.id, { actualProgress: null });
                          return;
                        }
                        const n = Math.min(100, Math.max(0, Number(raw)));
                        patchItem(item.id, { actualProgress: Number.isFinite(n) ? n : null });
                      }}
                      placeholder="0-100"
                      className="w-[72px] px-2 py-1.5 text-sm text-right border border-steel-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                    />
                    <span className="text-xs text-steel-500">%</span>
                  </div>
                ) : (
                  <span className="text-steel-600">
                    {item.actualProgress == null ? '—' : `${item.actualProgress}%`}
                  </span>
                )}
              </td>
              <td className="px-3 py-2">
                <div className="space-y-1.5">
                  <FileChips
                    files={item.acceptPhotos || []}
                    editable={mode === 'accept'}
                    onRemove={(fid) => removePhoto(item.id, 'acceptPhotos', fid)}
                  />
                  {mode === 'accept' && (
                    <UploadBtn onClick={() => addPhoto(item.id, 'acceptPhotos')} label="上传" />
                  )}
                </div>
              </td>
              <td className="px-3 py-2">
                {mode === 'accept' ? (
                  <textarea
                    value={item.acceptRemark || ''}
                    onChange={(e) => patchItem(item.id, { acceptRemark: e.target.value })}
                    rows={2}
                    placeholder="验收备注"
                    className="w-full min-w-[110px] px-2 py-1.5 text-sm border border-steel-200 rounded-md bg-white resize-none focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                  />
                ) : (
                  <span className="text-steel-600 whitespace-pre-wrap">
                    {item.acceptRemark || '—'}
                  </span>
                )}
              </td>
              <td className="px-3 py-2 text-steel-600">{item.remark || '—'}</td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td colSpan={colSpan} className="px-3 py-8 text-center text-steel-400">
                暂无申报明细
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
