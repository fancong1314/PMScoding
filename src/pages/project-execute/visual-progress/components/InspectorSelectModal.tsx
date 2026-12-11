import { useEffect, useMemo, useState } from 'react';
import { employees } from '@/mocks/projectPrepareMocks';
import {
  loadLastVPInspectors,
  type VPInspector,
} from '@/mocks/visualProgressMocks';

interface Props {
  open: boolean;
  selected: VPInspector[];
  onClose: () => void;
  /** notify=true 表示确定并发送通知 */
  onConfirm: (list: VPInspector[], notify?: boolean) => void;
}

export default function InspectorSelectModal({ open, selected, onClose, onConfirm }: Props) {
  const [keyword, setKeyword] = useState('');
  const [picked, setPicked] = useState<VPInspector[]>([]);

  useEffect(() => {
    if (!open) return;
    const last = loadLastVPInspectors();
    if (selected.length > 0) {
      setPicked(selected);
    } else if (last.length > 0) {
      setPicked(last);
    } else {
      setPicked([]);
    }
    setKeyword('');
  }, [open, selected]);

  const list = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    if (!k) return employees;
    return employees.filter(
      (e) =>
        e.name.toLowerCase().includes(k) ||
        e.employeeNo.toLowerCase().includes(k) ||
        e.department.toLowerCase().includes(k),
    );
  }, [keyword]);

  if (!open) return null;

  const isPicked = (id: string) => picked.some((p) => p.id === id);

  const toggle = (emp: (typeof employees)[number]) => {
    if (isPicked(emp.id)) {
      setPicked((prev) => prev.filter((p) => p.id !== emp.id));
      return;
    }
    setPicked((prev) => [
      ...prev,
      {
        id: emp.id,
        name: emp.name,
        employeeNo: emp.employeeNo,
        department: emp.department,
      },
    ]);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative bg-white rounded-xl border border-steel-200 shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-steel-100">
          <div>
            <h4 className="text-sm font-semibold text-steel-800">指定检查人</h4>
            <p className="text-xs text-steel-400 mt-0.5">
              支持多选；用工号/姓名模糊搜索；自动带入上次选择人员
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-steel-400 hover:bg-slate-100 cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-steel-100 space-y-2">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-steel-400 text-sm" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索工号 / 姓名"
              className="w-full pl-9 pr-3 py-2 text-sm border border-steel-200 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            />
          </div>
          {picked.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {picked.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-sky-50 text-sky-700 border border-sky-100"
                >
                  {p.name}（{p.employeeNo}）
                  <button
                    type="button"
                    onClick={() => setPicked((prev) => prev.filter((x) => x.id !== p.id))}
                    className="hover:text-red-500 cursor-pointer"
                  >
                    <i className="ri-close-line" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-steel-200 sticky top-0">
                <th className="px-4 py-2.5 text-center text-xs font-semibold text-steel-600 w-12">
                  选
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-steel-600">工号</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-steel-600">姓名</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-steel-600">部门</th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-steel-600">手机</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-steel-400">
                    暂无匹配人员
                  </td>
                </tr>
              ) : (
                list.map((emp) => {
                  const active = isPicked(emp.id);
                  return (
                    <tr
                      key={emp.id}
                      className={`border-b border-steel-100 cursor-pointer ${
                        active ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                      }`}
                      onClick={() => toggle(emp)}
                    >
                      <td className="px-4 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => toggle(emp)}
                          className="w-4 h-4 cursor-pointer"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-steel-500">
                        {emp.employeeNo}
                      </td>
                      <td className="px-4 py-2.5 text-steel-800 font-medium">{emp.name}</td>
                      <td className="px-4 py-2.5 text-steel-600">{emp.department}</td>
                      <td className="px-4 py-2.5 text-steel-600">{emp.phone}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-steel-100 flex items-center justify-between gap-3 bg-slate-50/80 flex-wrap">
          <span className="text-xs text-steel-500">已选 {picked.length} 人</span>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => onConfirm(picked, false)}
              className="px-4 py-2 text-sm text-sky-700 border border-sky-200 rounded-md hover:bg-sky-50 cursor-pointer"
            >
              确定
            </button>
            <button
              type="button"
              onClick={() => onConfirm(picked, true)}
              disabled={picked.length === 0}
              className="px-4 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
            >
              <i className="ri-notification-3-line mr-1" />
              确定并发送通知
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
