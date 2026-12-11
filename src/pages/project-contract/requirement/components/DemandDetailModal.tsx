import {
  extractDemandNameKeyword,
  formatCurrency,
  type EngineeringDemand,
  type ProjectForRequirement,
} from '@/mocks/engineeringRequirementMocks';
import { getEngineeringRequirementAttachmentConfigs } from '@/mocks/archiveConfigMocks';
import { FormViewBlock, FormViewItem, formRow2Cls } from '@/components/feature/FormLayout';
import AttachmentUploadSection from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import { useMemo } from 'react';

interface Props {
  /** 项目合同场景必传；零星工程可不传 */
  project?: ProjectForRequirement | null;
  /** project：挂立项；sporadic：零星工程需求计划 */
  variant?: 'project' | 'sporadic';
  demand: EngineeringDemand;
  onClose: () => void;
}

const statusCls: Record<string, string> = {
  新建: 'bg-slate-100 text-slate-600',
  审批中: 'bg-amber-50 text-amber-700',
  已通过: 'bg-emerald-50 text-emerald-700',
  已驳回: 'bg-red-50 text-red-700',
  已撤回: 'bg-violet-50 text-violet-700',
  已撤销: 'bg-gray-50 text-gray-600',
};

export default function DemandDetailModal({
  project = null,
  variant = 'project',
  demand,
  onClose,
}: Props) {
  const isSporadic = variant === 'sporadic';
  const projectName = project?.name || '';
  const attachConfigs = useMemo(() => getEngineeringRequirementAttachmentConfigs(), []);
  const feeLines = demand.feeLines?.length ? demand.feeLines : [];
  const totalBudget = feeLines.reduce((s, l) => s + l.budgetAmount, 0) || demand.demandAmount;
  const uploads = useMemo(() => {
    const map: Record<string, { id: string; name: string; size: number }[]> = {};
    const names = demand.internalAttachments || [];
    attachConfigs.forEach((cfg, idx) => {
      const name = names[idx];
      map[cfg.id] = name ? [{ id: `${cfg.id}-1`, name, size: 120000 }] : [];
    });
    return map;
  }, [attachConfigs, demand.internalAttachments]);

  const metaItems = isSporadic
    ? [
        { label: '申请人', value: demand.applicant || demand.handler },
        { label: '申请时间', value: demand.applyTime || demand.createTime },
        { label: '需求编号', value: demand.demandNo },
      ]
    : [
        { label: '项目名称', value: `${projectName}（${project?.approvalNo || '—'}）` },
        { label: '项目负责人', value: project?.projectManager || '—' },
        { label: '项目大类', value: project?.majorType || '—' },
        { label: '项目类型', value: project?.projectType || '—' },
        { label: '立项号', value: project?.approvalNo || '—' },
        { label: '实施主管部门', value: project?.implementUnit || '—' },
        { label: '申请人', value: demand.applicant || demand.handler },
        { label: '申请时间', value: demand.applyTime || demand.createTime },
        { label: '需求编号', value: demand.demandNo },
      ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[1100px] max-w-[96vw] max-h-[92vh] flex flex-col overflow-hidden border border-steel-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-steel-100">
          <div className="flex items-center gap-3 min-w-0">
            <h3 className="text-base font-semibold text-steel-900 truncate">需求详情</h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusCls[demand.status] || ''}`}>
              {demand.status}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md text-steel-400 hover:bg-slate-100 hover:text-steel-700 cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          <div className="rounded-lg border border-steel-200 bg-slate-50/80 px-4 py-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
              {metaItems.map((item) => (
                <div key={item.label} className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <span className="text-sm text-steel-500 text-right">{item.label}</span>
                  <span className="text-sm text-steel-800 font-medium truncate">{item.value || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          <FormViewBlock title="需求信息">
            <FormViewItem
              label="需求名称"
              fullWidth
              value={
                isSporadic ? (
                  demand.demandName || '—'
                ) : (
                  <div className="flex gap-0 rounded-md overflow-hidden border border-steel-200 font-normal">
                    <span
                      className="px-3 py-2 text-sm bg-slate-100 text-steel-500 whitespace-nowrap max-w-[45%] truncate border-r border-steel-200"
                      title={projectName}
                    >
                      {projectName || '—'}
                    </span>
                    <span className="flex-1 px-3 py-2 text-sm text-steel-800 truncate" title={demand.demandName}>
                      {extractDemandNameKeyword(demand.demandName, projectName) || demand.demandName || '—'}
                    </span>
                  </div>
                )
              }
            />
            <FormViewItem label="需求部门" value={demand.demandDept} />
            <FormViewItem label="采购目录" value={demand.purchaseCategory} />
            <FormViewItem label="需求类型" value={demand.demandType} />
            <FormViewItem label="紧急程度" value={demand.urgencyLevel || '—'} />
            {isSporadic && (
              <FormViewItem
                label="是否框架合同"
                value={demand.isFrameworkContract ? '是' : '否'}
              />
            )}
            <FormViewItem label="计划招标时间" value={demand.planBidDate} />
            <FormViewItem label="采购方式" value={demand.purchaseMethod} />
            <FormViewItem label="报价方式" value={demand.quotationMethod || '—'} />
            <FormViewItem label="是否推荐供应商" value={demand.recommendSupplier ? '是' : '否'} />
            <FormViewItem
              label="推荐供应商"
              value={
                demand.recommendSupplier && demand.supplierName
                  ? `${demand.supplierName}${demand.supplierSapNo ? `（${demand.supplierSapNo}）` : ''}`
                  : '—'
              }
            />
          </FormViewBlock>

          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <div className="w-1 h-4 rounded-full bg-primary-500" />
              需求金额
              <span className="text-xs font-normal text-orange-600 ml-2">
                合计（元）：{formatCurrency(totalBudget)}
              </span>
            </h4>
            <div className="overflow-x-auto border border-steel-200 rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ backgroundColor: '#f5f7fa' }}>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600">费用类型</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">项目实际金额（元）</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">占用金额（元）</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">可用金额（元）</th>
                    <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600">预算金额（元）</th>
                  </tr>
                </thead>
                <tbody>
                  {feeLines.map((line) => (
                    <tr key={line.feeType} className="border-t border-steel-100">
                      <td className="px-3 py-2.5 text-steel-700">{line.feeType}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(line.actualAmount)}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{formatCurrency(line.occupiedAmount)}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-amber-600">{formatCurrency(line.availableAmount)}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-medium">{formatCurrency(line.budgetAmount)}</td>
                    </tr>
                  ))}
                  <tr className="border-t border-steel-200 bg-slate-50">
                    <td className="px-3 py-2.5 font-semibold">合计</td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold">
                      {formatCurrency(feeLines.reduce((s, l) => s + l.actualAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold">
                      {formatCurrency(feeLines.reduce((s, l) => s + l.occupiedAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-amber-600">
                      {formatCurrency(feeLines.reduce((s, l) => s + l.availableAmount, 0))}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold text-orange-600">
                      {formatCurrency(totalBudget)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className={formRow2Cls}>
            <FormViewItem
              label="情况说明"
              value={demand.situationDesc || demand.demandReason}
              multiline
              fullWidth
            />
            <FormViewItem label="备注" value={demand.remark} multiline fullWidth />
          </div>

          <AttachmentUploadSection
            majorType={project?.majorType || '营缮'}
            uploads={uploads}
            onChange={() => undefined}
            sectionRef={() => undefined}
            configs={attachConfigs}
            sourceLabel={
              isSporadic
                ? '零星工程需求申报所需附件'
                : '依据项目档案配置 · 项目合同管理 · 工程需求管理'
            }
            readonly
          />
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-steel-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm border border-steel-200 rounded-md text-steel-600 hover:bg-white cursor-pointer"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
