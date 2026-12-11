import Layout from '@/components/feature/Layout';

export default function SporadicImageProgressPage() {
  return (
    <Layout>
      <div className="space-y-3">
        <div>
          <h1 className="text-lg font-semibold text-steel-900">零星工程形象进度</h1>
          <p className="text-xs text-steel-400 mt-0.5">跟踪零星工程现场形象进度与完成情况</p>
        </div>
        <div className="bg-white rounded-lg border border-dashed border-steel-200 px-8 py-20 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-3">
            <i className="ri-bar-chart-box-line text-xl text-emerald-500" />
          </div>
          <p className="text-sm font-medium text-steel-700">功能内容后续提供</p>
          <p className="text-xs text-steel-400 mt-1.5 max-w-sm leading-relaxed">
            本模块将支持零星工程形象进度填报、照片留存与完成比例统计等能力。
          </p>
        </div>
      </div>
    </Layout>
  );
}
