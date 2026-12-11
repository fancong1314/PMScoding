import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  buildVPConfirmationSheetModel,
  exportVPConfirmationSheet,
  getVPById,
} from '@/mocks/visualProgressMocks';

export default function VisualProgressConfirmSheetPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';
  const [toast, setToast] = useState('');

  const app = useMemo(() => (id ? getVPById(id) : undefined), [id]);

  const listPath = `/project-execute/visual-progress/list?contractId=${encodeURIComponent(
    contractId || app?.contractId || '',
  )}&contractNo=${encodeURIComponent(contractNo || app?.contractNo || '')}&contractName=${encodeURIComponent(
    contractName || app?.contractName || '',
  )}`;

  const model = useMemo(() => {
    if (!app) return null;
    try {
      return buildVPConfirmationSheetModel(app);
    } catch {
      return null;
    }
  }, [app]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const handleExport = () => {
    if (!app) return;
    try {
      exportVPConfirmationSheet(app);
      showToast('形象进度确认表已导出');
    } catch (e) {
      showToast(e instanceof Error ? e.message : '导出失败');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!app || !model) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">
            {!app ? '未找到记录' : '暂无申报明细，无法预览确认表'}
          </p>
          <button
            type="button"
            onClick={() => navigate(contractId ? listPath : '/project-execute/visual-progress')}
            className="px-4 py-2 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            返回列表
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(listPath)}
              className="h-8 px-3 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-1" />
              返回
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-steel-900 truncate">形象进度确认表预览</h1>
              <p className="text-xs text-steel-400 mt-0.5">
                {app.applyNumber} · 可导出 Excel 或打印
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 text-sm text-steel-700 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              <i className="ri-printer-line mr-1" />
              打印
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="px-4 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
            >
              <i className="ri-file-excel-2-line mr-1" />
              导出
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 p-4 md:p-6 print:border-0 print:rounded-none print:p-0">
          <div id="vp-confirm-sheet-print" className="overflow-x-auto">
            <table
              className="w-full border-collapse text-sm"
              style={{ fontFamily: 'SimSun, "宋体", serif', minWidth: 720 }}
            >
              <thead>
                <tr>
                  <th
                    colSpan={7}
                    className="border border-black px-3 py-3 text-center text-base font-bold text-steel-900"
                  >
                    {model.title}
                  </th>
                </tr>
                <tr className="bg-slate-50">
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    序号
                  </th>
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    分部工程
                  </th>
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    分项工程
                  </th>
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    完成比例%
                  </th>
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    完成时间
                  </th>
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    完成情况
                  </th>
                  <th className="border border-black px-2 py-2 text-center font-semibold whitespace-nowrap">
                    确认人
                  </th>
                </tr>
              </thead>
              <tbody>
                {model.rows.map((row, i) => (
                  <tr key={`${row.seq}-${row.content}`}>
                    <td className="border border-black px-2 py-2 text-center align-middle">
                      {row.seq}
                    </td>
                    {!row.skipDivision && (
                      <td
                        rowSpan={row.divisionRowSpan}
                        className="border border-black px-2 py-2 text-center align-middle whitespace-nowrap"
                      >
                        {row.division}
                      </td>
                    )}
                    <td className="border border-black px-2 py-2 text-left align-middle">
                      {row.content}
                    </td>
                    <td className="border border-black px-2 py-2 text-center align-middle">
                      {row.ratioText}
                    </td>
                    <td className="border border-black px-2 py-2 text-center align-middle whitespace-nowrap">
                      {row.finishDate}
                    </td>
                    <td className="border border-black px-2 py-2 text-center align-middle">
                      {row.statusText}
                    </td>
                    {i === 0 && (
                      <td
                        rowSpan={model.confirmorRowSpan}
                        className="border border-black px-3 py-2 text-left align-middle min-w-[100px]"
                      >
                        {model.confirmors.length === 0 ? (
                          '—'
                        ) : (
                          <div className="space-y-3">
                            {model.confirmors.map((c) => (
                              <div key={`${c.name}-${c.date}`} className="leading-relaxed">
                                <div>{c.name}</div>
                                <div className="text-steel-600">{c.date}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-md bg-steel-800 text-white text-sm shadow-lg print:hidden">
          {toast}
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #vp-confirm-sheet-print, #vp-confirm-sheet-print * { visibility: visible !important; }
          #vp-confirm-sheet-print {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 12px !important;
          }
        }
      `}</style>
    </Layout>
  );
}
