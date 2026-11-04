import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { mockConstructionProjects, type ConstructionProject } from '@/mocks/constructionMemberMocks';

const projectTypeOptions = ['全部', '技改', '大中修', '零固', '零星施工'];
const ownerUnitOptions = ['全部', '炼铁事业部', '板材事业部', '炼钢事业部', '公辅事业部', '物流中心', '特钢事业部'];

export default function ConstructionMemberListPage() {
  const navigate = useNavigate();
  const [projects] = useState<ConstructionProject[]>(mockConstructionProjects);
  const [searchName, setSearchName] = useState('');
  const [searchType, setSearchType] = useState('全部');
  const [searchOwnerUnit, setSearchOwnerUnit] = useState('全部');
  const [toast, setToast] = useState('');
  const [filterFallback, setFilterFallback] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const matched = useMemo(() => {
    return projects.filter((p) => {
      if (
        searchName &&
        !p.projectName.toLowerCase().includes(searchName.toLowerCase()) &&
        !p.projectNumber.toLowerCase().includes(searchName.toLowerCase())
      ) {
        return false;
      }
      if (searchType !== '全部' && p.projectType !== searchType) return false;
      if (searchOwnerUnit !== '全部' && p.ownerUnit !== searchOwnerUnit) return false;
      return true;
    });
  }, [projects, searchName, searchType, searchOwnerUnit]);

  const filtered = matched.length > 0 ? matched : projects;

  const handleSearch = () => {
    if (matched.length === 0) {
      setFilterFallback(true);
      showToast('未匹配到数据，已展示全部演示项目');
    } else {
      setFilterFallback(false);
    }
  };

  const handleReset = () => {
    setSearchName('');
    setSearchType('全部');
    setSearchOwnerUnit('全部');
    setFilterFallback(false);
  };

  const thCls = 'px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap';
  const tdCls = 'px-3 py-2 text-sm text-steel-700 whitespace-nowrap';

  return (
    <Layout>
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[200] px-4 py-2.5 bg-steel-800 text-white rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-200">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base font-semibold text-steel-900">施工成员管理</h1>
            <span className="text-sm text-steel-400">共 {filtered.length} 个项目</span>
            {filterFallback && (
              <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                查询无匹配，已回退全部演示数据
              </span>
            )}
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-b border-steel-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-600 whitespace-nowrap w-24 text-right">项目名称</label>
              <input
                type="text"
                value={searchName}
                onChange={(e) => {
                  setSearchName(e.target.value);
                  setFilterFallback(false);
                }}
                placeholder="项目名称 / 立项号"
                className="flex-1 px-2 py-1.5 text-sm border border-steel-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-600 whitespace-nowrap w-24 text-right">项目类型</label>
              <select
                value={searchType}
                onChange={(e) => {
                  setSearchType(e.target.value);
                  setFilterFallback(false);
                }}
                className="flex-1 px-2 py-1.5 text-sm border border-steel-200 rounded-md bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                {projectTypeOptions.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-steel-600 whitespace-nowrap w-24 text-right">项目提报单位</label>
              <select
                value={searchOwnerUnit}
                onChange={(e) => {
                  setSearchOwnerUnit(e.target.value);
                  setFilterFallback(false);
                }}
                className="flex-1 px-2 py-1.5 text-sm border border-steel-200 rounded-md bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              >
                {ownerUnitOptions.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 text-xs text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
              >
                重置
              </button>
              <button
                type="button"
                onClick={handleSearch}
                className="px-3 py-1.5 text-xs text-white rounded-md cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
              >
                查询
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[960px]">
            <thead>
              <tr className="bg-slate-50 border-b border-steel-200">
                <th className={thCls}>序号</th>
                <th className={thCls}>项目名称</th>
                <th className={thCls}>立项号</th>
                <th className={thCls}>项目类型</th>
                <th className={thCls}>项目提报单位</th>
                <th className={`${thCls} text-center`}>合同数量</th>
                <th className={`${thCls} text-center`}>成员总数</th>
                <th className={`${thCls} text-center`}>待审批数</th>
                <th className={`${thCls} text-center`}>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, idx) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                  <td className={tdCls}>{idx + 1}</td>
                  <td className={`${tdCls} text-steel-800 font-medium max-w-[220px] truncate`} title={p.projectName}>
                    {p.projectName}
                  </td>
                  <td className={`${tdCls} font-mono text-xs`}>{p.projectNumber}</td>
                  <td className={tdCls}>{p.projectType}</td>
                  <td className={tdCls}>{p.ownerUnit}</td>
                  <td className={`${tdCls} text-center`}>{p.contractCount}</td>
                  <td className={`${tdCls} text-center`}>{p.memberCount}</td>
                  <td className={`${tdCls} text-center`}>
                    <span
                      className={`inline-flex min-w-[1.5rem] justify-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                        p.pendingCount > 0
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-steel-500'
                      }`}
                    >
                      {p.pendingCount}
                    </span>
                  </td>
                  <td className={`${tdCls} text-center`}>
                    <button
                      type="button"
                      onClick={() => navigate(`/participant/construction-member/detail?projectId=${p.id}`)}
                      className="px-2 py-1 text-xs text-primary-600 border border-primary-200 rounded hover:bg-primary-50 cursor-pointer whitespace-nowrap"
                    >
                      查看详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-t border-steel-200 text-xs text-steel-500">
          <span>共 {filtered.length} 个项目</span>
          <span>按项目维度管理施工成员，点击「查看详情」进入合同与审批</span>
        </div>
      </div>
    </Layout>
  );
}
