import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocumentBasePath } from '../useDocumentBasePath';
import Layout from '@/components/feature/Layout';
import {
  AMOUNT_SUPPLEMENT_STATUSES,
  amountSupplementStatusStyle,
  canCreateAmountSupplement,
  formatYuan,
  getAmountSupplementById,
  getAmountSupplementsByContractId,
  getApprovedAmountSupplementTotal,
  getContractContext,
  isOpenQuotationMethod,
  type AmountSupplementStatus,
  type ContractAmountSupplement,
} from '@/mocks/contractAmountSupplementMocks';
import {
  buildContractFullName,
  formatCurrency,
  getContractTextFileName,
} from '@/mocks/contractDocumentMocks';
import ContractTextPreviewModal, {
  buildPreviewFromDocument,
} from '../components/ContractTextPreviewModal';
import AmountSupplementFormModal from './components/AmountSupplementFormModal';

export default function ContractAmountSupplementListPage() {
  const navigate = useNavigate();
  const basePath = useDocumentBasePath();
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get('contractId') || '';
  const contract = useMemo(() => getContractContext(contractId), [contractId]);

  const [tick, setTick] = useState(0);
  const [statusFilter, setStatusFilter] = useState<AmountSupplementStatus | ''>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [jumpPage, setJumpPage] = useState('1');
  const [previewOpen, setPreviewOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [activeRecord, setActiveRecord] = useState<ContractAmountSupplement | null>(null);

  const allRows = useMemo(() => {
    void tick;
    return getAmountSupplementsByContractId(contractId);
  }, [contractId, tick]);

  const filtered = useMemo(() => {
    if (!statusFilter) return allRows;
    return allRows.filter((r) => r.status === statusFilter);
  }, [allRows, statusFilter]);

  const displayList = filtered.length > 0 || !statusFilter ? filtered : allRows;
  const usedFallback = filtered.length === 0 && !!statusFilter && displayList.length > 0;

  const approvedTotal = useMemo(() => {
    void tick;
    return getApprovedAmountSupplementTotal(contractId);
  }, [contractId, tick]);

  const totalPages = Math.max(1, Math.ceil(displayList.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pageRows = displayList.slice((page - 1) * pageSize, page * pageSize);

  const refresh = () => setTick((t) => t + 1);

  const openAdd = () => {
    if (!contract || !canCreateAmountSupplement(contract)) return;
    setActiveRecord(null);
    setModalMode('add');
    setModalOpen(true);
  };

  const openView = (row: ContractAmountSupplement) => {
    setActiveRecord(getAmountSupplementById(row.id) || row);
    setModalMode('view');
    setModalOpen(true);
  };

  const openEdit = (row: ContractAmountSupplement) => {
    setActiveRecord(getAmountSupplementById(row.id) || row);
    setModalMode('edit');
    setModalOpen(true);
  };

  const renderPages = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 9) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  if (!contract) {
    return (
      <Layout>
        <div className="bg-white rounded-lg border border-steel-200 p-10 text-center">
          <p className="text-sm text-steel-500 mb-4">未找到对应合同</p>
          <button
            type="button"
            onClick={() => navigate(basePath)}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md cursor-pointer hover:bg-slate-50"
          >
            返回合同资料
          </button>
        </div>
      </Layout>
    );
  }

  const allowAdd = canCreateAmountSupplement(contract);
  const fullName = buildContractFullName(contract.projectName, contract.contractNameSuffix) || contract.contractName;
  const textFile = getContractTextFileName(contract);

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(basePath)}
              className="w-8 h-8 flex items-center justify-center rounded-md border border-steel-200 text-steel-500 hover:bg-slate-50 cursor-pointer"
              title="返回"
            >
              <i className="ri-arrow-left-line" />
            </button>
            <h1 className="text-lg font-semibold text-steel-900">合同金额增补</h1>
          </div>
          <span
            className={`px-2 py-0.5 text-xs rounded ${
              allowAdd
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                : 'bg-slate-100 text-steel-500'
            }`}
          >
            报价方式：{contract.quotationMethod || '—'}
            {isOpenQuotationMethod(contract.quotationMethod || '')
              ? '（开口合同）'
              : '（非开口合同）'}
          </span>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3 text-sm">
            <div className="md:col-span-2">
              <div className="text-xs text-steel-400 mb-0.5">合同名称</div>
              <div className="font-medium text-steel-800 break-all">{fullName}</div>
            </div>
            <div>
              <div className="text-xs text-steel-400 mb-0.5">合同号</div>
              <div className="font-medium text-steel-800 font-mono">{contract.contractNo}</div>
            </div>
            <div>
              <div className="text-xs text-steel-400 mb-0.5">修正合同金额</div>
              <div className="font-semibold text-steel-800 font-mono">
                {formatCurrency(contract.revisedContractAmount ?? contract.contractAmount)} 元
              </div>
            </div>
            <div>
              <div className="text-xs text-steel-400 mb-0.5">合同附件</div>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1 text-sky-600 hover:underline cursor-pointer"
              >
                <i className="ri-file-text-line" />
                <span className="truncate max-w-[220px]">{textFile}</span>
              </button>
            </div>
            <div>
              <div className="text-xs text-steel-400 mb-0.5">合同累计增补金额</div>
              <div className="font-semibold text-sky-700 font-mono">{formatYuan(approvedTotal)} 元</div>
              <p className="text-[11px] text-steel-400 mt-0.5">已通过增补合计</p>
            </div>
            <div className="md:col-span-2 lg:col-span-3 rounded-md border border-steel-100 bg-slate-50/80 px-3 py-2.5">
              <div className="text-xs text-steel-400 mb-1.5">项目基本信息</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-sm text-steel-700">
                <span>立项号：{contract.approvalNo || '—'}</span>
                <span>项目名称：{contract.projectName || '—'}</span>
                <span>实施主管部门：{contract.implementUnit || '—'}</span>
                <span>项目负责人：{contract.projectManager || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 flex items-start gap-2">
          <i className="ri-error-warning-line text-base mt-0.5 shrink-0" />
          <span>仅开口合同可以发起金额增补（报价方式为综合单价、费率、EMC）</span>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-steel-100 flex items-center justify-between gap-3 flex-wrap">
            <button
              type="button"
              disabled={!allowAdd}
              onClick={openAdd}
              className={`px-4 py-1.5 text-sm text-white rounded-md cursor-pointer flex items-center gap-1 ${
                allowAdd ? '' : 'opacity-50 cursor-not-allowed'
              }`}
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
              title={allowAdd ? '新增金额增补' : '仅已签订的开口合同可新增'}
            >
              <i className="ri-add-line" />
              新增
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-steel-500">状态筛选</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as AmountSupplementStatus | '');
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 text-sm border border-steel-200 rounded-md bg-white cursor-pointer"
              >
                <option value="">全部</option>
                {AMOUNT_SUPPLEMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {usedFallback && (
                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                  无匹配记录，已回退全部演示数据
                </span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead>
                <tr className="bg-slate-50 text-steel-600 border-b border-steel-200">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold w-16">序号</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold">增补单号</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold">申请人</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold">申请时间</th>
                  <th className="px-3 py-2.5 text-right text-xs font-semibold">增补金额(元)</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold">状态</th>
                  <th className="px-3 py-2.5 text-left text-xs font-semibold w-36">操作</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-12 text-center text-steel-400">
                      暂无金额增补记录，可点击「新增」发起
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row, idx) => (
                    <tr key={row.id} className="border-b border-steel-100 hover:bg-slate-50/60">
                      <td className="px-3 py-2.5 text-steel-500">{(page - 1) * pageSize + idx + 1}</td>
                      <td className="px-3 py-2.5 font-mono text-steel-800 whitespace-nowrap">
                        {row.supplementNo || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-steel-800">{row.applicant}</td>
                      <td className="px-3 py-2.5 text-steel-700 tabular-nums">{row.applyTime}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-steel-800 font-medium">
                        {formatYuan(row.amount)}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-xs ${
                            amountSupplementStatusStyle[row.status]
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openView(row)}
                            className="text-sky-600 hover:underline cursor-pointer text-sm"
                          >
                            详情
                          </button>
                          {row.status === '已驳回' && allowAdd && (
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="text-sky-600 hover:underline cursor-pointer text-sm"
                            >
                              修改
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-steel-100 flex-wrap text-xs text-steel-500">
            <span>
              共 {displayList.length} 条记录 第 {page} / {totalPages} 页
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 flex items-center justify-center border rounded disabled:opacity-40 cursor-pointer"
              >
                <i className="ri-arrow-left-s-line" />
              </button>
              {renderPages().map((p, i) =>
                p === '...' ? (
                  <span key={`e-${i}`} className="px-1">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCurrentPage(p)}
                    className={`min-w-7 h-7 px-1.5 border rounded cursor-pointer ${
                      p === page ? 'bg-sky-500 text-white border-sky-500' : 'hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 flex items-center justify-center border rounded disabled:opacity-40 cursor-pointer"
              >
                <i className="ri-arrow-right-s-line" />
              </button>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="ml-2 px-2 py-1 border rounded bg-white cursor-pointer"
              >
                {[10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} 条/页
                  </option>
                ))}
              </select>
              <span className="ml-2">跳至</span>
              <input
                value={jumpPage}
                onChange={(e) => setJumpPage(e.target.value.replace(/\D/g, ''))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const n = Math.min(totalPages, Math.max(1, Number(jumpPage) || 1));
                    setCurrentPage(n);
                    setJumpPage(String(n));
                  }
                }}
                className="w-12 px-1.5 py-1 border rounded text-center"
              />
              <span>页</span>
            </div>
          </div>
        </div>
      </div>

      <AmountSupplementFormModal
        open={modalOpen}
        mode={modalMode}
        contract={contract}
        record={activeRecord}
        onClose={() => setModalOpen(false)}
        onSaved={refresh}
      />

      {previewOpen && (
        <ContractTextPreviewModal
          open
          {...buildPreviewFromDocument(contract)}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </Layout>
  );
}
