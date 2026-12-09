import React, { useRef, useState } from 'react';
import { ArrowLeft, Download, Edit3, Printer } from 'lucide-react';
import { getFormTemplate, ReportRecord } from '../types/report';
import { PrintableDocument } from './PrintableDocument';
import { downloadReportPdf } from '../utils/pdfExport';

interface ReportPreviewViewProps {
  report: ReportRecord;
  onBackToEdit: () => void;
  onBackToDashboard: () => void;
}

export const ReportPreviewView: React.FC<ReportPreviewViewProps> = ({
  report,
  onBackToEdit,
  onBackToDashboard,
}) => {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const template = getFormTemplate(report.formType);

  const handleDownloadPdf = async () => {
    if (!sheetRef.current) return;
    setIsExporting(true);
    try {
      await downloadReportPdf(sheetRef.current, report);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-3 sm:px-6 print:bg-white print:p-0">
      {/* Control Toolbar (hidden when printing) */}
      <div className="no-print max-w-5xl mx-auto mb-6 bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
          <div className="min-w-0">
            <p className="text-xs text-slate-500">Printable A4 Preview</p>
            <h1 className="text-base font-bold text-slate-900 truncate">
              {template.dashboardTitle} · {report.reportNo || 'Draft'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToEdit}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Form</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* Scrollable A4 Paper Frame on Mobile, Centered on Desktop */}
      <div className="overflow-x-auto pb-8 print:overflow-visible print:pb-0">
        <div
          ref={sheetRef}
          className="w-fit mx-auto shadow-md border border-slate-300 print:shadow-none print:border-none"
        >
          <PrintableDocument report={report} />
        </div>
      </div>
    </div>
  );
};
