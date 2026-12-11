import Layout from '@/components/feature/Layout';

export default function SporadicCompletionFilingPage() {
  return (
    <Layout>
      <div className="space-y-3">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">零星工程完工验收备案</h1>
          <p className="text-xs text-steel-400 mt-0.5">办理零星工程完工验收及备案登记</p>
        </div>
        <div className="bg-white rounded-lg border border-dashed border-steel-200 px-8 py-20 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-3">
            <i className="ri-checkbox-circle-line text-xl text-emerald-500" />
          </div>
          <p className="text-sm font-medium text-steel-700">功能内容后续提供</p>
          <p className="text-xs text-steel-400 mt-1.5 max-w-sm leading-relaxed">
            本模块将支持零星工程完工申报、验收确认与备案归档等管理能力。
          </p>
        </div>
      </div>
    </Layout>
  );
}
