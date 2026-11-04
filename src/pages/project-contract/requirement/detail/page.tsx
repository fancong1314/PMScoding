import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';

/** 兼容旧路由：需求详情改为清单页弹窗 */
export default function DemandDetailPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const projectId = params.get('projectId') || '';
  const id = params.get('id') || '';

  useEffect(() => {
    const qs = new URLSearchParams();
    if (projectId) qs.set('projectId', projectId);
    qs.set('mode', 'view');
    if (id) qs.set('id', id);
    navigate(`/project-contract/requirement/demand-list?${qs.toString()}`, { replace: true });
  }, [navigate, projectId, id]);

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 p-8 text-center text-sm text-steel-400">
        正在打开需求详情…
      </div>
    </Layout>
  );
}
