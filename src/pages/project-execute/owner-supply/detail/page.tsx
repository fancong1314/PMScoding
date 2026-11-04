import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  formatWan,
  formatYuan,
  getOwnerSupplyMaterialsByProjectId,
  getOwnerSupplyProjectById,
} from '@/mocks/ownerSupplyMocks';

export default function OwnerSupplyDetailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const projectId = params.get('projectId') || '';
  const project = useMemo(() => getOwnerSupplyProjectById(projectId), [projectId]);
  const materials = useMemo(() => getOwnerSupplyMaterialsByProjectId(projectId), [projectId]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [jumpPage, setJumpPage] = useState('1');
  const [toast, setToast] = useState('');

  const totalPages = Math.max(1, Math.ceil(materials.length / pageSize));
  const paginated = materials.slice((page - 1) * pageSize, page * pageSize);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const handleExport = () => {
    showToast('甲供材清单导出成功');
  };

  const goPage = (p: number) => {
    const next = Math.min(totalPages, Math.max(1, p));
    setPage(next);
    setJumpPage(String(next));
  };

  const renderPageButtons = () => {
    const maxShow = 9;
    const pages: number[] = [];
    const start = Math.max(1, Math.min(page - 4, totalPages - maxShow + 1));
    for (let i = start; i <= Math.min(totalPages, start + maxShow - 1); i++) pages.push(i);
    return pages;
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-sm text-steel-700 whitespace-nowrap';

  if (!project) {
    return (
      <Layout>
        <div className="bg-white rounded-lg border border-steel-200 p-10 text-center">
          <p className="text-sm text-steel-500 mb-4">未找到项目信息</p>
          <button
            type="button"
            onClick={() => navigate('/project-execute/owner-supply')}
            className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md cursor-pointer"
          >
            返回项目列表
          </button>
        </div>
      </Layout>
    );
  }

  const summaryItems = [
    {
      label: '项目名称（项目号）',
      value: `${project.projectName}（${project.approvalNo}）`,
      danger: false,
    },
    {
      label: '立项批复设备费',
      value: formatYuan(project.contractEquipSignedYuan),
      danger: false,
    },
    {
      label: '项目实际设备费（元）',
      value: formatYuan(project.contractEquipRevisedWan * 10000),
      danger: false,
    },
    {
      label: '甲供材占用总额（万元）',
      value: formatWan(project.ownerSupplyOccupiedWan),
      danger: false,
    },
    {
      label: '设备费可用金额（元）',
      value: formatYuan(project.equipmentAvailableWan * 10000),
      danger: project.equipmentAvailableWan < 0,
    },
  ];

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-lg font-semibold text-steel-900">甲供材清单</h1>
            <p className="text-xs text-steel-400 mt-0.5">当前项目甲供材出入库明细</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/project-execute/owner-supply')}
            className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            返回项目列表
          </button>
        </div>

        <div className="rounded-lg border border-steel-200 bg-slate-50/70 px-4 py-3">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-3 flex-1 min-w-0">
              {summaryItems.map((item) => (
                <div key={item.label} className="text-sm">
                  <div className="text-xs text-steel-400 mb-0.5">{item.label}</div>
                  <div
                    className={`font-medium ${item.danger ? 'text-red-600' : 'text-steel-800'}`}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2 text-sm text-white rounded-md cursor-pointer whitespace-nowrap shrink-0"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
            >
              <i className="ri-download-2-line mr-1" />
              导出
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-steel-200 rounded-lg">
          <table className="w-full text-sm min-w-[1480px]">
            <thead className="bg-slate-50">
              <tr className="border-b border-steel-200">
                <th className={`${thCls} w-14`}>序号</th>
                <th className={thCls}>合同名称</th>
                <th className={thCls}>合同号</th>
                <th className={thCls}>领料单号</th>
                <th className={thCls}>物料编码</th>
                <th className={`${thCls} text-right`}>数量</th>
                <th className={thCls}>单位</th>
                <th className={`${thCls} text-right`}>金额</th>
                <th className={thCls}>出\入库</th>
                <th className={thCls}>工厂</th>
                <th className={thCls}>过账日期</th>
                <th className={thCls}>领料人</th>
                <th className={thCls}>供应商名称</th>
                <th className={thCls}>库存地编码</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={14} className="px-3 py-10 text-center text-sm text-steel-400">
                    暂无甲供材明细
                  </td>
                </tr>
              ) : (
                paginated.map((row, idx) => (
                  <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className={`${tdCls} text-steel-500`}>{(page - 1) * pageSize + idx + 1}</td>
                    <td className={`${tdCls} max-w-[220px]`}>
                      <span className="line-clamp-2">{row.contractName}</span>
                    </td>
                    <td className={`${tdCls} font-mono`}>{row.contractNo}</td>
                    <td className={`${tdCls} font-mono`}>{row.requisitionNo}</td>
                    <td className={tdCls}>{row.materialCode}</td>
                    <td className={`${tdCls} text-right font-mono`}>{row.quantity}</td>
                    <td className={tdCls}>{row.unit}</td>
                    <td className={`${tdCls} text-right font-mono`}>{formatYuan(row.amountYuan)}</td>
                    <td className={tdCls}>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          row.direction === '出库'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {row.direction}
                      </span>
                    </td>
                    <td className={tdCls}>{row.factory}</td>
                    <td className={tdCls}>{row.postingDate}</td>
                    <td className={tdCls}>{row.requester}</td>
                    <td className={tdCls}>{row.supplierName}</td>
                    <td className={`${tdCls} font-mono`}>{row.storageLocationCode}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap text-sm text-steel-500">
          <span>
            共 {materials.length} 条记录 第 {page}/{totalPages} 页
          </span>
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => goPage(page - 1)}
              className="w-8 h-8 flex items-center justify-center border border-steel-200 rounded disabled:opacity-40 cursor-pointer"
            >
              <i className="ri-arrow-left-s-line" />
            </button>
            {renderPageButtons().map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => goPage(p)}
                className={`min-w-8 h-8 px-2 rounded text-sm cursor-pointer ${
                  p === page ? 'text-white' : 'border border-steel-200 text-steel-600 hover:bg-slate-50'
                }`}
                style={p === page ? { background: 'linear-gradient(135deg, #3b82f6, #2563eb)' } : undefined}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => goPage(page + 1)}
              className="w-8 h-8 flex items-center justify-center border border-steel-200 rounded disabled:opacity-40 cursor-pointer"
            >
              <i className="ri-arrow-right-s-line" />
            </button>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
                setJumpPage('1');
              }}
              className="ml-2 px-2 py-1.5 border border-steel-200 rounded-md cursor-pointer bg-white"
            >
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
            </select>
            <span className="ml-2">跳至</span>
            <input
              value={jumpPage}
              onChange={(e) => setJumpPage(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') goPage(Number(jumpPage) || 1);
              }}
              className="w-12 px-2 py-1.5 border border-steel-200 rounded-md text-center"
            />
            <span>页</span>
            <button
              type="button"
              onClick={() => goPage(Number(jumpPage) || 1)}
              className="px-2 py-1.5 text-xs border border-steel-200 rounded-md cursor-pointer hover:bg-slate-50"
            >
              确定
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
