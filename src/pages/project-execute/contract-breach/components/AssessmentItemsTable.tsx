import { assessmentTypeStyle, formatAssessmentAmount } from '@/mocks/assessmentItemMocks';
import type { BreachAssessmentItemRef } from '@/mocks/contractBreachMocks';

interface Props {
  items: BreachAssessmentItemRef[];
  emptyText?: string;
}

/** 考核事项明细表（列表金额弹窗 / 详情页共用） */
export default function AssessmentItemsTable({
  items,
  emptyText = '暂无考核事项',
}: Props) {
  if (!items.length) {
    return (
      <div className="py-8 text-center text-sm text-steel-400 border border-steel-100 rounded-lg bg-slate-50">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-steel-200 rounded-lg">
      <table className="w-full text-sm min-w-[560px]">
        <thead className="bg-slate-50">
          <tr className="border-b border-steel-200">
            <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">
              编号
            </th>
            <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">
              考核事项
            </th>
            <th className="px-3 py-2.5 text-left text-xs font-semibold text-steel-600 whitespace-nowrap">
              考核类型
            </th>
            <th className="px-3 py-2.5 text-right text-xs font-semibold text-steel-600 whitespace-nowrap">
              金额（元）
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.id} className="border-b border-slate-100 last:border-b-0">
              <td className="px-3 py-2.5 font-mono text-steel-700 whitespace-nowrap">{row.code}</td>
              <td className="px-3 py-2.5 font-medium text-steel-800">{row.shortName}</td>
              <td className="px-3 py-2.5">
                <span
                  className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                    assessmentTypeStyle[row.assessmentType as keyof typeof assessmentTypeStyle] ||
                    'bg-slate-50 text-slate-600 border border-slate-200'
                  }`}
                >
                  {row.assessmentType}
                </span>
              </td>
              <td className="px-3 py-2.5 text-right font-mono text-steel-700 whitespace-nowrap">
                {formatAssessmentAmount(row.amountYuan)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
