import { useState } from 'react';
import type { HandoverApplication } from '@/mocks/handovers';

export type HandoverReviewResult = 'pass' | 'reject';

interface Props {
  app: HandoverApplication;
  onClose: () => void;
  onConfirm: (payload: { result: HandoverReviewResult; remark: string }) => void;
}

export default function HandoverReviewModal({ app, onClose, onConfirm }: Props) {
  const [result, setResult] = useState<HandoverReviewResult | ''>('');
  const [remark, setRemark] = useState('');
  const [error, setError] = useState('');

  const remarkLabel = result === 'reject' ? '原因说明' : '意见说明';
  const remarkPlaceholder =
    result === 'reject'
      ? '请填写不通过的原因说明'
      : result === 'pass'
        ? '请填写审批通过的意见说明'
        : '请先选择审批结果，再填写说明';

  const handleSubmit = () => {
    if (!result) {
      setError('请选择审批结果：通过或不通过');
      return;
    }
    if (!remark.trim()) {
      setError(result === 'pass' ? '请填写意见说明' : '请填写原因说明');
      return;
    }
    setError('');
    onConfirm({ result, remark: remark.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-[560px] max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-200 shrink-0">
          <div>
            <h3 className="text-base font-semibold text-steel-900">完工申请审核</h3>
            <p className="text-xs text-steel-500 mt-0.5">
              {app.applyNumber} · {app.projectContractName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-steel-400 hover:text-steel-600 hover:bg-slate-100 rounded cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 border border-steel-100 rounded-lg p-3">
            <div>
              <span className="text-xs text-steel-400 block mb-0.5">合同编号</span>
              <span className="text-steel-800">{app.contractNumber}</span>
            </div>
            <div>
              <span className="text-xs text-steel-400 block mb-0.5">实际完工时间</span>
              <span className="text-steel-800">{app.completionDate || '—'}</span>
            </div>
            <div className="col-span-2">
              <span className="text-xs text-steel-400 block mb-0.5">申请人</span>
              <span className="text-steel-800">
                {app.applicant} · {app.applyTime}
              </span>
            </div>
          </div>

          <div>
            <label className="text-sm text-steel-600 mb-2 block">
              <span className="text-red-500 mr-0.5">*</span>审批结果
            </label>
            <div className="flex items-center gap-6">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="handover-review-result"
                  checked={result === 'pass'}
                  onChange={() => {
                    setResult('pass');
                    setError('');
                  }}
                  className="accent-emerald-600 cursor-pointer"
                />
                <span className="text-emerald-700 font-medium">通过</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="handover-review-result"
                  checked={result === 'reject'}
                  onChange={() => {
                    setResult('reject');
                    setError('');
                  }}
                  className="accent-red-600 cursor-pointer"
                />
                <span className="text-red-600 font-medium">不通过</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-sm text-steel-600 mb-2 block">
              <span className="text-red-500 mr-0.5">*</span>
              {result ? remarkLabel : '意见说明 / 原因说明'}
            </label>
            <textarea
              value={remark}
              onChange={(e) => {
                setRemark(e.target.value);
                setError('');
              }}
              rows={4}
              maxLength={500}
              placeholder={remarkPlaceholder}
              className="w-full px-3 py-2 text-sm border border-steel-200 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
            />
            <p className="mt-1 text-xs text-steel-400 text-right">{remark.length}/500</p>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              <i className="ri-error-warning-line mr-1" />
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 px-5 py-3 border-t border-steel-100 shrink-0 bg-slate-50/80">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 text-sm text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer inline-flex items-center gap-1"
          >
            <i className="ri-check-line" />
            提交审核
          </button>
        </div>
      </div>
    </div>
  );
}
