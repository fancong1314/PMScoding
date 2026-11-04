import type { AttachmentConfig } from '@/mocks/archiveConfigMocks';
import type { AttachmentUploadMap } from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { FormSection } from '@/components/feature/FormLayout';

export interface ExecutionHistoryRow {
  time: string;
  operator: string;
  operatorRole: string;
  action: string;
  remark?: string;
  opinion?: string;
}

export function buildAttachmentUploadMap(
  files: Record<string, string[] | undefined> | undefined,
  configs: AttachmentConfig[],
): AttachmentUploadMap {
  const map: AttachmentUploadMap = {};
  configs.forEach((cfg, idx) => {
    const names = files?.[cfg.id] || [];
    map[cfg.id] = names.map((name, i) => ({
      id: `${cfg.id}-${i}`,
      name,
      size: 180_000 + idx * 12_000 + i * 8_000,
    }));
  });
  return map;
}

export function ExecutionHistorySection({
  title = '审批记录',
  subtitle = '审批流转轨迹',
  history,
}: {
  title?: string;
  subtitle?: string;
  history: ExecutionHistoryRow[];
}) {
  return (
    <FormSection title={title} icon="ri-history-line" iconColor="text-emerald-500" subtitle={subtitle}>
      {history.length === 0 ? (
        <p className="text-sm text-steel-400 text-center py-6">暂无审批记录</p>
      ) : (
        <div className="overflow-x-auto border border-steel-200 rounded-lg">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="bg-slate-50 border-b border-steel-200">
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">审核阶段</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">操作</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">意见/说明</th>
                <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">操作人</th>
                <th className="px-3 py-2.5 text-center text-xs font-semibold text-steel-600 whitespace-nowrap">时间</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, idx) => (
                <tr key={`${h.time}-${idx}`} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="px-3 py-2 text-xs text-steel-600 whitespace-nowrap">
                    {h.operatorRole === '施工方' ? '施工方申报' : h.operatorRole === '系统' ? '系统' : '监理/主管部门'}
                  </td>
                  <td className="px-3 py-2 text-xs text-steel-800 font-medium whitespace-nowrap">{h.action}</td>
                  <td className="px-3 py-2 text-xs text-steel-600 max-w-[280px]">{h.remark || h.opinion || '—'}</td>
                  <td className="px-3 py-2 text-xs text-steel-600 whitespace-nowrap">{h.operator}</td>
                  <td className="px-3 py-2 text-xs text-steel-600 text-center whitespace-nowrap">{h.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </FormSection>
  );
}
