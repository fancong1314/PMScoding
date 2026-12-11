import { useLocation } from 'react-router-dom';

/** 项目合同管理 · 合同资料管理 */
export const CONTRACT_DOCUMENT_BASE = '/project-contract/document';

/** 零星工程 · 零星工程合同管理（复用合同资料管理页面） */
export const FRAMEWORK_CONTRACT_BASE = '/project-sporadic/framework-contract';

/** 按当前路由返回合同资料功能基路径 */
export function useDocumentBasePath() {
  const { pathname } = useLocation();
  if (pathname.startsWith(FRAMEWORK_CONTRACT_BASE)) return FRAMEWORK_CONTRACT_BASE;
  return CONTRACT_DOCUMENT_BASE;
}

export function useDocumentModuleTitle() {
  const base = useDocumentBasePath();
  return base === FRAMEWORK_CONTRACT_BASE ? '零星工程合同管理' : '合同资料管理';
}

/** 是否处于零星工程·零星工程合同管理路由 */
export function useIsFrameworkContract() {
  return useDocumentBasePath() === FRAMEWORK_CONTRACT_BASE;
}
