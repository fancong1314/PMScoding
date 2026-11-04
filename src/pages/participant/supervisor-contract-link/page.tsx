import { useEffect, useMemo, useRef, useState } from 'react';
import Layout from '@/components/feature/Layout';
import {
  buildContractFullName,
  calcDaysBetween,
  CONTRACT_AMOUNT_FIELD_TIPS,
  formatCurrency,
  type ContractDocument,
} from '@/mocks/contractDocumentMocks';
import {
  getNonSupervisorContracts,
  getOrCreateLink,
  getSupervisorContractsByProject,
  getSupervisorLinkMap,
  upsertSupervisorLink,
  type SupervisorContractLink,
} from '@/mocks/supervisorContractLinkMocks';

function AmountTipHeader({ label, tip }: { label: string; tip: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label}
      <i className="ri-question-line text-slate-400 text-xs cursor-help" title={tip} />
    </span>
  );
}

type EditField = 'name' | 'phone' | null;

export default function SupervisorContractLinkPage() {
  const [filters, setFilters] = useState({
    approvalNo: '',
    projectName: '',
    contractName: '',
    contractNo: '',
    contractor: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;
  const [toast, setToast] = useState('');
  const [linkMap, setLinkMap] = useState<Record<string, SupervisorContractLink>>(() => getSupervisorLinkMap());
  const [openSelectId, setOpenSelectId] = useState('');
  const [editing, setEditing] = useState<{ id: string; field: EditField }>({ id: '', field: null });
  const [editValue, setEditValue] = useState('');
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  useEffect(() => {
    if (!openSelectId) return;
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenSelectId('');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [openSelectId]);

  useEffect(() => {
    if (editing.field && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const baseList = useMemo(() => getNonSupervisorContracts(), []);

  const filtered = useMemo(() => {
    return baseList.filter((c) => {
      if (filters.approvalNo && !c.approvalNo.includes(filters.approvalNo.trim())) return false;
      if (filters.projectName && !(c.projectName || '').includes(filters.projectName.trim())) return false;
      const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
      if (filters.contractName && !fullName.includes(filters.contractName.trim())) return false;
      if (filters.contractNo && !c.contractNo.includes(filters.contractNo.trim())) return false;
      if (
        filters.contractor &&
        !(c.contractorName || '').includes(filters.contractor.trim()) &&
        !(c.contractorNo || '').includes(filters.contractor.trim())
      ) {
        return false;
      }
      return true;
    });
  }, [baseList, filters]);

  const displayList = filtered.length > 0 ? filtered : baseList;
  const filterFallback = filtered.length === 0 && Object.values(filters).some(Boolean);
  const totalPages = Math.max(1, Math.ceil(displayList.length / pageSize));
  const paginated = displayList.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleReset = () => {
    setFilters({
      approvalNo: '',
      projectName: '',
      contractName: '',
      contractNo: '',
      contractor: '',
    });
    setCurrentPage(1);
  };

  const refreshLinks = () => setLinkMap(getSupervisorLinkMap());

  const bindSupervisor = (contract: ContractDocument, supervisor: ContractDocument | null) => {
    const prev = getOrCreateLink(contract.id);
    const next: SupervisorContractLink = {
      ...prev,
      contractId: contract.id,
      linkedSupervisorContractId: supervisor?.id || '',
      linkedSupervisorContractName: supervisor
        ? buildContractFullName(supervisor.projectName, supervisor.contractNameSuffix) || supervisor.contractName
        : '',
      supervisorManagerName: supervisor
        ? supervisor.supervisorEngineer || supervisor.handlerName || prev.supervisorManagerName
        : prev.supervisorManagerName,
      supervisorManagerPhone: supervisor
        ? supervisor.handlerPhone || prev.supervisorManagerPhone
        : prev.supervisorManagerPhone,
    };
    upsertSupervisorLink(next);
    refreshLinks();
    setOpenSelectId('');
    showToast(supervisor ? '已关联监理合同' : '已清除关联监理合同');
  };

  const startEdit = (contractId: string, field: 'name' | 'phone') => {
    const link = linkMap[contractId] || getOrCreateLink(contractId);
    setEditing({ id: contractId, field });
    setEditValue(field === 'name' ? link.supervisorManagerName : link.supervisorManagerPhone);
    setOpenSelectId('');
  };

  const commitEdit = () => {
    if (!editing.id || !editing.field) return;
    const prev = getOrCreateLink(editing.id);
    const next: SupervisorContractLink = {
      ...prev,
      supervisorManagerName: editing.field === 'name' ? editValue.trim() : prev.supervisorManagerName,
      supervisorManagerPhone: editing.field === 'phone' ? editValue.trim() : prev.supervisorManagerPhone,
    };
    upsertSupervisorLink(next);
    refreshLinks();
    setEditing({ id: '', field: null });
    showToast(editing.field === 'name' ? '监理负责人名称已更新' : '监理负责人电话已更新');
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-slate-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-slate-700 whitespace-nowrap';

  return (
    <Layout>
      <div>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-800 mb-1">监理合同关联</h2>
          <p className="text-sm text-slate-500">
            展示非监理合同列表，可为当前项目下的非监理合同绑定监理合同并维护监理负责人信息
          </p>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 mb-4" style={{ border: '1px solid #e8edf3' }}>
          <div className="flex flex-wrap items-end gap-3">
            {(
              [
                { key: 'approvalNo', label: '立项号', placeholder: '立项号' },
                { key: 'projectName', label: '项目名称', placeholder: '项目名称' },
                { key: 'contractName', label: '合同名称', placeholder: '合同名称' },
                { key: 'contractNo', label: '合同编号', placeholder: '合同编号' },
                { key: 'contractor', label: '合同供应商', placeholder: '供应商名称/编号' },
              ] as const
            ).map((f) => (
              <div key={f.key} className="flex flex-col gap-1">
                <label className="text-xs text-slate-600 font-medium">{f.label}</label>
                <input
                  type="text"
                  value={filters[f.key]}
                  onChange={(e) => {
                    setFilters((prev) => ({ ...prev, [f.key]: e.target.value }));
                    setCurrentPage(1);
                  }}
                  placeholder={f.placeholder}
                  className="h-9 w-40 px-3 text-sm border border-slate-300 rounded-md bg-white outline-none focus:border-sky-500"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className="px-4 py-1.5 text-sm text-white bg-sky-600 rounded-md hover:bg-sky-700 cursor-pointer"
            >
              查询
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-1.5 text-sm text-slate-600 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
            >
              重置
            </button>
          </div>
          {filterFallback && (
            <p className="mt-2 text-xs text-amber-600">未找到匹配数据，已展示全部非监理合同演示数据</p>
          )}
        </div>

        <div className="overflow-x-auto bg-white rounded-lg" style={{ border: '1px solid #e8edf3' }}>
          <table className="w-full text-sm min-w-[1500px]">
            <thead className="bg-slate-50">
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <th className={`sticky left-0 bg-slate-50 z-10 ${thCls} min-w-[220px]`}>合同名称</th>
                <th className={`${thCls} min-w-[110px]`}>立项号</th>
                <th className={`${thCls} min-w-[120px]`}>合同编号</th>
                <th className={`${thCls} min-w-[150px]`}>项目名称</th>
                <th className={`${thCls} min-w-[200px]`}>合同供应商</th>
                <th className={`${thCls} min-w-[130px]`}>合同类型</th>
                <th className={`${thCls} min-w-[100px]`}>签订日期</th>
                <th className={`${thCls} text-right min-w-[80px]`}>工期(天)</th>
                <th className={`${thCls} text-right min-w-[140px]`}>
                  <AmountTipHeader label="合同签订金额(元)" tip={CONTRACT_AMOUNT_FIELD_TIPS.signed} />
                </th>
                <th className={`${thCls} text-right min-w-[140px]`}>
                  <AmountTipHeader label="修正合同金额(元)" tip={CONTRACT_AMOUNT_FIELD_TIPS.revised} />
                </th>
                <th className={`${thCls} min-w-[90px]`}>经办人</th>
                <th className={`${thCls} min-w-[220px]`}>关联监理合同</th>
                <th className={`${thCls} min-w-[130px]`}>监理负责人名称</th>
                <th className={`${thCls} min-w-[140px]`}>监理负责人电话</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((c) => {
                const fullName = buildContractFullName(c.projectName, c.contractNameSuffix) || c.contractName;
                const days = calcDaysBetween(c.planStartDate, c.planEndDate);
                const link = linkMap[c.id] || getOrCreateLink(c.id);
                const supervisors = getSupervisorContractsByProject(c.approvalNo);
                const isSelectOpen = openSelectId === c.id;

                return (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50 transition-colors group"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                  >
                    <td
                      className={`sticky left-0 bg-white group-hover:bg-slate-50 z-10 ${tdCls} max-w-[240px] overflow-hidden text-ellipsis font-medium`}
                      title={fullName}
                    >
                      {fullName}
                    </td>
                    <td className={tdCls}>{c.approvalNo}</td>
                    <td className={`${tdCls} font-medium`}>{c.contractNo}</td>
                    <td className={`${tdCls} max-w-[160px] overflow-hidden text-ellipsis`} title={c.projectName}>
                      {c.projectName || '—'}
                    </td>
                    <td className={tdCls}>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-slate-800">{c.contractorName || '—'}</span>
                        <span className="text-[11px] text-slate-400">{c.contractorNo || '—'}</span>
                      </div>
                    </td>
                    <td className={tdCls}>{c.businessType || '—'}</td>
                    <td className={tdCls}>{c.contractDate}</td>
                    <td className={`${tdCls} text-right`}>{days || '—'}</td>
                    <td className={`${tdCls} text-right font-mono`} title={CONTRACT_AMOUNT_FIELD_TIPS.signed}>
                      {formatCurrency(c.contractAmount)}
                    </td>
                    <td className={`${tdCls} text-right font-mono`} title={CONTRACT_AMOUNT_FIELD_TIPS.revised}>
                      {formatCurrency(c.revisedContractAmount ?? c.contractAmount)}
                    </td>
                    <td className={`${tdCls} text-slate-600`}>{c.handlerName || '—'}</td>

                    <td className={`${tdCls} relative`} style={{ overflow: 'visible' }}>
                      <div ref={isSelectOpen ? dropdownRef : undefined} className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenSelectId(isSelectOpen ? '' : c.id)}
                          className="w-full min-w-[200px] flex items-center justify-between gap-2 px-2 py-1.5 text-left text-sm border border-slate-200 rounded-md bg-white hover:border-sky-400 cursor-pointer"
                          title="点击选择当前项目下的监理合同"
                        >
                          <span
                            className={`truncate ${link.linkedSupervisorContractName ? 'text-slate-800' : 'text-slate-400'}`}
                          >
                            {link.linkedSupervisorContractName || '点击关联监理合同'}
                          </span>
                          <i className={`ri-arrow-${isSelectOpen ? 'up' : 'down'}-s-line text-slate-400 shrink-0`} />
                        </button>
                        {isSelectOpen && (
                          <div
                            className="absolute left-0 top-full mt-1 z-30 w-72 max-h-56 overflow-y-auto bg-white rounded-md shadow-lg"
                            style={{ border: '1px solid #e2e8f0' }}
                          >
                            <button
                              type="button"
                              onClick={() => bindSupervisor(c, null)}
                              className="w-full px-3 py-2 text-left text-sm text-slate-500 hover:bg-slate-50 cursor-pointer"
                            >
                              清除关联
                            </button>
                            {supervisors.length === 0 ? (
                              <div className="px-3 py-2 text-sm text-slate-400">当前项目暂无监理合同</div>
                            ) : (
                              supervisors.map((s) => {
                                const sName =
                                  buildContractFullName(s.projectName, s.contractNameSuffix) || s.contractName;
                                const selected = link.linkedSupervisorContractId === s.id;
                                return (
                                  <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => bindSupervisor(c, s)}
                                    className={`w-full px-3 py-2 text-left text-sm hover:bg-sky-50 cursor-pointer ${
                                      selected ? 'bg-sky-50 text-sky-700' : 'text-slate-700'
                                    }`}
                                  >
                                    <div className="font-medium truncate">{sName}</div>
                                    <div className="text-[11px] text-slate-400">{s.contractNo}</div>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className={tdCls}>
                      {editing.id === c.id && editing.field === 'name' ? (
                        <input
                          ref={inputRef}
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={commitEdit}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit();
                            if (e.key === 'Escape') setEditing({ id: '', field: null });
                          }}
                          className="w-full h-8 px-2 text-sm border border-sky-400 rounded-md outline-none"
                          placeholder="输入监理负责人姓名"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(c.id, 'name')}
                          className={`w-full text-left px-1 py-1 rounded hover:bg-sky-50 cursor-pointer ${
                            link.supervisorManagerName ? 'text-slate-800' : 'text-slate-400'
                          }`}
                          title="点击输入监理负责人名称"
                        >
                          {link.supervisorManagerName || '点击输入'}
                        </button>
                      )}
                    </td>

                    <td className={tdCls}>
                      {editing.id === c.id && editing.field === 'phone' ? (
                        <input
                          ref={inputRef}
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={commitEdit}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit();
                            if (e.key === 'Escape') setEditing({ id: '', field: null });
                          }}
                          className="w-full h-8 px-2 text-sm border border-sky-400 rounded-md outline-none"
                          placeholder="输入联系电话"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(c.id, 'phone')}
                          className={`w-full text-left px-1 py-1 rounded hover:bg-sky-50 cursor-pointer ${
                            link.supervisorManagerPhone ? 'text-slate-800' : 'text-slate-400'
                          }`}
                          title="点击输入监理负责人电话"
                        >
                          {link.supervisorManagerPhone || '点击输入'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between mt-4 text-sm text-slate-600">
          <span>
            共 {displayList.length} 条，第 {currentPage}/{totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 border border-slate-300 rounded disabled:opacity-40 cursor-pointer"
            >
              上一页
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 border border-slate-300 rounded disabled:opacity-40 cursor-pointer"
            >
              下一页
            </button>
          </div>
        </div>

        {toast && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-md shadow-lg">
            {toast}
          </div>
        )}
      </div>
    </Layout>
  );
}
