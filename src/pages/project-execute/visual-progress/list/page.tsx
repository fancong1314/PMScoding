import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  getVPByContract,
  getVPStatusLabel,
  saveLastVPInspectors,
  upsertVPRecord,
  vpStatusMap,
  type VPInspector,
  type VPRecord,
  type VPStatus,
} from '@/mocks/visualProgressMocks';
import InspectorSelectModal from '../components/InspectorSelectModal';

export default function VisualProgressListPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';

  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<VPStatus | ''>('');
  const [tick, setTick] = useState(0);
  const [inspectorTarget, setInspectorTarget] = useState<VPRecord | null>(null);
  const [toast, setToast] = useState('');

  const list = useMemo(() => {
    void tick;
    let rows = getVPByContract(contractId);
    if (statusFilter) rows = rows.filter((r) => r.status === statusFilter);
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.applyNumber.toLowerCase().includes(kw) ||
          r.title.toLowerCase().includes(kw) ||
          r.periodLabel.toLowerCase().includes(kw),
      );
    }
    return rows;
  }, [contractId, keyword, statusFilter, tick]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const q = `contractId=${encodeURIComponent(contractId)}&contractNo=${encodeURIComponent(contractNo)}&contractName=${encodeURIComponent(contractName)}`;

  const statusOptions: { value: VPStatus | ''; label: string }[] = [
    { value: '', label: '全部状态' },
    { value: 'draft', label: '草稿' },
    { value: 'submitted', label: '待验收' },
    { value: 'confirmed', label: '已验收通过' },
    { value: 'rejected', label: '验收不通过' },
  ];

  const inputCls =
    'h-9 px-3 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-slate-50';

  const handleConfirmInspectors = (picked: VPInspector[], notify = false) => {
    if (!inspectorTarget) return;
    const time = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const names = picked.map((p) => `${p.name}(${p.employeeNo})`).join('、');
    upsertVPRecord({
      ...inspectorTarget,
      inspectors: picked,
      updateTime: time,
      opLogs: [
        {
          id: `L-${Date.now()}`,
          time,
          operator: '甲方',
          operatorRole: '甲方',
          action: notify ? '指定检查人并发送通知' : '指定检查人',
          remark: picked.length
            ? `${notify ? '已指定并通知：' : '已指定：'}${names}`
            : '已清空检查人',
        },
        ...(inspectorTarget.opLogs || []),
      ],
    });
    saveLastVPInspectors(picked);
    setInspectorTarget(null);
    setTick((n) => n + 1);
    if (!picked.length) {
      showToast('已清空检查人');
    } else if (notify) {
      showToast(`已指定 ${picked.length} 名检查人，并发送通知`);
    } else {
      showToast(`已指定 ${picked.length} 名检查人`);
    }
  };

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <button
                type="button"
                onClick={() => navigate('/project-execute/visual-progress')}
                className="h-8 px-3 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                <i className="ri-arrow-left-line mr-1" />
                合同列表
              </button>
              <h1 className="text-lg font-semibold text-steel-900">形象进度申报列表</h1>
            </div>
            <div className="inline-flex items-center gap-2 text-sm bg-sky-50 border border-sky-100 rounded-lg px-3 py-2 max-w-full">
              <i className="ri-file-text-line text-sky-600 shrink-0" />
              <span className="text-steel-500 shrink-0">当前合同：</span>
              <span className="font-medium text-steel-800 truncate">{contractName || '—'}</span>
              <span className="text-steel-400 shrink-0">（{contractNo || '—'}）</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 px-4 py-3 flex flex-wrap items-center gap-3">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="单号 / 标题 / 周期"
            className={`${inputCls} w-[240px]`}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VPStatus | '')}
            className={`${inputCls} cursor-pointer`}
          >
            {statusOptions.map((o) => (
              <option key={o.value || 'all'} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-steel-400 ml-auto">共 {list.length} 条</span>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1180px]">
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e8edf3' }}>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 w-14">序号</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500">单号</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500" style={{ minWidth: 180 }}>
                    标题
                  </th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center">所属周期</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center">起止日期</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center">填报人</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center">填报时间</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center">检查人</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center">状态</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-steel-500 text-center sticky right-0 bg-slate-50 min-w-[340px]">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-16 text-center text-sm text-steel-400">
                      暂无形象进度申报记录
                    </td>
                  </tr>
                ) : (
                  list.map((row, index) => {
                    const st = vpStatusMap[row.status];
                    const inspectorsLabel = row.inspectors?.length
                      ? row.inspectors.map((p) => p.name).join('、')
                      : '—';
                    return (
                      <tr key={row.id} className="border-b border-steel-100 hover:bg-slate-50">
                        <td className="px-3 py-2.5 text-sm text-steel-500">{index + 1}</td>
                        <td className="px-3 py-2.5 text-sm font-mono text-primary-600 whitespace-nowrap">
                          {row.applyNumber}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-800 max-w-[220px]">
                          <span className="line-clamp-2" title={row.title}>
                            {row.title}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 text-center whitespace-nowrap">
                          {row.periodLabel}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 text-center whitespace-nowrap">
                          {row.periodStart} ~ {row.periodEnd}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 text-center whitespace-nowrap">
                          {row.applicant}
                        </td>
                        <td className="px-3 py-2.5 text-sm text-steel-600 text-center whitespace-nowrap">
                          {row.applyTime}
                        </td>
                        <td
                          className="px-3 py-2.5 text-sm text-steel-600 text-center max-w-[140px]"
                          title={inspectorsLabel}
                        >
                          <span className="line-clamp-2">{inspectorsLabel}</span>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${st.color}`}
                          >
                            {getVPStatusLabel(row.status)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 sticky right-0 bg-white">
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/project-execute/visual-progress/detail?id=${encodeURIComponent(row.id)}&${q}`,
                                )
                              }
                              className="px-2 py-1 text-xs text-sky-700 border border-sky-200 rounded hover:bg-sky-50 cursor-pointer"
                            >
                              详情
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/project-execute/visual-progress/confirm-sheet?id=${encodeURIComponent(row.id)}&${q}`,
                                )
                              }
                              className="px-2 py-1 text-xs text-teal-700 border border-teal-200 rounded hover:bg-teal-50 cursor-pointer"
                            >
                              形象进度确认表导出
                            </button>
                            <button
                              type="button"
                              onClick={() => setInspectorTarget(row)}
                              className="px-2 py-1 text-xs text-violet-700 border border-violet-200 rounded hover:bg-violet-50 cursor-pointer"
                            >
                              指定检查人
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/project-execute/visual-progress/photos?id=${encodeURIComponent(row.id)}&${q}`,
                                )
                              }
                              className="px-2 py-1 text-xs text-amber-700 border border-amber-200 rounded hover:bg-amber-50 cursor-pointer"
                            >
                              照片上传
                            </button>
                            {row.status === 'submitted' && (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(
                                    `/project-execute/visual-progress/accept?id=${encodeURIComponent(row.id)}&${q}`,
                                  )
                                }
                                className="px-2 py-1 text-xs text-emerald-700 border border-emerald-200 rounded hover:bg-emerald-50 cursor-pointer"
                              >
                                形象进度验收
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <InspectorSelectModal
        open={!!inspectorTarget}
        selected={inspectorTarget?.inspectors || []}
        onClose={() => setInspectorTarget(null)}
        onConfirm={handleConfirmInspectors}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-md bg-steel-800 text-white text-sm shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
