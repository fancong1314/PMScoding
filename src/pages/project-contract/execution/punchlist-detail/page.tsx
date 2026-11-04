import { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/feature/Layout';
import { FormViewBlock, FormViewItem } from '@/components/feature/FormLayout';
import AttachmentUploadSection from '@/pages/project-initiation/declaration/form/components/AttachmentUploadSection';
import {
  getPunchlistAttachmentConfigs,
  getPunchlistRecheckAttachmentConfigs,
} from '@/mocks/archiveConfigMocks';
import {
  canRecheckPunchlist,
  getPunchlistItem,
  isPunchlistOverdue,
  punchlistStatusMap,
  recheckPunchlistItem,
} from '@/mocks/punchlists';
import { buildAttachmentUploadMap, ExecutionHistorySection } from '../components/executionViewUtils';
import PunchlistRecheckModal from '../components/PunchlistRecheckModal';

export default function PunchlistDetailPage() {
  const navigate = useNavigate();
  const [urlParams] = useSearchParams();
  const id = urlParams.get('id') || '';
  const contractId = urlParams.get('contractId') || '';
  const [tick, setTick] = useState(0);
  const [showRecheck, setShowRecheck] = useState(false);
  const [toast, setToast] = useState('');

  const item = useMemo(() => getPunchlistItem(id, contractId), [id, contractId, tick]);
  const backPath = `/project-contract/execution/list?contractId=${contractId}`;
  const attachConfigs = useMemo(() => getPunchlistAttachmentConfigs(), []);
  const recheckConfigs = useMemo(() => getPunchlistRecheckAttachmentConfigs(), []);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const recheckRef = useRef<HTMLDivElement | null>(null);
  const uploads = useMemo(
    () => buildAttachmentUploadMap(item?.proofFiles, attachConfigs),
    [item?.proofFiles, attachConfigs],
  );
  const recheckUploads = useMemo(
    () => buildAttachmentUploadMap(item?.recheckFiles, recheckConfigs),
    [item?.recheckFiles, recheckConfigs],
  );
  const st = item ? punchlistStatusMap[item.status] : null;
  const overdue = item ? isPunchlistOverdue(item) : false;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <Layout>
      <div className="bg-white rounded-lg border border-steel-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100 gap-3 flex-wrap">
          <div>
            <h1 className="text-base font-semibold text-steel-900 inline-flex items-center gap-2">
              尾项详情
              {overdue && (
                <span className="text-xs text-red-600 font-normal">
                  <i className="ri-error-warning-fill" /> 超期
                </span>
              )}
            </h1>
            <p className="text-xs text-steel-500 mt-0.5">尾项清单下发 → 验收申请 → 监理审核 → 甲方复查</p>
          </div>
          <div className="flex items-center gap-2">
            {item && canRecheckPunchlist(item) && (
              <button
                type="button"
                onClick={() => setShowRecheck(true)}
                className="px-3 py-1.5 text-sm text-white bg-amber-600 hover:bg-amber-700 rounded-md cursor-pointer inline-flex items-center gap-1"
              >
                <i className="ri-audit-line" />
                复查
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(backPath)}
              className="px-3 py-1.5 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1"
            >
              <i className="ri-arrow-left-line" />
              返回列表
            </button>
          </div>
        </div>
        {!item ? (
          <p className="p-8 text-center text-sm text-steel-400">未找到该尾项</p>
        ) : (
          <div className="p-5 space-y-5">
            <div className="px-3 py-2.5 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-800 flex items-start gap-2">
              <i className="ri-error-warning-line mt-0.5 shrink-0" />
              <span>请在5天内完成复查，否则按公司规定触发考核。</span>
            </div>
            <FormViewBlock title="尾项清单（甲方下发）">
              <FormViewItem label="尾项编号" value={item.itemNumber} />
              <FormViewItem
                label="状态"
                value={
                  st ? (
                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${st.color} ${st.bg}`}>
                      {st.label}
                    </span>
                  ) : (
                    '—'
                  )
                }
              />
              <FormViewItem label="尾项名称" value={item.name} fullWidth />
              <FormViewItem label="描述" value={item.description} multiline fullWidth />
              <FormViewItem label="检查人工号" value={item.checkerId} />
              <FormViewItem label="甲方检查人" value={item.checkerName} />
              <FormViewItem label="下发时间" value={item.publishTime} />
              <FormViewItem label="计划完工时间" value={item.planCompleteDate || '—'} />
              <FormViewItem
                label="甲方附件"
                value={item.ownerAttachments.length > 0 ? item.ownerAttachments.join('、') : '—'}
                fullWidth
              />
            </FormViewBlock>
            <FormViewBlock title="验收申请">
              <FormViewItem label="实际完工时间" value={item.actualCompleteDate || '—'} />
              <FormViewItem label="验收申请说明" value={item.acceptRemark || '—'} multiline fullWidth />
              <FormViewItem label="检查结果" value={item.checkResult || '—'} />
              <FormViewItem label="检查结果说明" value={item.checkResultRemark || '—'} multiline fullWidth />
              <FormViewItem label="当前审核人" value={item.currentApprover || '—'} />
            </FormViewBlock>
            <AttachmentUploadSection
              majorType="施工"
              uploads={uploads}
              onChange={() => undefined}
              sectionRef={(el) => {
                attachRef.current = el;
              }}
              readonly
              configs={attachConfigs}
              sourceLabel="依据项目档案配置 · 合同执行管理 · 尾项验收"
            />
            {(item.checkResult === '合格' || item.checkResult === '不合格' || Object.keys(item.recheckFiles || {}).length > 0) && (
              <AttachmentUploadSection
                majorType="施工"
                uploads={recheckUploads}
                onChange={() => undefined}
                sectionRef={(el) => {
                  recheckRef.current = el;
                }}
                readonly
                configs={recheckConfigs}
                sourceLabel="依据项目档案配置 · 合同执行管理 · 尾项复查"
              />
            )}
            <ExecutionHistorySection history={item.history} />
          </div>
        )}
      </div>

      {showRecheck && item && (
        <PunchlistRecheckModal
          item={item}
          onClose={() => setShowRecheck(false)}
          onConfirm={(payload) => {
            const updated = recheckPunchlistItem(item.id, contractId, payload);
            setShowRecheck(false);
            if (!updated) {
              showToast('当前尾项不可复查');
              return;
            }
            setTick((v) => v + 1);
            showToast(payload.passed ? '复查通过' : '复查不通过已登记');
          }}
        />
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-slate-800 text-white text-sm rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </Layout>
  );
}
