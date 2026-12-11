import { useEffect, useState } from 'react';
import {
  canModifyProgressReport,
  getContractById,
  getContractIdByTaskId,
  getReportRecords,
  getReportRecordsByTask,
  progressStatusMap,
  type ProgressStatus,
  type ReportRecord,
  type WBSTask,
} from '@/mocks/contractProgressMocks';
import ProgressReportModal from './ProgressReportModal';

interface ReportRecordModalProps {
  records: ReportRecord[];
  contractId?: string;
  taskName?: string;
  taskId?: string;
  onClose: () => void;
  onUpdated?: () => void;
}

export default function ReportRecordModal({
  records,
  contractId,
  taskName,
  taskId,
  onClose,
  onUpdated,
}: ReportRecordModalProps) {
  const canModify = canModifyProgressReport();
  const [list, setList] = useState<ReportRecord[]>(records);
  const [editTarget, setEditTarget] = useState<{
    record: ReportRecord;
    task: WBSTask;
    contractId: string;
  } | null>(null);

  useEffect(() => {
    setList(records);
  }, [records]);

  const handleEdit = (record: ReportRecord) => {
    if (!canModify) {
      alert('仅实施主管部门可修改检查人的汇报记录');
      return;
    }
    const cid = contractId || getContractIdByTaskId(record.taskId);
    if (!cid) {
      alert('未找到所属合同，无法修改');
      return;
    }
    const contract = getContractById(cid);
    const task = contract?.wbsTasks.find((t) => t.id === record.taskId);
    if (!task) {
      alert('未找到对应任务，无法修改');
      return;
    }
    setEditTarget({ record, task, contractId: cid });
  };

  const colSpan = (taskName ? 9 : 10) + 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-lg w-[1180px] max-w-[95vw] max-h-[80vh] flex flex-col min-w-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-steel-200 flex items-center justify-between flex-shrink-0 gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-steel-800">汇报记录</h3>
            {taskName && (
              <p className="text-xs text-steel-400 mt-0.5 truncate">任务：{taskName}</p>
            )}
            {!canModify && (
              <p className="text-xs text-amber-600 mt-0.5">
                当前角色无修改权限，仅实施主管部门可修改检查人汇报
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-steel-400 hover:text-steel-700 cursor-pointer flex-shrink-0"
          >
            <i className="ri-close-line text-xl" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 min-w-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px]">
              <thead>
                <tr className="bg-steel-50">
                  {!taskName && (
                    <th className="px-3 py-3 text-xs font-medium text-steel-600 text-left border-b border-steel-200 whitespace-nowrap">
                      任务名称
                    </th>
                  )}
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    汇报人
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    汇报时间
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    进度比例
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-left border-b border-steel-200 whitespace-nowrap min-w-[200px]">
                    进度情况描述
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    实际投入人数
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    进度状态
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    实际开始时间
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap">
                    实际结束时间
                  </th>
                  <th className="px-3 py-3 text-xs font-medium text-steel-600 text-left border-b border-steel-200 whitespace-nowrap">
                    附件
                  </th>
                  <th className="sticky right-0 z-10 px-3 py-3 text-xs font-medium text-steel-600 text-center border-b border-steel-200 whitespace-nowrap bg-steel-50 border-l border-steel-200">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((record, index) => {
                  const status = (record.progressStatus || 'normal') as ProgressStatus;
                  const statusMeta = progressStatusMap[status];
                  const statusBadge =
                    status === 'ahead'
                      ? 'bg-blue-50 text-blue-600 border-blue-200'
                      : status === 'normal'
                        ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                        : status === 'delay3'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-red-50 text-red-600 border-red-200';
                  const rowBg = index % 2 === 0 ? 'bg-white' : 'bg-slate-50/40';
                  return (
                    <tr
                      key={record.id}
                      className={`group ${rowBg} hover:bg-blue-50/40 transition-colors`}
                    >
                      {!taskName && (
                        <td className="px-3 py-3 text-xs text-steel-800 font-medium border-b border-steel-100 whitespace-nowrap">
                          {record.taskName}
                        </td>
                      )}
                      <td className="px-3 py-3 text-xs text-steel-800 text-center border-b border-steel-100 whitespace-nowrap">
                        {record.reporter}
                      </td>
                      <td className="px-3 py-3 text-xs text-steel-600 text-center border-b border-steel-100 whitespace-nowrap">
                        {record.reportTime}
                      </td>
                      <td className="px-3 py-3 text-xs text-center border-b border-steel-100 whitespace-nowrap">
                        <span className="font-medium text-primary-600">{record.afterProgress}%</span>
                      </td>
                      <td className="px-3 py-3 text-xs text-steel-600 border-b border-steel-100 max-w-[280px]">
                        <span className="line-clamp-2 leading-relaxed">
                          {record.progressDesc || '—'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-steel-600 text-center border-b border-steel-100 whitespace-nowrap">
                        {record.actualManpower} 人
                      </td>
                      <td className="px-3 py-3 text-xs text-center border-b border-steel-100 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs border whitespace-nowrap ${statusBadge}`}
                        >
                          <span className={`w-2 h-2 rounded-sm ${statusMeta.legendClass}`} />
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-steel-600 text-center border-b border-steel-100 whitespace-nowrap">
                        {record.actualStart || '—'}
                      </td>
                      <td className="px-3 py-3 text-xs text-center border-b border-steel-100 whitespace-nowrap">
                        {record.actualEnd ? (
                          <span className="text-steel-600">{record.actualEnd}</span>
                        ) : (
                          <span className="text-amber-600">进行中</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs border-b border-steel-100 whitespace-nowrap">
                        {record.attachments.length > 0 ? (
                          <div className="space-y-1">
                            {record.attachments.map((name, i) => (
                              <div key={i} className="flex items-center gap-1 text-xs text-primary-600">
                                <i className="ri-attachment-2-line flex-shrink-0" />
                                <span className="truncate max-w-[160px]" title={name}>
                                  {name}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-steel-400">—</span>
                        )}
                      </td>
                      <td
                        className={`sticky right-0 z-10 px-3 py-3 text-xs text-center border-b border-steel-100 whitespace-nowrap border-l border-steel-100 ${rowBg} group-hover:bg-blue-50`}
                      >
                        {canModify ? (
                          <button
                            type="button"
                            onClick={() => handleEdit(record)}
                            className="px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-md border border-blue-200 hover:bg-blue-500 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <i className="ri-edit-line mr-1" />
                            修改
                          </button>
                        ) : (
                          <span className="text-steel-300" title="仅实施主管部门可修改">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {list.length === 0 && (
                  <tr>
                    <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-steel-400">
                      暂无汇报记录
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-steel-200 flex justify-end flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 text-sm border border-steel-200 text-steel-600 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
          >
            关闭
          </button>
        </div>
      </div>

      {editTarget && (
        <ProgressReportModal
          contractId={editTarget.contractId}
          task={editTarget.task}
          editRecord={editTarget.record}
          onClose={() => setEditTarget(null)}
          onSubmitted={() => {
            const cid = editTarget.contractId;
            if (taskName || taskId) {
              setList(getReportRecordsByTask(taskId || editTarget.record.taskId));
            } else {
              setList(getReportRecords(cid));
            }
            onUpdated?.();
            setEditTarget(null);
          }}
        />
      )}
    </div>
  );
}
