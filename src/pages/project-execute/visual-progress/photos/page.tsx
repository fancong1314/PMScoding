import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormSection, FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import {
  getVPById,
  getVPStatusLabel,
  upsertVPRecord,
  vpStatusMap,
  type VPPlanItem,
} from '@/mocks/visualProgressMocks';
import PlanItemsTable from '../components/PlanItemsTable';

export default function VisualProgressPhotosPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const contractId = params.get('contractId') || '';
  const contractNo = params.get('contractNo') || '';
  const contractName = params.get('contractName') || '';

  const app = useMemo(() => (id ? getVPById(id) : undefined), [id]);
  const [items, setItems] = useState<VPPlanItem[]>([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    setItems(
      (app?.planItems || []).map((it) => ({ ...it, photos: [...(it.photos || [])] })),
    );
  }, [app]);

  const listPath = `/project-execute/visual-progress/list?contractId=${encodeURIComponent(
    contractId || app?.contractId || '',
  )}&contractNo=${encodeURIComponent(contractNo || app?.contractNo || '')}&contractName=${encodeURIComponent(
    contractName || app?.contractName || '',
  )}`;

  if (!app) {
    return (
      <Layout>
        <div className="py-20 text-center">
          <p className="text-sm text-steel-400 mb-3">未找到记录</p>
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

  const st = vpStatusMap[app.status];

  const handleSave = () => {
    const time = new Date().toISOString().slice(0, 19).replace('T', ' ');
    upsertVPRecord({
      ...app,
      planItems: items,
      updateTime: time,
      opLogs: [
        {
          id: `L-${Date.now()}`,
          time,
          operator: '甲方',
          operatorRole: '甲方',
          action: '上传任务现场照片',
          remark: '已更新申报明细中的任务照片',
        },
        ...(app.opLogs || []),
      ],
    });
    setToast('照片已保存');
    setTimeout(() => {
      setToast('');
      navigate(listPath);
    }, 1000);
  };

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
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
              <h1 className="text-lg font-semibold text-steel-900 truncate">
                照片上传 · {app.applyNumber}
              </h1>
              <p className="text-xs text-steel-400 mt-0.5">
                仅可在申报明细中为各任务上传现场照片，其他字段不可修改
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${st.color}`}>
              {getVPStatusLabel(app.status)}
            </span>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-sm text-white rounded-md hover:opacity-90 cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
            >
              保存
            </button>
          </div>
        </div>

        <FormViewBlock title="合同与项目信息">
          <FormViewItem label="合同名称" value={app.contractName} fullWidth />
          <FormViewItem label="合同编号" value={app.contractNo} />
          <FormViewItem label="项目名称" value={app.projectName} fullWidth />
          <FormViewItem label="立项号" value={app.projectCode} />
        </FormViewBlock>

        <FormViewBlock title="申报信息">
          <FormViewItem label="单号" value={app.applyNumber} />
          <FormViewItem label="标题" value={app.title} fullWidth />
          <FormViewItem label="所属周期" value={app.periodLabel} />
          <FormViewItem label="起止日期" value={`${app.periodStart} ~ ${app.periodEnd}`} />
          <FormViewItem label="填报人" value={app.applicant} />
          <FormViewItem label="填报时间" value={app.applyTime} />
          <FormViewItem label="内容摘要" value={app.summary} fullWidth multiline />
        </FormViewBlock>

        <FormSection
          title="申报明细"
          icon="ri-list-check-2"
          subtitle="可针对每个任务项上传多张照片（非必填）"
        >
          <PlanItemsTable items={items} mode="photos" onChange={setItems} />
        </FormSection>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-md bg-steel-800 text-white text-sm shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
