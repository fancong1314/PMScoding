import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useSidebarCollapsed } from '@/hooks/useSidebarCollapsed';

interface LayoutProps {
  children: React.ReactNode;
  mainClassName?: string;
}

const pathMap: Record<string, { title: string; parent?: string; grandParent?: string }> = {
  '/': { title: '首页' },
  '/project-plan/declaration': { title: '年度计划申报', parent: '年度计划管理' },
  '/project-plan/declaration/form': { title: '新增年度计划', parent: '年度计划申报', grandParent: '年度计划管理' },
  '/project-plan/declaration/form/new': { title: '新建类申报', parent: '年度计划申报', grandParent: '年度计划管理' },
  '/project-plan/declaration/form/tech': { title: '技改类申报', parent: '年度计划申报', grandParent: '年度计划管理' },
  '/project-plan/declaration/form/overhaul': { title: '营缮类申报', parent: '年度计划申报', grandParent: '年度计划管理' },
  '/project-plan/declaration/form/minor': { title: '零固类申报', parent: '年度计划申报', grandParent: '年度计划管理' },
  '/project-plan/approval': { title: '年度计划审批', parent: '年度计划管理' },
  '/project-plan/query': { title: '年度计划查询', parent: '年度计划管理' },
  '/project-plan/plan-review/zhongte-stage': { title: '年度计划会审', parent: '年度计划审查', grandParent: '年度计划管理' },
  '/project-plan/joint-opinion-sign': { title: '会审意见签署', parent: '年度计划审查', grandParent: '年度计划管理' },
  '/project-plan/leader-review': { title: '年度计划呈送', parent: '年度计划审查', grandParent: '年度计划管理' },
  '/project-plan/plan-deferral': { title: '年度计划暂缓', parent: '年度计划管理' },
  '/project-plan/plan-archive': { title: '年度计划总览', parent: '年度计划管理' },
  '/project-plan/payment-report': { title: '年度付款计划报表', parent: '年度计划管理' },
  '/project-argument/apply': { title: '项目论证申请', parent: '项目立项管理' },
  '/project-argument/opinion-sign': { title: '论证意见签署', parent: '项目立项管理' },
  '/project-argument/opinion-sign/form': { title: '签署表单', parent: '论证意见签署', grandParent: '项目立项管理' },
  '/project-initiation/overview': { title: '项目总览', parent: '项目立项管理' },
  '/project-initiation/overview/detail': { title: '项目详情', parent: '项目总览', grandParent: '项目立项管理' },
  '/project-initiation/declaration': { title: '项目立项申请', parent: '项目立项管理' },
  '/project-initiation/declaration/form': { title: '新增项目立项', parent: '项目立项申请', grandParent: '项目立项管理' },
  '/project-initiation/declaration/form/new': { title: '新建类申请', parent: '项目立项申请', grandParent: '项目立项管理' },
  '/project-initiation/declaration/form/tech': { title: '技改类申请', parent: '项目立项申请', grandParent: '项目立项管理' },
  '/project-initiation/declaration/form/overhaul': { title: '营缮类申请', parent: '项目立项申请', grandParent: '项目立项管理' },
  '/project-initiation/declaration/form/minor': { title: '零固类申请', parent: '项目立项申请', grandParent: '项目立项管理' },
  '/project-initiation/office-prelim-review': { title: '项目立项初审', parent: '项目立项审查', grandParent: '项目立项管理' },
  '/project-initiation/plan-review/zhongte-stage': { title: '项目立项会审', parent: '项目立项审查', grandParent: '项目立项管理' },
  '/project-initiation/joint-opinion-sign': { title: '会审意见签署', parent: '项目立项审查', grandParent: '项目立项管理' },
  '/project-initiation/leader-review': { title: '项目立项签发', parent: '项目立项审查', grandParent: '项目立项管理' },
  '/project-initiation/plan-deferral': { title: '项目延期暂缓', parent: '项目立项管理' },
  '/project-initiation/plan-deferral/form': { title: '暂缓申请', parent: '项目延期暂缓', grandParent: '项目立项管理' },
  '/project-execute/visual-progress': { title: '形象进度管理', parent: '项目合同管理' },
  '/project-execute/visual-progress/list': { title: '申报列表', parent: '形象进度管理', grandParent: '项目合同管理' },
  '/project-execute/visual-progress/detail': { title: '形象进度详情', parent: '形象进度管理', grandParent: '项目合同管理' },
  '/project-execute/visual-progress/photos': { title: '照片上传', parent: '形象进度管理', grandParent: '项目合同管理' },
  '/project-execute/visual-progress/accept': { title: '形象进度验收', parent: '形象进度管理', grandParent: '项目合同管理' },
  '/project-execute/visual-progress/confirm-sheet': { title: '确认表预览', parent: '形象进度管理', grandParent: '项目合同管理' },
  '/project-execute/safety-issues': { title: '安全问题检查', parent: '项目合同管理' },
  '/project-execute/safety-issues/issues': { title: '问题列表', parent: '安全问题检查', grandParent: '项目合同管理' },
  '/project-execute/quality-safety': { title: '质量问题检查', parent: '项目合同管理' },
  '/project-execute/quality-safety/issues': { title: '问题列表', parent: '质量问题检查', grandParent: '项目合同管理' },
  '/project-execute/process-quality': { title: '过程质量控制', parent: '项目合同管理' },
  '/project-execute/process-quality/checklist': { title: '质量控制清单', parent: '过程质量控制', grandParent: '项目合同管理' },
  '/project-execute/owner-supply': { title: '甲供材明细', parent: '项目合同管理' },
  '/project-execute/owner-supply/detail': { title: '甲供材清单', parent: '甲供材明细', grandParent: '项目合同管理' },
  '/participant/contract-breach': { title: '违约考核管理', parent: '参建方管理' },
  '/participant/contract-breach/checklist': { title: '考核清单', parent: '违约考核管理', grandParent: '参建方管理' },
  '/project-execute/contract-breach': { title: '违约考核管理', parent: '参建方管理' },
  '/project-execute/contract-breach/checklist': { title: '考核清单', parent: '违约考核管理', grandParent: '参建方管理' },
  '/participant/construction-member': { title: '施工成员管理', parent: '参建方管理' },
  '/participant/construction-member/detail': { title: '施工成员详情', parent: '施工成员管理', grandParent: '参建方管理' },
  '/participant/supervisor-contract-link': { title: '监理合同关联', parent: '参建方管理' },
  '/project-prepare/project-management': { title: '项目成员管理', parent: '项目准备管理' },
  '/project-prepare/project-management/members': { title: '项目成员列表', parent: '项目成员管理', grandParent: '项目准备管理' },
  '/project-prepare/estimate-management': { title: '项目概算管理', parent: '项目准备管理' },
  '/project-prepare/estimate-management/apply': { title: '概算修正申请', parent: '项目概算管理', grandParent: '项目准备管理' },
  '/project-prepare/estimate-management/cost-detail': { title: '费用明细', parent: '项目概算管理', grandParent: '项目准备管理' },
  '/project-prepare/approval': { title: '项目报批报建管理', parent: '项目准备管理' },
  '/project-prepare/approval/stage': { title: '报批报建阶段', parent: '项目报批报建管理', grandParent: '项目准备管理' },
  '/project-sporadic/requirement-plan': { title: '零星工程需求申报', parent: '零星工程项目管理' },
  '/project-sporadic/framework-contract': { title: '零星工程合同管理', parent: '零星工程项目管理' },
  '/project-sporadic/framework-contract/form': { title: '合同新增/编辑', parent: '零星工程合同管理', grandParent: '零星工程项目管理' },
  '/project-sporadic/framework-contract/detail': { title: '合同详情', parent: '零星工程合同管理', grandParent: '零星工程项目管理' },
  '/project-sporadic/framework-contract/overview': { title: '合同总览', parent: '零星工程合同管理', grandParent: '零星工程项目管理' },
  '/project-sporadic/framework-contract/supplement': { title: '补充协议', parent: '零星工程合同管理', grandParent: '零星工程项目管理' },
  '/project-sporadic/framework-contract/amount-supplement': { title: '金额增补', parent: '零星工程合同管理', grandParent: '零星工程项目管理' },
  '/project-sporadic/agreement-declare': { title: '零星协议单申报', parent: '零星工程项目管理' },
  '/project-sporadic/agreement-declare/form': { title: '协议单表单', parent: '零星协议单申报', grandParent: '零星工程项目管理' },
  '/project-sporadic/agreement-review': { title: '零星协议单审查', parent: '零星工程项目管理' },
  '/project-sporadic/agreement-issue': { title: '零星协议单签发', parent: '零星工程项目管理' },
  '/project-sporadic/agreement-issue/form': { title: '协议单签发', parent: '零星协议单签发', grandParent: '零星工程项目管理' },
  '/project-sporadic/execution': { title: '零星工程执行管理', parent: '零星工程项目管理' },
  '/project-sporadic/labor': { title: '零星用工管理', parent: '零星工程项目管理' },
  '/project-sporadic/image-progress': { title: '零星工程形象进度', parent: '零星工程项目管理' },
  '/project-sporadic/completion-filing': { title: '零星工程完工验收备案', parent: '零星工程项目管理' },
  '/project-sporadic/overview': { title: '零星工程总览', parent: '零星工程项目管理' },
  '/project-sporadic/overview/contract': { title: '框架合同看板', parent: '零星工程总览', grandParent: '零星工程项目管理' },
  '/project-contract/progress': { title: '合同进度管理', parent: '项目合同管理' },
  '/project-contract/progress/reports': { title: '周报月报', parent: '合同进度管理', grandParent: '项目合同管理' },
  '/project-contract/progress/report-detail': { title: '周报月报详情', parent: '周报月报', grandParent: '项目合同管理' },
  '/project-contract/progress/wbs': { title: '任务拆解', parent: '合同进度管理', grandParent: '项目合同管理' },
  '/project-contract/progress/gantt': { title: '进度横道图', parent: '合同进度管理', grandParent: '项目合同管理' },
  '/project-contract/requirement': { title: '技术协议申报', parent: '技术协议审查', grandParent: '项目合同管理' },
  '/project-contract/requirement/demand-list': { title: '需求计划清单', parent: '技术协议申报', grandParent: '技术协议审查' },
  '/project-contract/requirement/form': { title: '需求新增/修改', parent: '技术协议申报', grandParent: '技术协议审查' },
  '/project-contract/requirement/detail': { title: '需求详情', parent: '技术协议申报', grandParent: '技术协议审查' },
  '/project-contract/tech-agreement/joint-review': { title: '技术协议会审', parent: '技术协议审查', grandParent: '项目合同管理' },
  '/project-contract/tech-agreement/opinion-sign': { title: '会审意见签署', parent: '技术协议审查', grandParent: '项目合同管理' },
  '/project-contract/tech-agreement/final-review': { title: '技术协议终审', parent: '技术协议审查', grandParent: '项目合同管理' },
  '/project-contract/execution': { title: '合同执行管理', parent: '项目合同管理' },
  '/project-contract/execution/list': { title: '合同执行列表', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/approve': { title: '开工令审批', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/detail': { title: '开工令详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/handover-approve': { title: '交工审批', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/handover-detail': { title: '交工申报详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/stop-resume-form': { title: '停复工申请', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/stop-resume-detail': { title: '停复工申报详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/delay-detail': { title: '延期申请详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/change-detail': { title: '变更申请详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/pricing-detail': { title: '认价申请详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/handover-view': { title: '完工确认详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/punchlist-detail': { title: '尾项详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/completion-view': { title: '验收申请详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/completion-project-review': { title: '项目部审核', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/completion-manufacturing-review': { title: '制造部审核', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/execution/completion-detail': { title: '竣工申报详情', parent: '合同执行管理', grandParent: '项目合同管理' },
  '/project-contract/document': { title: '合同资料管理', parent: '项目合同管理' },
  '/project-contract/document/form': { title: '合同新增/编辑', parent: '合同资料管理', grandParent: '项目合同管理' },
  '/project-contract/document/detail': { title: '合同详情', parent: '合同资料管理', grandParent: '项目合同管理' },
  '/project-contract/document/overview': { title: '合同总览', parent: '合同资料管理', grandParent: '项目合同管理' },
  '/project-contract/document/supplement': { title: '补充协议', parent: '合同资料管理', grandParent: '项目合同管理' },
  '/project-contract/document/amount-supplement': { title: '金额增补', parent: '合同资料管理', grandParent: '项目合同管理' },
  '/project-contract/payment-declaration': { title: '合同付款管理', parent: '项目合同管理' },
  '/project-contract/payment-declaration/declaration-list': { title: '工程款申报清单', parent: '合同付款管理', grandParent: '项目合同管理' },
  '/project-contract/payment-declaration/project-review': { title: '项目部审核', parent: '合同付款管理', grandParent: '项目合同管理' },
  '/project-contract/payment-declaration/supervisory-review': { title: '主管部门审核', parent: '合同付款管理', grandParent: '项目合同管理' },
  '/project-contract/payment-declaration/finance-review': { title: '财务部审核', parent: '合同付款管理', grandParent: '项目合同管理' },
  '/project-contract/payment-declaration/detail': { title: '申报详情', parent: '合同付款管理', grandParent: '项目合同管理' },
  '/project-close/early-evaluation': { title: '项目提前后评价', parent: '项目收尾管理' },
  '/project-close/post-evaluation': { title: '项目后评价', parent: '项目收尾管理' },
  '/project-close/post-evaluation/catalog': { title: '评价目录', parent: '项目后评价', grandParent: '项目收尾管理' },
  '/project-close/post-evaluation/self-eval': { title: '自评', parent: '项目后评价', grandParent: '项目收尾管理' },
  '/project-close/post-evaluation/prof-eval': { title: '专评', parent: '项目后评价', grandParent: '项目收尾管理' },
  '/project-close/post-evaluation/comp-eval': { title: '综评', parent: '项目后评价', grandParent: '项目收尾管理' },
  '/project-close/post-evaluation/report': { title: '评价报告预览', parent: '项目后评价', grandParent: '项目收尾管理' },
  '/asset-transfer/overview': { title: '转固总览', parent: '工程项目转固管理' },
  '/asset-transfer/inventory': { title: '供应商资产清册', parent: '工程项目转固管理' },
  '/asset-transfer/units': { title: '资产单元管理', parent: '工程项目转固管理' },
  '/asset-transfer/pre': { title: '预转固管理', parent: '工程项目转固管理' },
  '/asset-transfer/settlement': { title: '竣工决算管理', parent: '工程项目转固管理' },
  '/asset-transfer/final': { title: '正式转固管理', parent: '工程项目转固管理' },
  '/asset-transfer/cards': { title: '资产卡片管理', parent: '工程项目转固管理' },
  '/asset-transfer/cards/board': { title: '资产卡片', parent: '资产卡片管理', grandParent: '工程项目转固管理' },
  '/asset-transfer/knowledge': { title: '固定资产知识库', parent: '工程项目转固管理' },
  '/engineering-think-tank/knowledge-base': { title: '知识库管理', parent: '工程智库' },
  '/project-archive/config': { title: '项目档案配置', parent: '项目档案管理' },
  '/project-archive/config/preview': { title: '配置预览', parent: '项目档案配置', grandParent: '项目档案管理' },
  '/project-archive/management': { title: '项目档案管理', parent: '项目档案管理' },
  '/project-archive/management/detail': { title: '档案详情', parent: '项目档案管理', grandParent: '项目档案管理' },
  '/project-archive/management/preview': { title: '附件预览', parent: '项目档案管理', grandParent: '项目档案管理' },
  '/project-execute/progress': { title: '项目进度总览', parent: '项目执行管理' },
  '/project-execute/progress/detail': { title: '项目进度看板', parent: '项目进度总览', grandParent: '项目执行管理' },
  '/project-execute/progress/weekly-monthly': { title: '周报月报', parent: '项目进度总览', grandParent: '项目执行管理' },
  '/project-execute/progress/weekly-monthly/detail': { title: '周报月报详情', parent: '周报月报', grandParent: '项目进度总览' },
  '/project-execute/progress/report': { title: '项目进度汇报', parent: '项目进度总览', grandParent: '项目执行管理' },
  '/project-execute/progress/gantt': { title: '进度横道图', parent: '项目进度总览', grandParent: '项目执行管理' },
  '/project-dashboard/investment-report': { title: '年度计划投资报表', parent: '项目看板报表' },
  '/project-dashboard/argument-evaluation': { title: '论证后评价看板', parent: '项目看板报表' },
  '/project-dashboard/panorama-cockpit': { title: '全景驾驶舱', parent: '项目看板报表' },
  '/project-execute/completion': { title: '项目竣工确认', parent: '项目执行管理' },
  '/project-execute/completion/tech-renovation': { title: '技改类竣工项目清单', parent: '项目竣工确认', grandParent: '项目执行管理' },
  '/project-execute/completion/application-list': { title: '交竣工申请列表', parent: '项目竣工确认', grandParent: '项目执行管理' },
  '/project-execute/completion/application-form': { title: '交竣工申请表单', parent: '项目竣工确认', grandParent: '项目执行管理' },
  '/system-config/approval-permit-config': { title: '报批报建配置', parent: '系统配置管理' },
  '/system-config/leadership-team-config': { title: '领导小组配置', parent: '系统配置管理' },
  '/system-config/commencement-check-config': { title: '开工检查项配置', parent: '系统配置管理' },
  '/system-config/assessment-item': { title: '考核事项配置', parent: '系统配置管理' },
  '/system-config/post-evaluation-config': { title: '后评价配置', parent: '系统配置管理' },
};

export default function Layout({ children, mainClassName }: LayoutProps) {
  const location = useLocation();
  const { collapsed } = useSidebarCollapsed();
  const [breadcrumb, setBreadcrumb] = useState<{ title: string; path: string }[]>([]);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    // Check query params for mode info on form page
    const current = pathMap[location.pathname];
    if (current) {
      const items: { title: string; path: string }[] = [{ title: '首页', path: '/' }];
      if (current.grandParent) {
        items.push({ title: current.grandParent, path: '' });
      }
      if (current.parent) {
        items.push({ title: current.parent, path: '' });
      }
      // On declaration form pages, distinguish add vs edit
      if (location.pathname.startsWith('/project-plan/declaration/form') || location.pathname.startsWith('/project-initiation/declaration/form')) {
        const params = new URLSearchParams(location.search);
        const id = params.get('id');
        items.push({
          title: id ? `编辑${current.title}` : current.title,
          path: location.pathname,
        });
      } else {
        items.push({ title: current.title, path: location.pathname });
      }
      setBreadcrumb(items);
    } else {
      setBreadcrumb([{ title: '首页', path: '/' }]);
    }
  }, [location.pathname, location.search]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div
        className={`min-h-screen flex flex-col transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-56'}`}
      >
        {/* Top Header */}
        <header className="h-14 bg-white flex items-center justify-between px-5 sticky top-0 z-40" style={{ borderBottom: '1px solid #e8edf3' }}>
          {/* Breadcrumb */}
          <div className="flex items-center text-sm">
            {breadcrumb.map((item, index) => (
              <span key={index} className="flex items-center">
                {index === 0 && (
                  <div className="w-4 h-4 flex items-center justify-center mr-1">
                    <i className="ri-home-4-line text-steel-400" />
                  </div>
                )}
                {index > 0 && (
                  <div className="w-4 h-4 flex items-center justify-center mx-1">
                    <i className="ri-arrow-right-s-line text-steel-300" />
                  </div>
                )}
                <span
                  className={
                    index === breadcrumb.length - 1
                      ? 'text-steel-800 font-medium'
                      : 'text-steel-400'
                  }
                >
                  {item.title}
                </span>
              </span>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button className="relative w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 transition-colors cursor-pointer">
              <i className="ri-notification-3-line text-steel-500" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-danger-500 rounded-full" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 transition-colors cursor-pointer">
              <i className="ri-question-line text-steel-500" />
            </button>
            <div className="w-px h-5 bg-steel-200 mx-1" />

            {/* User */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
                  管
                </div>
                <span className="text-sm text-steel-700 font-medium">管理员</span>
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-arrow-down-s-line text-steel-400 text-xs" />
                </div>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg border border-steel-200 py-1 z-50 shadow-md">
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-steel-700 hover:bg-slate-50 transition-colors cursor-pointer">
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-user-line text-steel-500" />
                    </div>
                    个人中心
                  </button>
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-steel-700 hover:bg-slate-50 transition-colors cursor-pointer">
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-settings-4-line text-steel-500" />
                    </div>
                    系统设置
                  </button>
                  <div className="border-t border-steel-100 my-1" />
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 transition-colors cursor-pointer">
                    <div className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-logout-box-r-line" />
                    </div>
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className={mainClassName ?? 'flex-1 p-5'}>{children}</main>
      </div>
    </div>
  );
}
