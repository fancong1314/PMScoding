import { useState } from 'react';
import type {
  ProjectCompletionHistoryRecord,
  ProjectCompletionItem,
} from '@/mocks/projectCompletionMocks';
import CompletionApplyModal from './CompletionApplyModal';

interface Props {
  open: boolean;
  project: ProjectCompletionItem | null;
  histories: ProjectCompletionHistoryRecord[];
  onClose: () => void;
}

export default function CompletionHistoryModal({ open, project, histories, onClose }: Props) {
  const [viewRecord, setViewRecord] = useState<ProjectCompletionHistoryRecord | null>(null);

  if (!open || !project) return null;

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 overflow-y-auto">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-[860px] my-6 overflow-hidden border border-steel-200">
          <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between bg-sky-50/60">
            <div>
              <h3 className="text-base font-semibold text-steel-800">竣工详情</h3>
              <p className="text-xs text-steel-400 mt-0.5">
                {project.projectName}（{project.approvalNo}）· 历次竣工确认记录
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/80 cursor-pointer"
            >
              <i className="ri-close-line text-lg text-steel-500" />
            </button>
          </div>

          <div className="px-6 py-5">
            {histories.length === 0 ? (
              <div className="py-12 text-center text-sm text-steel-400 border border-dashed border-steel-200 rounded-lg">
                暂无竣工确认记录
              </div>
            ) : (
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-sm min-w-[720px]">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-steel-200">
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 w-14">
                        序号
                      </th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600">
                        操作人
                      </th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600">
                        操作时间
                      </th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600">
                        操作类型
                      </th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600">
                        竣工时间
                      </th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold text-steel-600">
                        竣工详情单
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {histories.map((row, idx) => (
                      <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="px-3 py-2.5 text-steel-500">{idx + 1}</td>
                        <td className="px-3 py-2.5 text-steel-800">{row.operator}</td>
                        <td className="px-3 py-2.5 font-mono text-steel-700 whitespace-nowrap">
                          {row.operateTime}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded text-xs font-medium border ${
                              row.action === '提交'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-sky-50 text-sky-700 border-sky-200'
                            }`}
                          >
                            {row.action}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-steel-700 whitespace-nowrap">
                          {row.snapshot.completeDate || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => setViewRecord(row)}
                            className="text-sm text-sky-600 hover:underline cursor-pointer"
                          >
                            查看
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-steel-200 flex justify-end bg-slate-50/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
            >
              关闭
            </button>
          </div>
        </div>
      </div>

      <CompletionApplyModal
        open={!!viewRecord}
        mode="view"
        project={project}
        application={viewRecord?.snapshot || null}
        onClose={() => setViewRecord(null)}
        onSubmit={() => undefined}
      />
    </>
  );
}
