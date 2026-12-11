import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import {
  getEvalReportData,
  type EvalReportData,
  type EvalReportMode,
} from '@/mocks/postEvaluationMocks';

const cell = 'border border-black px-2 py-1.5 text-xs text-steel-800 align-middle';
const cellLabel = `${cell} bg-slate-50 font-semibold text-center whitespace-nowrap`;
const cellCenter = `${cell} text-center`;

function ReportTable({ data }: { data: EvalReportData }) {
  const showProf = data.mode === 'comp' && data.profOpinions.length > 0;

  return (
    <table
      className="w-full border-collapse"
      style={{ fontFamily: 'SimSun, "宋体", serif', minWidth: 720 }}
    >
      <tbody>
        <tr>
          <td colSpan={6} className={`${cell} text-center text-base font-bold py-3`}>
            {data.title}
          </td>
        </tr>

        <tr>
          <td className={cellLabel}>立项号</td>
          <td className={cell}>{data.approvalNo}</td>
          <td className={cellLabel}>项目名称</td>
          <td className={cell} colSpan={3}>{data.projectName}</td>
        </tr>
        <tr>
          <td className={cellLabel}>立项时间</td>
          <td className={cell}>{data.approvalDate}</td>
          <td className={cellLabel}>项目类型</td>
          <td className={cell} colSpan={3}>{data.projectType}</td>
        </tr>
        <tr>
          <td className={cellLabel}>提报单位</td>
          <td className={cell}>{data.ownerUnit}</td>
          <td className={cellLabel}>实施主管部门</td>
          <td className={cell} colSpan={3}>{data.supervisorUnit}</td>
        </tr>
        <tr>
          <td className={cellLabel}>项目负责人</td>
          <td className={cell}>{data.projectManager}</td>
          <td className={cellLabel}>联系方式</td>
          <td className={cell} colSpan={3}>{data.contactPhone}</td>
        </tr>

        {/* 项目主要内容 */}
        <tr>
          <td className={cellLabel} rowSpan={3}>项目主要内容</td>
          <td className={cellLabel}>计划建设内容</td>
          <td className={cell} colSpan={3}>{data.planContent}</td>
          <td className={cellCenter} rowSpan={3}>{data.planScore}</td>
        </tr>
        <tr>
          <td className={cellLabel}>实现情况</td>
          <td className={cell} colSpan={3}>{data.planAchievement}</td>
        </tr>
        <tr>
          <td className={cellLabel}>差异内容</td>
          <td className={cell} colSpan={3}>{data.planDiff}</td>
        </tr>

        {/* 质量情况 */}
        <tr>
          <td className={cellLabel} rowSpan={4}>质量情况</td>
          <td className={cellLabel}>验收合格</td>
          <td className={cell} colSpan={3}>{data.qualityAccept}</td>
          <td className={cellCenter} rowSpan={4}>{data.qualityScore}</td>
        </tr>
        <tr>
          <td className={cellLabel}>整改项</td>
          <td className={cell} colSpan={3}>{data.qualityRectify}</td>
        </tr>
        <tr>
          <td className={cellLabel}>设备验收</td>
          <td className={cell} colSpan={3}>{data.qualityEquipAccept}</td>
        </tr>
        <tr>
          <td className={cellLabel}>热负荷试车</td>
          <td className={cell} colSpan={3}>{data.qualityHotTest}</td>
        </tr>

        {/* 效益效果/目标 */}
        <tr>
          <td className={cellLabel} rowSpan={4}>
            效益效果
            <br />
            /目标
          </td>
          <td className={cellLabel}>分项</td>
          <td className={`${cellLabel} text-[11px]`}>目标/效果（系统带出）</td>
          <td className={`${cellLabel} text-[11px]`}>实现情况</td>
          <td className={`${cellLabel} text-[11px]`}>差异率</td>
          <td className={`${cellLabel} text-[11px]`}>得分</td>
        </tr>
        <tr>
          <td className={cellLabel}>项目技术目标</td>
          <td className={cell}>{data.techTarget}</td>
          <td className={cell}>{data.techAchievement}</td>
          <td className={cellCenter}>{data.techDiffRate}</td>
          <td className={cellCenter}>{data.techScore}</td>
        </tr>
        <tr>
          <td className={cellLabel}>效益效果</td>
          <td className={cell}>{data.benefitEffect}</td>
          <td className={cell}>{data.benefitAchievement}</td>
          <td className={cellCenter}>{data.benefitDiffRate}</td>
          <td className={cellCenter}>{data.benefitScore}</td>
        </tr>
        <tr>
          <td className={cellLabel}>其它目标</td>
          <td className={cell}>{data.otherTarget}</td>
          <td className={cell}>{data.otherAchievement}</td>
          <td className={cellCenter}>{data.otherDiffRate}</td>
          <td className={cellCenter}>{data.otherScore}</td>
        </tr>

        {/* 费用控制 */}
        <tr>
          <td className={cellLabel}>费用控制</td>
          <td className={cell} colSpan={2}>
            <span className="text-steel-500">立项费用：</span>{data.budgetCostLabel}
            <span className="mx-2 text-steel-300">|</span>
            <span className="text-steel-500">实际费用：</span>{data.actualCostLabel}
          </td>
          <td className={cellCenter}>节省率 {data.costSaveRate}</td>
          <td className={cellCenter} colSpan={2}>{data.costScore}</td>
        </tr>

        {/* 工期控制 */}
        <tr>
          <td className={cellLabel}>工期控制</td>
          <td className={cell} colSpan={2}>
            <span className="text-steel-500">立项工期：</span>{data.budgetDuration}
            <span className="mx-2 text-steel-300">|</span>
            <span className="text-steel-500">实际工期：</span>{data.actualDuration}
          </td>
          <td className={cellCenter}>节超率 {data.durationRate}</td>
          <td className={cellCenter} colSpan={2}>{data.durationScore}</td>
        </tr>

        {/* 安全 */}
        <tr>
          <td className={cellLabel}>安全施工、设施</td>
          <td className={cell} colSpan={2}>
            <span className="text-steel-500">安全施工情况：</span>{data.safetyStatus}
          </td>
          <td className={cell}>
            <span className="text-steel-500">项目安全设施：</span>{data.safetyFacility}
          </td>
          <td className={cellCenter} colSpan={2}>{data.safetyScore}</td>
        </tr>

        {/* 创新 */}
        <tr>
          <td className={cellLabel}>创新</td>
          <td className={cell} colSpan={4}>
            <span className="text-steel-500">新工艺、新技术等应用情况：</span>
            {data.innovateDesc}
          </td>
          <td className={cellCenter}>{data.innovateScore}</td>
        </tr>

        {/* 经验教训 */}
        <tr>
          <td className={cellLabel}>经验教训</td>
          <td className={cell} colSpan={4}>
            <span className="text-steel-500">主要经验教训：</span>
            {data.lessonContent}
          </td>
          <td className={cellCenter}>{data.lessonScore}</td>
        </tr>

        {/* 建议 */}
        <tr>
          <td className={cellLabel}>建议</td>
          <td className={cell} colSpan={4}>
            <span className="text-steel-500">项目建议：</span>
            {data.suggestContent}
          </td>
          <td className={cellCenter}>{data.suggestScore}</td>
        </tr>

        <tr>
          <td className={cellLabel}>总分</td>
          <td className={`${cell} font-semibold`} colSpan={2}>{data.totalScore}</td>
          <td className={cellLabel}>等级</td>
          <td className={`${cell} font-semibold`} colSpan={2}>{data.grade}</td>
        </tr>

        {/* 专评意见：仅综评；不含智能化、环境提升 */}
        {showProf &&
          data.profOpinions.map((row, idx) => (
            <tr key={row.name}>
              {idx === 0 && (
                <td className={cellLabel} rowSpan={data.profOpinions.length}>
                  专评意见
                </td>
              )}
              <td className={cellLabel}>{row.name}</td>
              <td className={cell} colSpan={4}>{row.opinion}</td>
            </tr>
          ))}

        <tr>
          <td className={cellLabel}>{data.opinionLabel}</td>
          <td className={`${cell} leading-relaxed`} colSpan={5}>{data.opinion}</td>
        </tr>
        <tr>
          <td className={cellLabel}>评价部门</td>
          <td className={cell} colSpan={2}>{data.evalDept}</td>
          <td className={cellLabel}>评价时间</td>
          <td className={cell} colSpan={2}>{data.evalDate}</td>
        </tr>
      </tbody>
    </table>
  );
}

