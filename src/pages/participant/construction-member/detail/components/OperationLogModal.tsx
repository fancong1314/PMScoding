import {
  getOperationRecordsByContract,
  type ConstructionChangeApply,
  type ConstructionLeaveApply,
} from '@/mocks/constructionMemberMocks';

interface Props {
  contractId: number;
  contractName: string;
  onClose: () => void;
}

function statusBadge(status: string) {
  if (status === 'pending') return { label: '待审批', cls: 'bg-amber-50 text-amber-700' };
  if (status === 'approved') return { label: '已通过', cls: 'bg-emerald-50 text-emerald-700' };
  return { label: '不通过', cls: 'bg-red-50 text-red-700' };
}

export default function OperationLogModal({ contractId, contractName, onClose }: Props) {
  const records = getOperationRecordsByContract(contractId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-steel-200">
          <div>
            <h3 className="text-sm font-semibold text-steel-900">操作记录</h3>
            <p className="text-xs text-steel-400 mt-0.5 truncate max-w-xl" title={contractName}>
              {contractName} · 乙方发起的变更 / 请假记录
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 text-steel-400 cursor-pointer">
            <i className="ri-close-line" />
          </button>
        </div>

        <div className="px-5 py-4 overflow-auto flex-1">
          {records.length === 0 ? (
            <div className="py-16 text-center text-sm text-steel-400">暂无变更或请假操作记录</div>
          ) : (
            <table className="w-full text-sm min-w-[1080px]">
              <thead>
                <tr className="bg-slate-50 border-b border-steel-200">
                  {['序号', '类型', '申请人', '申请时间', '涉及人员/岗位', '申请事由', '附件', '审批人', '审批时间', '审批结果', '审批原因'].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((item, idx) => {
                  const r = item.record;
                  const st = statusBadge(r.status);
                  const personLabel =
                    item.type === '变更'
                      ? `${(r as ConstructionChangeApply).currentName} → ${(r as ConstructionChangeApply).newName}（${r.personType}）`
                      : `${(r as ConstructionLeaveApply).name}（${r.personType}）`;
                  const reasonText =
                    item.type === '变更'
                      ? (r as ConstructionChangeApply).changeReason
                      : (r as ConstructionLeaveApply).leaveReason;
                  const files = r.attachments.flatMap((a) => a.files);
                  return (
                    <tr key={`${item.type}-${r.id}`} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-3 py-2 text-xs text-steel-600 whitespace-nowrap">{idx + 1}</td>
                      <td className="px-3 py-2 text-xs whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            item.type === '变更' ? 'bg-violet-50 text-violet-700' : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-xs text-steel-700 whitespace-nowrap">{r.applicant}</td>
                      <td className="px-3 py-2 text-xs text-steel-600 whitespace-nowrap font-mono">{r.applyTime}</td>
                      <td className="px-3 py-2 text-xs text-steel-800 max-w-[180px]" title={personLabel}>
                        <span className="line-clamp-2">{personLabel}</span>
                      </td>
                      <td className="px-3 py-2 text-xs text-steel-600 max-w-[200px]" title={reasonText}>
                        <span className="line-clamp-2">{reasonText}</span>
                      </td>
                      <td className="px-3 py-2 text-xs text-primary-600 max-w-[160px]">
                        {files.length === 0 ? (
                          <span className="text-steel-400">—</span>
                        ) : (
                          <span className="line-clamp-2" title={files.join('、')}>{files.join('、')}</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs text-steel-700 whitespace-nowrap">{r.approver || '—'}</td>
                      <td className="px-3 py-2 text-xs text-steel-600 whitespace-nowrap font-mono">{r.approveTime || '—'}</td>
                      <td className="px-3 py-2 text-xs whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${st.cls}`}>
                          {r.approveResult || st.label}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-xs text-steel-600 max-w-[180px]" title={r.approveReason || ''}>
                        <span className="line-clamp-2">{r.approveReason || '—'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-steel-200 text-xs text-steel-500">
          <span>共 {records.length} 条记录</span>
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer">
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
