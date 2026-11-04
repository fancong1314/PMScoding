import { formatCurrency, type ContractDocument } from '@/mocks/contractDocumentMocks';

interface Props {
  open: boolean;
  fileName: string;
  contractName: string;
  contractNo?: string;
  partyA?: string;
  partyB?: string;
  amount?: number;
  mainContent?: string;
  onClose: () => void;
}

/** 合同文本附件预览（演示） */
export default function ContractTextPreviewModal({
  open,
  fileName,
  contractName,
  contractNo,
  partyA,
  partyB,
  amount,
  mainContent,
  onClose,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-[720px] max-w-[96vw] max-h-[88vh] flex flex-col overflow-hidden border border-steel-200">
        <div className="flex items-center justify-between px-5 py-3 border-b border-steel-100">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-steel-900 truncate">合同文本预览</h3>
            <p className="text-xs text-steel-400 mt-0.5 truncate" title={fileName}>
              <i className="ri-file-pdf-2-line mr-1" />
              {fileName || '—'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md text-steel-400 hover:bg-slate-100 hover:text-steel-700 cursor-pointer"
          >
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 bg-slate-50/80">
          <div className="bg-white border border-steel-200 rounded-lg p-6 shadow-sm min-h-[360px]">
            <h4 className="text-center text-lg font-semibold text-steel-900 mb-1">{contractName || '合同文本'}</h4>
            {contractNo && (
              <p className="text-center text-xs text-steel-400 mb-6">合同编号：{contractNo}</p>
            )}
            <div className="space-y-3 text-sm text-steel-700 leading-relaxed">
              <p>甲方：{partyA || '—'}</p>
              <p>乙方：{partyB || '—'}</p>
              <p>
                双方就「{contractName || '本项目'}」达成如下协议。
                {mainContent ? ` 主要内容：${mainContent}` : ''}
              </p>
              {typeof amount === 'number' && amount > 0 && (
                <p>合同含税金额：{formatCurrency(amount)} 元。</p>
              )}
              <p className="pt-4 text-steel-500 border-t border-dashed border-steel-200">
                （以上为演示预览内容，正式环境将展示合同 PDF / Word 正文。）
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-steel-100 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-steel-600 border border-steel-200 rounded-md hover:bg-white cursor-pointer"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}

export function buildPreviewFromDocument(doc: ContractDocument) {
  return {
    fileName: doc.contractTextFile || `${doc.contractNo || '合同'}-合同正本.pdf`,
    contractName: doc.contractName,
    contractNo: doc.contractNo,
    partyA: doc.partyA?.companyName,
    partyB: doc.partyB?.companyName || doc.contractorName,
    amount: doc.contractAmount,
    mainContent: doc.mainContent,
  };
}