export default function PostEvalReportPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId') || '';
  const modeParam = searchParams.get('mode') || 'self';
  const mode: EvalReportMode = modeParam === 'comp' ? 'comp' : 'self';

  const data = useMemo(() => getEvalReportData(projectId, mode), [projectId, mode]);
  const catalogPath = `/project-close/post-evaluation/catalog?id=${encodeURIComponent(projectId)}`;

  if (!data) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">未找到评价报告数据</p>
          <button
            type="button"
            onClick={() => navigate('/project-close/post-evaluation')}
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
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between gap-3 flex-wrap print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(catalogPath)}
              className="h-8 px-3 text-sm border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-arrow-left-line mr-1" />
              返回评价目录
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-steel-900 truncate">
                {mode === 'comp' ? '综评报告预览' : '自评报告预览'}
              </h1>
              <p className="text-xs text-steel-400 mt-0.5">
                预览确认后可打印 · {data.approvalNo}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer whitespace-nowrap"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
          >
            <i className="ri-printer-line mr-1" />
            打印报告
          </button>
        </div>

        <div className="bg-white rounded-lg border border-steel-200 p-4 md:p-6 print:border-0 print:rounded-none print:p-0">
          <div id="post-eval-report-print" className="overflow-x-auto">
            <ReportTable data={data} />
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #post-eval-report-print, #post-eval-report-print * { visibility: visible !important; }
          #post-eval-report-print {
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
