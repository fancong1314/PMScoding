import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';

/** 兼容旧路由：需求新增/编辑改为清单页弹窗 */
export default function DemandFormPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const projectId = params.get('projectId') || '';
  const mode = params.get('mode') || 'add';
  const id = params.get('id') || '';

  useEffect(() => {
    const qs = new URLSearchParams();
    if (projectId) qs.set('projectId', projectId);
    qs.set('mode', mode === 'view' ? 'view' : mode === 'edit' ? 'edit' : 'add');
    if (id) qs.set('id', id);
    navigate(`/project-contract/requirement/demand-list?${qs.toString()}`, { replace: true });
  }, [navigate, projectId, mode, id]);

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-8 text-center text-sm text-steel-400">
        正在打开需求表单…
      </div>
    </Layout>
  );
}
