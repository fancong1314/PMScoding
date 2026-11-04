import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  FormViewBlock,
  FormViewItem,
} from '@/components/feature/FormLayout';
import {
  getPendingChangeByMember,
  getPendingLeaveByMember,
  isKeyPersonType,
  mockConstructionChangeApplies,
  mockConstructionContracts,
  mockConstructionLeaveApplies,
  mockConstructionMembers,
  mockConstructionProjects,
  type ConstructionChangeApply,
  type ConstructionLeaveApply,
  type ConstructionMember,
} from '@/mocks/constructionMemberMocks';
import ChangeApproveModal from './components/ChangeApproveModal';
import LeaveApproveModal from './components/LeaveApproveModal';
import OperationLogModal from './components/OperationLogModal';

export default function ConstructionMemberDetailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = parseInt(searchParams.get('projectId') || '1', 10);

  const project = useMemo(
    () => mockConstructionProjects.find((p) => p.id === projectId) || mockConstructionProjects[0],
    [projectId],
  );

  const projectContracts = useMemo(
    () => mockConstructionContracts.filter((c) => c.projectId === projectId),
    [projectId],
  );

  const [activeContractId, setActiveContractId] = useState<number>(projectContracts[0]?.id || 0);
  const [searchName, setSearchName] = useState('');
  const [contractSearchKeyword, setContractSearchKeyword] = useState('');
  const [toast, setToast] = useState('');
  const [tick, setTick] = useState(0);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailMember, setDetailMember] = useState<ConstructionMember | null>(null);
  const [changeApply, setChangeApply] = useState<ConstructionChangeApply | null>(null);
  const [leaveApply, setLeaveApply] = useState<ConstructionLeaveApply | null>(null);
  const [showOpLog, setShowOpLog] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const filteredContracts = useMemo(() => {
    if (!contractSearchKeyword.trim()) return projectContracts;
    const kw = contractSearchKeyword.trim().toLowerCase();
    const hit = projectContracts.filter(
      (c) => c.contractName.toLowerCase().includes(kw) || c.contractNo.toLowerCase().includes(kw),
    );
    return hit.length > 0 ? hit : projectContracts;
  }, [projectContracts, contractSearchKeyword]);

  const contractMembers = useMemo(() => {
    void tick;
    return mockConstructionMembers.filter((m) => m.contractId === activeContractId);
  }, [activeContractId, tick]);

  const nameMatched = useMemo(() => {
    if (!searchName.trim()) return contractMembers;
    const kw = searchName.trim().toLowerCase();
    return contractMembers.filter(
      (m) => m.name.toLowerCase().includes(kw) || m.personType.includes(kw) || m.companyName.includes(kw),
    );
  }, [contractMembers, searchName]);

  const nameFallback = Boolean(searchName.trim()) && nameMatched.length === 0;
  const activeMembers = nameFallback ? contractMembers : nameMatched;

  const activeContract = projectContracts.find((c) => c.id === activeContractId);

  const handleContractSelect = useCallback((contractId: number) => {
    setActiveContractId(contractId);
    setSearchName('');
  }, []);

  const openDetail = (member: ConstructionMember) => {
    setDetailMember(member);
    setShowDetailModal(true);
  };

  const handleChangeApprove = (result: '通过' | '不通过', reason: string) => {
    if (!changeApply) return;
    const target = mockConstructionChangeApplies.find((a) => a.id === changeApply.id);
    if (target) {
      target.status = result === '通过' ? 'approved' : 'rejected';
      target.approveResult = result;
      target.approveReason = reason;
      target.approver = '管理员';
      target.approveTime = new Date().toISOString().replace('T', ' ').slice(0, 19);
      if (result === '通过') {
        const member = mockConstructionMembers.find((m) => m.id === target.memberId);
        if (member) {
          member.name = target.newName;
          member.phone = target.newPhone;
          member.idCard = target.newIdCard;
          member.entryTime = target.newEntryTime;
        }
      }
    }
    setChangeApply(null);
    setTick((t) => t + 1);
    showToast(result === '通过' ? '变更审批已通过' : '变更审批已驳回');
  };

  const handleLeaveApprove = (result: '通过' | '不通过', reason: string) => {
    if (!leaveApply) return;
    const target = mockConstructionLeaveApplies.find((a) => a.id === leaveApply.id);
    if (target) {
      target.status = result === '通过' ? 'approved' : 'rejected';
      target.approveResult = result;
      target.approveReason = reason;
      target.approver = '管理员';
      target.approveTime = new Date().toISOString().replace('T', ' ').slice(0, 19);
    }
    setLeaveApply(null);
    setTick((t) => t + 1);
    showToast(result === '通过' ? '请假审批已通过' : '请假审批已驳回');
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2 text-xs text-steel-700 whitespace-nowrap';

  return (
    <Layout>
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[200] px-4 py-2.5 bg-steel-800 text-white rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/participant/construction-member')}
            className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 hover:bg-slate-50 text-steel-600 cursor-pointer"
          >
            <i className="ri-arrow-left-line" />
          </button>
          <div>
            <h1 className="text-base font-semibold text-steel-900">{project.projectName}</h1>
            <p className="text-xs text-steel-400 mt-0.5">
              立项号：{project.projectNumber} · 项目提报单位：{project.ownerUnit} · {project.projectType}
            </p>
          </div>
        </div>

        <div className="flex gap-4" style={{ minHeight: 'calc(100vh - 220px)' }}>
          <div className="w-64 flex-shrink-0 bg-white rounded-lg border border-steel-200 overflow-hidden flex flex-col">
            <div className="p-3 border-b border-steel-200 bg-slate-50">
              <p className="text-xs font-semibold text-steel-700 mb-2">合同列表</p>
              <div className="relative">
                <i className="ri-search-line absolute left-2.5 top-1/2 -translate-y-1/2 text-steel-400 text-xs" />
                <input
                  type="text"
                  value={contractSearchKeyword}
                  onChange={(e) => setContractSearchKeyword(e.target.value)}
                  placeholder="合同名称 / 编号"
                  className="w-full h-8 pl-7 pr-3 text-xs border border-steel-200 rounded-md bg-white text-steel-800 outline-none focus:border-primary-500"
                />
              </div>
            </div>
            <div className="overflow-y-auto flex-1" style={{ maxHeight: 'calc(100vh - 300px)' }}>
              {filteredContracts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleContractSelect(c.id)}
                  className={`w-full text-left px-3 py-2.5 text-xs transition-colors cursor-pointer border-l-2 border-b border-slate-100 ${
                    activeContractId === c.id
                      ? 'bg-primary-50 text-primary-700 border-l-primary-500 font-medium'
                      : 'text-steel-700 hover:bg-slate-50 border-l-transparent'
                  }`}
                >
                  <div className="truncate">{c.contractName}</div>
                  <div className={`font-mono mt-0.5 ${activeContractId === c.id ? 'text-primary-400' : 'text-steel-400'}`}>
                    {c.contractNo}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 bg-white rounded-lg border border-steel-200 overflow-hidden flex flex-col min-w-0">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-steel-200 flex-wrap bg-slate-50/80">
              <div>
                <p className="text-sm font-semibold text-steel-800">施工成员列表</p>
                <p className="text-[11px] text-steel-400 mt-0.5">
                  仅项目经理、项目负责人可办理变更审批与请假审批
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowOpLog(true)}
                  className="h-8 px-3 text-xs text-violet-700 border border-violet-200 rounded-md bg-violet-50 hover:bg-violet-100 cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-history-line mr-1" />
                  操作记录
                </button>
                <div className="relative">
                  <i className="ri-search-line absolute left-2 top-1/2 -translate-y-1/2 text-steel-400 text-xs" />
                  <input
                    type="text"
                    value={searchName}
                    onChange={(e) => setSearchName(e.target.value)}
                    placeholder="姓名 / 岗位 / 企业"
                    className="h-8 w-44 pl-6 pr-2 text-xs border border-steel-200 rounded-md bg-white outline-none focus:border-primary-500"
                  />
                </div>
              </div>
            </div>

            {nameFallback && (
              <div className="px-4 py-2 text-xs text-amber-700 bg-amber-50 border-b border-amber-100">
                未匹配到结果，已回退展示当前合同全部成员
              </div>
            )}

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-sm min-w-[1100px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-steel-200">
                    <th className={thCls}>序号</th>
                    <th className={thCls}>姓名</th>
                    <th className={thCls}>人员类型</th>
                    <th className={thCls}>企业名称</th>
                    <th className={thCls}>身份证号</th>
                    <th className={thCls}>手机号</th>
                    <th className={thCls}>资质附件</th>
                    <th className={thCls}>入场时间</th>
                    <th className={thCls}>结束入场时间</th>
                    <th className={`${thCls} text-center`}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {activeMembers.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-12 text-steel-400 text-sm">暂无成员数据</td>
                    </tr>
                  ) : (
                    activeMembers.map((m, idx) => {
                      const pendingChange = isKeyPersonType(m.personType) ? getPendingChangeByMember(m.id) : undefined;
                      const pendingLeave = isKeyPersonType(m.personType) ? getPendingLeaveByMember(m.id) : undefined;
                      return (
                        <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className={tdCls}>{idx + 1}</td>
                          <td className={`${tdCls} font-medium text-steel-800`}>
                            {m.name}
                            {isKeyPersonType(m.personType) && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] bg-violet-50 text-violet-600 border border-violet-100">关键</span>
                            )}
                          </td>
                          <td className={tdCls}>{m.personType}</td>
                          <td className={`${tdCls} max-w-[140px] truncate`} title={m.companyName}>{m.companyName}</td>
                          <td className={`${tdCls} font-mono`}>{m.idCard}</td>
                          <td className={`${tdCls} font-mono`}>{m.phone}</td>
                          <td className={tdCls}>
                            <button type="button" className="text-primary-600 hover:underline cursor-pointer truncate max-w-[120px]">
                              {m.attachmentName}
                            </button>
                          </td>
                          <td className={tdCls}>{m.entryTime}</td>
                          <td className={tdCls}>{m.exitTime}</td>
                          <td className={`${tdCls} text-center`}>
                            <div className="flex items-center justify-center gap-1 flex-wrap">
                              <button
                                type="button"
                                onClick={() => openDetail(m)}
                                className="px-2 py-0.5 text-xs text-steel-600 border border-steel-200 rounded hover:bg-slate-50 cursor-pointer"
                              >
                                查看
                              </button>
                              {pendingChange && (
                                <button
                                  type="button"
                                  onClick={() => setChangeApply(pendingChange)}
                                  className="px-2 py-0.5 text-xs text-amber-700 border border-amber-200 rounded bg-amber-50 hover:bg-amber-100 cursor-pointer"
                                >
                                  变更审批
                                </button>
                              )}
                              {pendingLeave && (
                                <button
                                  type="button"
                                  onClick={() => setLeaveApply(pendingLeave)}
                                  className="px-2 py-0.5 text-xs text-sky-700 border border-sky-200 rounded bg-sky-50 hover:bg-sky-100 cursor-pointer"
                                >
                                  请假审批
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

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-steel-200 text-xs text-steel-500">
              <span>共 {activeMembers.length} 名成员</span>
            </div>
          </div>
        </div>
      </div>

      {showDetailModal && detailMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowDetailModal(false)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[88vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-steel-200">
              <h3 className="text-sm font-semibold text-steel-900">施工成员详情</h3>
              <button type="button" onClick={() => setShowDetailModal(false)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-100 text-steel-400 cursor-pointer">
                <i className="ri-close-line" />
              </button>
            </div>
            <div className="px-5 py-4 overflow-y-auto space-y-4">
              <FormViewBlock title="基本信息">
                <FormViewItem label="姓名" value={detailMember.name} />
                <FormViewItem label="人员类型" value={detailMember.personType} />
                <FormViewItem label="身份证号" value={detailMember.idCard} />
                <FormViewItem label="手机号" value={detailMember.phone} />
                <FormViewItem label="企业名称" value={detailMember.companyName} fullWidth />
                <FormViewItem label="合同名称" value={detailMember.contractName} fullWidth />
                <FormViewItem label="合同编号" value={detailMember.contractNo} />
                <FormViewItem label="资质附件" value={detailMember.attachmentName} />
                <FormViewItem label="入场时间" value={detailMember.entryTime} />
                <FormViewItem label="结束入场时间" value={detailMember.exitTime} />
              </FormViewBlock>
            </div>
            <div className="flex justify-end px-5 py-3 border-t border-steel-200">
              <button type="button" onClick={() => setShowDetailModal(false)} className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer">
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {changeApply && (
        <ChangeApproveModal
          apply={changeApply}
          onClose={() => setChangeApply(null)}
          onSubmit={handleChangeApprove}
        />
      )}

      {leaveApply && (
        <LeaveApproveModal
          apply={leaveApply}
          onClose={() => setLeaveApply(null)}
          onSubmit={handleLeaveApprove}
        />
      )}

      {showOpLog && (
        <OperationLogModal
          contractId={activeContractId}
          contractName={activeContract?.contractName || ''}
          onClose={() => setShowOpLog(false)}
        />
      )}
    </Layout>
  );
}
