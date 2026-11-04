import { useMemo, useState } from 'react';
import Layout from '@/components/feature/Layout';
import CompletionApplyModal, {
  type CompletionModalMode,
} from '../components/CompletionApplyModal';
import {
  canApplyCompletion,
  formatContractCompleteRatio,
  getCompletionApplicationByProjectId,
  nowApplyTime,
  projectCompletionList,
  projectRunStatusMap,
  upsertCompletionApplication,
  type ProjectCompletionApplication,
  type ProjectCompletionItem,
} from '@/mocks/projectCompletionMocks';

export default function CompletionProjectListPage() {
  const [records, setRecords] = useState<ProjectCompletionItem[]>(() => [...projectCompletionList]);
  const [keyword, setKeyword] = useState('');
  const [runStatus, setRunStatus] = useState('');
  const [completionStatus, setCompletionStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [toast, setToast] = useState('');
  const [fallback, setFallback] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<CompletionModalMode>('create');
  const [activeProject, setActiveProject] = useState<ProjectCompletionItem | null>(null);
  const [activeApp, setActiveApp] = useState<ProjectCompletionApplication | null>(null);
  const [, setAppTick] = useState(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const matched = useMemo(() => {
    return records.filter((p) => {
      if (runStatus && p.runStatus !== runStatus) return false;
      if (completionStatus === '已竣工' && p.completionStatus !== '已竣工') return false;
      if (completionStatus === '未竣工' && p.completionStatus === '已竣工') return false;
      if (!keyword.trim()) return true;
      const q = keyword.trim();
      return (
        p.projectName.includes(q) ||
        p.approvalNo.includes(q) ||
        p.reportDept.includes(q) ||
        p.managerName.includes(q) ||
        p.implementDept.includes(q)
      );
    });
  }, [records, keyword, runStatus, completionStatus]);

  const list = matched.length > 0 ? matched : records;
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const paginated = list.slice((page - 1) * pageSize, page * pageSize);

  const handleSearch = () => {
    setPage(1);
    if (matched.length === 0) {
      setFallback(true);
      showToast('未匹配到数据，已展示全部演示项目');
    } else {
      setFallback(false);
    }
  };

  const refreshApp = (projectId: string) => {
    setActiveApp(getCompletionApplicationByProjectId(projectId) || null);
    setAppTick((t) => t + 1);
  };

  const openApply = (p: ProjectCompletionItem) => {
    if (!canApplyCompletion(p)) {
      showToast(p.runStatus === '终止' ? '项目已终止，不可发起竣工申请' : '项目已竣工，不可重复申请');
      return;
    }
    setActiveProject(p);
    setActiveApp(null);
    setModalMode('create');
    setModalOpen(true);
  };

  const openDetail = (p: ProjectCompletionItem) => {
    const app = getCompletionApplicationByProjectId(p.id);
    if (!app) {
      showToast('该项目暂无竣工申请记录');
      return;
    }
    setActiveProject(p);
    setActiveApp(app);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleSubmit = (data: {
    completeDate: string;
    completeDesc: string;
    remark: string;
    attachments: Record<string, string[]>;
    applicant: string;
    applyTime: string;
  }) => {
    if (!activeProject) return;
    const existing = getCompletionApplicationByProjectId(activeProject.id);
    const app: ProjectCompletionApplication = {
      id: existing?.id || `pca-${activeProject.id}`,
      projectId: activeProject.id,
      projectName: activeProject.projectName,
      approvalNo: activeProject.approvalNo,
      actualAmountYuan: activeProject.actualAmountYuan,
      projectType: activeProject.projectType,
      implementDept: activeProject.implementDept,
      applicant: data.applicant,
      applyTime: data.applyTime || nowApplyTime(),
      completeDate: data.completeDate,
      completeDesc: data.completeDesc,
      remark: data.remark,
      attachments: data.attachments,
      status: '已竣工',
    };
    upsertCompletionApplication(app);
    setRecords((prev) =>
      prev.map((r) =>
        r.id === activeProject.id
          ? { ...r, completionStatus: '已竣工', projectCompleteDate: data.completeDate }
          : r,
      ),
    );
    setModalOpen(false);
    showToast(modalMode === 'edit' ? '竣工申请已修改' : '竣工申请已提交');
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-steel-700';

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5 space-y-4">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">项目交竣工申请</h1>
          <p className="text-xs text-steel-400 mt-0.5">按项目发起竣工申请、查看与修改竣工资料</p>
        </div>

        <div className="rounded-lg border border-steel-200 bg-slate-50/60 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex items-center gap-2 md:col-span-1">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right">关键词</label>
              <input
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setFallback(false);
                }}
                placeholder="项目名称 / 立项号 / 部门 / 负责人"
                className="w-full px-3 py-2 text-sm border border-steel-200 rounded-md bg-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right">运行状态</label>
              <select
                value={runStatus}
                onChange={(e) => {
                  setRunStatus(e.target.value);
                  setFallback(false);
                }}
                className="w-full px-3 py-2 text-sm border border-steel-200 rounded-md bg-white cursor-pointer"
              >
                <option value="">全部</option>
                <option value="正常">正常</option>
                <option value="暂停">暂停</option>
                <option value="终止">终止</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-500 whitespace-nowrap w-20 text-right">竣工状态</label>
              <select
                value={completionStatus}
                onChange={(e) => {
                  setCompletionStatus(e.target.value);
                  setFallback(false);
                }}
                className="w-full px-3 py-2 text-sm border border-steel-200 rounded-md bg-white cursor-pointer"
              >
                <option value="">全部</option>
                <option value="未竣工">未竣工</option>
                <option value="已竣工">已竣工</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-steel-100">
            <button
              type="button"
              onClick={handleSearch}
              className="px-4 py-1.5 text-sm text-white rounded-md cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              查询
            </button>
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setRunStatus('');
                setCompletionStatus('');
                setPage(1);
                setFallback(false);
              }}
              className="px-4 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
            >
              重置
            </button>
            {fallback && <span className="text-xs text-amber-700">未匹配到数据，已展示全部演示项目</span>}
          </div>
        </div>

        <div className="overflow-x-auto border border-steel-200 rounded-lg">
          <table className="w-full text-sm min-w-[1280px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-steel-200">
                <th className={`${thCls} w-14`}>序号</th>
                <th className={thCls}>项目名称</th>
                <th className={thCls}>立项号</th>
                <th className={thCls}>项目类型</th>
                <th className={thCls}>立项日期</th>
                <th className={thCls}>项目提报部门</th>
                <th className={thCls}>项目负责人</th>
                <th className={thCls}>实施主管部门</th>
                <th className={thCls}>项目竣工时间</th>
                <th className={`${thCls} text-center`}>合同竣工数</th>
                <th className={thCls}>状态</th>
                <th className={`${thCls} text-center`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((p, idx) => {
                const st = projectRunStatusMap[p.runStatus];
                const canApply = canApplyCompletion(p);
                return (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className={`${tdCls} text-steel-500`}>{(page - 1) * pageSize + idx + 1}</td>
                    <td className={tdCls}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => openDetail(p)}
                          className="text-sky-600 hover:underline cursor-pointer font-medium text-left"
                        >
                          {p.projectName}
                        </button>
                        {p.runStatus !== '正常' && (
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] border ${st.bg} ${st.color}`}
                          >
                            {st.label}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={`${tdCls} font-mono`}>{p.approvalNo}</td>
                    <td className={tdCls}>{p.projectType}</td>
                    <td className={tdCls}>{p.approvalDate}</td>
                    <td className={tdCls}>{p.reportDept}</td>
                    <td className={tdCls}>
                      {p.managerName}
                      <span className="text-steel-400">（{p.managerPhone}）</span>
                    </td>
                    <td className={tdCls}>{p.implementDept}</td>
                    <td className={tdCls}>{p.projectCompleteDate || '—'}</td>
                    <td className={`${tdCls} text-center text-sky-600 font-medium`}>
                      {formatContractCompleteRatio(p.completedContractCount, p.totalContractCount)}
                    </td>
                    <td className={tdCls}>
                      {p.completionStatus === '已竣工' ? (
                        <span className="text-steel-800">已竣工</span>
                      ) : (
                        <span className="text-steel-400">—</span>
                      )}
                    </td>
                    <td className={`${tdCls} text-center`}>
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          disabled={!canApply}
                          onClick={() => openApply(p)}
                          className={`text-sm cursor-pointer ${
                            canApply
                              ? 'text-sky-600 hover:underline'
                              : 'text-steel-300 cursor-not-allowed'
                          }`}
                        >
                          竣工申请
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetail(p)}
                          className="text-sm text-sky-600 hover:underline cursor-pointer"
                        >
                          详情
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-sm text-steel-500">
          <span>
            共 {list.length} 条 · 第 {page}/{totalPages} 页
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((v) => Math.max(1, v - 1))}
              className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
              className="px-3 py-1 border border-steel-200 rounded-md disabled:opacity-40 cursor-pointer"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      <CompletionApplyModal
        open={modalOpen}
        mode={modalMode}
        project={activeProject}
        application={activeApp}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        onEdit={
          modalMode === 'view' && activeProject && activeProject.runStatus !== '终止'
            ? () => {
                if (activeProject) refreshApp(activeProject.id);
                setModalMode('edit');
              }
            : undefined
        }
      />

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
