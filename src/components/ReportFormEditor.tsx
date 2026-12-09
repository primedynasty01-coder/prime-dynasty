import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  COMPANY_PROFILES,
  createEmptyReport,
  getFormTemplate,
  ReportRecord,
  SYSTEM_OPTIONS,
} from '../types/report';
import { SignaturePad } from './SignaturePad';
import { ConfirmModal } from './ConfirmModal';
import { PrintableDocument } from './PrintableDocument';
import { downloadReportPdf } from '../utils/pdfExport';

interface ReportFormEditorProps {
  report: ReportRecord;
  isSaving: boolean;
  saveFeedback: string | null;
  onChange: (updated: ReportRecord) => void;
  onSave: (reportToSave: ReportRecord, markSubmitted?: boolean) => Promise<void>;
  onPreview: (reportToPreview: ReportRecord) => void;
  onBackToDashboard: () => void;
}

export const ReportFormEditor: React.FC<ReportFormEditorProps> = ({
  report,
  isSaving,
  saveFeedback,
  onChange,
  onSave,
  onPreview,
  onBackToDashboard,
}) => {
  const company = COMPANY_PROFILES[report.company];
  const template = getFormTemplate(report.formType);
  const isInstallation = report.formKind === 'installation';

  const [showClearModal, setShowClearModal] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const hiddenPrintRef = useRef<HTMLDivElement | null>(null);

  const updateField = <K extends keyof ReportRecord>(
    key: K,
    value: ReportRecord[K]
  ) => {
    onChange({
      ...report,
      [key]: value,
      updatedAtIso: new Date().toISOString(),
    });
  };

  const toggleSystem = (opt: string) => {
    const exists = report.systems.includes(opt);
    const next = exists
      ? report.systems.filter((s) => s !== opt)
      : [...report.systems, opt];
    updateField('systems', next);
  };

  const updateParticularWorkRow = (
    idx: number,
    field: 'work' | 'startDate' | 'completionDate' | 'by',
    val: string
  ) => {
    const next = report.particularWork.map((row, i) =>
      i === idx ? { ...row, [field]: val } : row
    );
    updateField('particularWork', next);
  };

  const addParticularWorkRow = () => {
    if (report.particularWork.length >= 25) return;
    updateField('particularWork', [
      ...report.particularWork,
      { work: '', startDate: '', completionDate: '', by: '' },
    ]);
  };

  const removeParticularWorkRow = (idx: number) => {
    if (report.particularWork.length <= 1) return;
    updateField(
      'particularWork',
      report.particularWork.filter((_, i) => i !== idx)
    );
  };

  const updatePartRow = (
    listKey: 'faultyParts' | 'replacedParts',
    idx: number,
    field: 'equipmentItem' | 'modelPartNo' | 'serialNo',
    val: string
  ) => {
    const next = report[listKey].map((row, i) =>
      i === idx ? { ...row, [field]: val } : row
    );
    updateField(listKey, next);
  };

  const addPartRow = (listKey: 'faultyParts' | 'replacedParts') => {
    const current = report[listKey];
    if (current.length >= 30) return;
    updateField(listKey, [
      ...current,
      {
        no: current.length + 1,
        equipmentItem: '',
        modelPartNo: '',
        serialNo: '',
      },
    ]);
  };

  const removePartRow = (
    listKey: 'faultyParts' | 'replacedParts',
    idx: number
  ) => {
    const current = report[listKey];
    if (current.length <= 1) return;
    const filtered = current
      .filter((_, i) => i !== idx)
      .map((r, i) => ({ ...r, no: i + 1 }));
    updateField(listKey, filtered);
  };

  const handleClearConfirmed = () => {
    const fresh = createEmptyReport(report.formType);
    onChange({
      ...fresh,
      id: report.id,
      ownerId: report.ownerId,
      ownerEmail: report.ownerEmail,
    });
    setShowClearModal(false);
  };

  const handleDirectDownloadPdf = async () => {
    if (!hiddenPrintRef.current) return;
    setIsGeneratingPdf(true);
    try {
      await downloadReportPdf(hiddenPrintRef.current, report);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Form Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              {company.name} · Form {template.number}
            </p>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
              {template.dashboardTitle}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={() => onPreview(report)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <Eye className="w-4 h-4" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={handleDirectDownloadPdf}
            disabled={isGeneratingPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingPdf ? 'Exporting...' : 'Download PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(report, true)}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {saveFeedback && (
        <div
          role="status"
          className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-sm font-medium"
        >
          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{saveFeedback}</span>
        </div>
      )}

      {/* Company Letterhead Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <img
              src={company.logoPath}
              alt={company.name}
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </div>
          <div className="text-xs sm:text-sm text-slate-600 space-y-0.5 md:text-right">
            <p className="font-bold text-slate-900">
              {company.name}{' '}
              <span className="font-normal text-slate-500">
                ({company.registrationNo})
              </span>
            </p>
            {company.headerLines.map((line, idx) => (
              <p key={idx} className="text-xs leading-snug">
                {line}
              </p>
            ))}
            <p className="text-xs text-blue-800 font-medium">
              Email: {company.email}
            </p>
          </div>
        </div>

        <div className="pt-4 text-center">
          <h2 className="text-xl sm:text-2xl font-bold tracking-wide text-slate-900">
            {template.documentTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Fill in the details below, sign digitally, and save or preview to
            print A4 report.
          </p>
        </div>
      </section>

      {/* SECTION 1: CUSTOMER / JOB INFORMATION */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-[#1f4e79] text-white px-4 py-3 text-sm font-bold tracking-wide">
          CUSTOMER / JOB INFORMATION
        </div>
        <div className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                CUSTOMER
              </label>
              <input
                type="text"
                value={report.customer}
                onChange={(e) => updateField('customer', e.target.value)}
                placeholder="Enter customer or company name"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                REPORT NO.
              </label>
              <input
                type="text"
                value={report.reportNo}
                onChange={(e) => updateField('reportNo', e.target.value)}
                placeholder="e.g. AS-INS-202612-101"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                SITE / LOCATION
              </label>
              <input
                type="text"
                value={report.siteLocation}
                onChange={(e) => updateField('siteLocation', e.target.value)}
                placeholder="Enter site address or branch location"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                PIC NAME
              </label>
              <input
                type="text"
                value={report.picName}
                onChange={(e) => updateField('picName', e.target.value)}
                placeholder="Person in charge name"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                JOB TYPE
              </label>
              <input
                type="text"
                value={report.jobType}
                onChange={(e) => updateField('jobType', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  TEL NO.
                </label>
                <input
                  type="tel"
                  value={report.telNo}
                  onChange={(e) => updateField('telNo', e.target.value)}
                  placeholder="e.g. 012-5319828"
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DATE
                </label>
                <input
                  type="date"
                  value={report.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 min-h-[44px]"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-700 mb-2.5">
              SYSTEM (Select all applicable)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SYSTEM_OPTIONS.map((opt) => {
                const checked = report.systems.includes(opt);
                return (
                  <label
                    key={opt}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors min-h-[44px] ${
                      checked
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSystem(opt)}
                      className="w-4 h-4 accent-blue-700 rounded shrink-0"
                    />
                    <span className="truncate">{opt}</span>
                  </label>
                );
              })}
            </div>

            {report.systems.includes('OTHERS') && (
              <div className="mt-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Specify Other System
                </label>
                <input
                  type="text"
                  value={report.otherSystemText}
                  onChange={(e) =>
                    updateField('otherSystemText', e.target.value)
                  }
                  placeholder="Enter other system type"
                  className="w-full sm:max-w-md px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* INSTALLATION FORM SECTIONS vs SERVICE JOB REPORT SECTIONS */}
      {isInstallation ? (
        <>
          {/* PARTICULAR WORK TABLE */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-sm font-bold tracking-wide">
                PARTICULAR WORK
              </span>
              <button
                type="button"
                onClick={addParticularWorkRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#1f4e79] hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Row</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#d9e2f3] text-slate-900 text-xs font-bold">
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[34%]">
                      PARTICULAR WORK
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[21%]">
                      START DATE
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[21%]">
                      COMPLETION DATE
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[18%]">
                      BY
                    </th>
                    <th className="py-2.5 px-2 border-b border-slate-300 w-[6%]">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.particularWork.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.work}
                          onChange={(e) =>
                            updateParticularWorkRow(idx, 'work', e.target.value)
                          }
                          placeholder="Work or equipment description"
                          className="w-full px-3 py-2 text-sm font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="date"
                          value={row.startDate}
                          onChange={(e) =>
                            updateParticularWorkRow(
                              idx,
                              'startDate',
                              e.target.value
                            )
                          }
                          className="w-full px-2.5 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="date"
                          value={row.completionDate}
                          onChange={(e) =>
                            updateParticularWorkRow(
                              idx,
                              'completionDate',
                              e.target.value
                            )
                          }
                          className="w-full px-2.5 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.by}
                          onChange={(e) =>
                            updateParticularWorkRow(idx, 'by', e.target.value)
                          }
                          placeholder="Technician"
                          className="w-full px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeParticularWorkRow(idx)}
                          disabled={report.particularWork.length <= 1}
                          aria-label="Remove row"
                          className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-30 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* DELIVERY ORDER */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 text-sm font-bold tracking-wide">
              DELIVERY ORDER
            </div>
            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DELIVERY ORDER NO
                </label>
                <input
                  type="text"
                  value={report.deliveryOrderNo}
                  onChange={(e) =>
                    updateField('deliveryOrderNo', e.target.value)
                  }
                  placeholder="Enter DO number"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DATE
                </label>
                <input
                  type="date"
                  value={report.deliveryOrderDate}
                  onChange={(e) =>
                    updateField('deliveryOrderDate', e.target.value)
                  }
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  INVOICE NO
                </label>
                <input
                  type="text"
                  value={report.invoiceNo}
                  onChange={(e) => updateField('invoiceNo', e.target.value)}
                  placeholder="Enter invoice number"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DATE
                </label>
                <input
                  type="date"
                  value={report.invoiceDate}
                  onChange={(e) => updateField('invoiceDate', e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>
            </div>
          </section>

          {/* REMARKS */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 text-sm font-bold tracking-wide">
              REMARKS
            </div>
            <div className="p-4 sm:p-6">
              <textarea
                rows={4}
                value={report.remarks}
                onChange={(e) => updateField('remarks', e.target.value)}
                placeholder="Enter installation notes, handover details, or site remarks..."
                className="w-full px-3.5 py-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
              />
            </div>
          </section>
        </>
      ) : (
        <>
          {/* SERVICE DETAILS */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 text-sm font-bold tracking-wide">
              SERVICE DETAILS
            </div>
            <div className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  CUSTOMER COMPLAINT / REPORTED ISSUE
                </label>
                <textarea
                  rows={3}
                  value={report.customerComplaint}
                  onChange={(e) =>
                    updateField('customerComplaint', e.target.value)
                  }
                  placeholder="Describe the issue reported by the customer..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  INSPECTION / FINDINGS
                </label>
                <textarea
                  rows={4}
                  value={report.inspectionFindings}
                  onChange={(e) =>
                    updateField('inspectionFindings', e.target.value)
                  }
                  placeholder="Enter technician inspection findings, root cause, and actions taken..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
                />
              </div>
            </div>
          </section>

          {/* PARTS / EQUIPMENT FAULTY / PROBLEM ONSITE */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-sm font-bold tracking-wide">
                PARTS / EQUIPMENT FAULTY / PROBLEM ONSITE
              </span>
              <button
                type="button"
                onClick={() => addPartRow('faultyParts')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#1f4e79] hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Equipment</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#d9e2f3] text-slate-900 text-xs font-bold">
                    <th className="py-2.5 px-3 text-center border-b border-slate-300 w-[8%]">
                      NO.
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[36%]">
                      EQUIPMENT / ITEM
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[25%]">
                      MODEL / PART NO.
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[25%]">
                      SERIAL NO.
                    </th>
                    <th className="py-2.5 px-2 border-b border-slate-300 w-[6%]">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.faultyParts.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="p-2.5 text-center font-mono tabular-nums font-semibold text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.equipmentItem}
                          onChange={(e) =>
                            updatePartRow(
                              'faultyParts',
                              idx,
                              'equipmentItem',
                              e.target.value
                            )
                          }
                          placeholder="Faulty equipment or part"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.modelPartNo}
                          onChange={(e) =>
                            updatePartRow(
                              'faultyParts',
                              idx,
                              'modelPartNo',
                              e.target.value
                            )
                          }
                          placeholder="Model / part no."
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.serialNo}
                          onChange={(e) =>
                            updatePartRow(
                              'faultyParts',
                              idx,
                              'serialNo',
                              e.target.value
                            )
                          }
                          placeholder="Serial no."
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removePartRow('faultyParts', idx)}
                          disabled={report.faultyParts.length <= 1}
                          aria-label="Remove faulty row"
                          className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-30 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* PARTS / EQUIPMENT REPLACED */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-sm font-bold tracking-wide">
                PARTS / EQUIPMENT REPLACED
              </span>
              <button
                type="button"
                onClick={() => addPartRow('replacedParts')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-[#1f4e79] hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Part</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[#d9e2f3] text-slate-900 text-xs font-bold">
                    <th className="py-2.5 px-3 text-center border-b border-slate-300 w-[8%]">
                      NO.
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[36%]">
                      EQUIPMENT / ITEM
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[25%]">
                      MODEL / PART NO.
                    </th>
                    <th className="py-2.5 px-3 text-left border-b border-slate-300 w-[25%]">
                      SERIAL NO.
                    </th>
                    <th className="py-2.5 px-2 border-b border-slate-300 w-[6%]">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {report.replacedParts.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="p-2.5 text-center font-mono tabular-nums font-semibold text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.equipmentItem}
                          onChange={(e) =>
                            updatePartRow(
                              'replacedParts',
                              idx,
                              'equipmentItem',
                              e.target.value
                            )
                          }
                          placeholder="Replaced equipment or part"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.modelPartNo}
                          onChange={(e) =>
                            updatePartRow(
                              'replacedParts',
                              idx,
                              'modelPartNo',
                              e.target.value
                            )
                          }
                          placeholder="Model / part no."
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.serialNo}
                          onChange={(e) =>
                            updatePartRow(
                              'replacedParts',
                              idx,
                              'serialNo',
                              e.target.value
                            )
                          }
                          placeholder="Serial no."
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[40px]"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removePartRow('replacedParts', idx)}
                          disabled={report.replacedParts.length <= 1}
                          aria-label="Remove replaced row"
                          className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-30 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* SERVICE / DOCUMENTATION */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#1f4e79] text-white px-4 py-3 text-sm font-bold tracking-wide">
              SERVICE / DOCUMENTATION
            </div>
            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DELIVERY ORDER NO.
                </label>
                <input
                  type="text"
                  value={report.deliveryOrderNo}
                  onChange={(e) =>
                    updateField('deliveryOrderNo', e.target.value)
                  }
                  placeholder="Enter DO number"
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DATE
                </label>
                <input
                  type="date"
                  value={report.deliveryOrderDate}
                  onChange={(e) =>
                    updateField('deliveryOrderDate', e.target.value)
                  }
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  SERVICE REPORT NO.
                </label>
                <input
                  type="text"
                  value={report.serviceReportNo}
                  onChange={(e) =>
                    updateField('serviceReportNo', e.target.value)
                  }
                  placeholder="Enter service report no."
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  DATE
                </label>
                <input
                  type="date"
                  value={report.serviceReportDate}
                  onChange={(e) =>
                    updateField('serviceReportDate', e.target.value)
                  }
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>
            </div>
          </section>
        </>
      )}

      {/* CUSTOMER ACCEPTANCE */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-[#1f4e79] text-white px-4 py-3 text-sm font-bold tracking-wide">
          CUSTOMER ACCEPTANCE
        </div>
        <div className="p-4 sm:p-6 space-y-5">
          <p className="text-sm font-medium text-slate-800 bg-blue-50/70 border border-blue-100 rounded-lg px-4 py-3">
            {isInstallation
              ? 'I/We acknowledge that the above installation works have been completed and the system/equipment has been tested and handed over.'
              : 'I/We acknowledge that the above service work has been completed and the system/equipment has been tested.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Technician Signature */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="bg-[#d9e2f3] text-slate-900 text-xs font-bold text-center py-2 rounded-md">
                {isInstallation ? 'PREPARED BY' : 'SERVICE BY / PREPARED BY'}
              </div>

              <SignaturePad
                label="Technician Signature"
                value={report.preparedBySignature}
                onChange={(sig) => updateField('preparedBySignature', sig)}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={report.preparedByName}
                  onChange={(e) =>
                    updateField('preparedByName', e.target.value)
                  }
                  placeholder="Technician full name"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={report.preparedByDate}
                  onChange={(e) =>
                    updateField('preparedByDate', e.target.value)
                  }
                  className="w-full px-3.5 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>
            </div>

            {/* Customer Signature */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="bg-[#d9e2f3] text-slate-900 text-xs font-bold text-center py-2 rounded-md">
                RECEIVED / ACCEPTED BY
              </div>

              <SignaturePad
                label="Customer Signature"
                value={report.acceptedBySignature}
                onChange={(sig) => updateField('acceptedBySignature', sig)}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={report.acceptedByName}
                  onChange={(e) =>
                    updateField('acceptedByName', e.target.value)
                  }
                  placeholder="Customer full name"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={report.acceptedByDate}
                  onChange={(e) =>
                    updateField('acceptedByDate', e.target.value)
                  }
                  className="w-full px-3.5 py-2 text-sm tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 min-h-[44px]"
                />
              </div>
            </div>
          </div>

          <p className="text-center text-xs italic text-slate-500 pt-2">
            {isInstallation
              ? 'This form serves as the installation completion and customer handover record.'
              : 'This form serves as the service completion and customer acknowledgement record.'}
          </p>
        </div>
      </section>

      {/* Bottom Action Bar for Convenience on Mobile */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={() => onPreview(report)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors min-h-[44px]"
          >
            <Eye className="w-4 h-4" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={handleDirectDownloadPdf}
            disabled={isGeneratingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 rounded-lg transition-colors min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingPdf ? 'Exporting...' : 'Download PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(report, true)}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors min-h-[44px]"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Off-screen Printable Render Container for Direct Download PDF */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          pointerEvents: 'none',
        }}
      >
        <div ref={hiddenPrintRef}>
          <PrintableDocument report={report} />
        </div>
      </div>

      <ConfirmModal
        open={showClearModal}
        title="Clear all form fields?"
        description="This will reset every customer detail, table row, remark, and signature in this form back to blank."
        confirmLabel="Clear Form"
        danger
        onConfirm={handleClearConfirmed}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
};
