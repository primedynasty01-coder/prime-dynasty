import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Edit3,
  Eye,
  FileSpreadsheet,
  FileText,
  HardDrive,
  Search,
  Trash2,
} from 'lucide-react';
import {
  COMPANY_PROFILES,
  FORM_TEMPLATES,
  FormType,
  getFormTemplate,
  ReportRecord,
} from '../types/report';
import { exportReportsToCsv, exportReportsToExcel } from '../utils/excelExport';
import { ConfirmModal } from './ConfirmModal';

interface DashboardViewProps {
  reports: ReportRecord[];
  isLoading: boolean;
  user: User | null;
  activeSection: 'dashboard' | 'records';
  onSelectForm: (formType: FormType) => void;
  onEditReport: (report: ReportRecord) => void;
  onPreviewReport: (report: ReportRecord) => void;
  onDeleteReport: (report: ReportRecord) => Promise<void>;
  onSignIn: () => Promise<void>;
  onSyncLocalToCloud: () => Promise<void>;
  isSyncingCloud: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  reports,
  isLoading,
  user,
  activeSection,
  onSelectForm,
  onEditReport,
  onPreviewReport,
  onDeleteReport,
  onSignIn,
  onSyncLocalToCloud,
  isSyncingCloud,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [companyFilter, setCompanyFilter] = useState<
    'all' | 'advance_secure' | 'as_one_stop'
  >('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'installation' | 'service'>(
    'all'
  );
  const [deleteTarget, setDeleteTarget] = useState<ReportRecord | null>(null);

  const localPendingCount = useMemo(
    () => reports.filter((r) => r.syncState !== 'cloud').length,
    [reports]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (companyFilter !== 'all' && r.company !== companyFilter) return false;
      if (kindFilter !== 'all' && r.formKind !== kindFilter) return false;
      if (!q) return true;
      return (
        r.reportNo.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.picName.toLowerCase().includes(q) ||
        r.siteLocation.toLowerCase().includes(q) ||
        r.preparedByName.toLowerCase().includes(q) ||
        r.date.toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery, companyFilter, kindFilter]);

  const stats = useMemo(() => {
    const total = reports.length;
    const installations = reports.filter(
      (r) => r.formKind === 'installation'
    ).length;
    const services = reports.filter((r) => r.formKind === 'service').length;
    return { total, installations, services };
  }, [reports]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Main Form Selection Dashboard (hidden only if user specifically clicked Records tab? No, keep Dashboard overview clean and jump/focus cleanly) */}
      {activeSection === 'dashboard' && (
        <section className="space-y-6">
          {/* Clean Corporate Intro & Dual Logo Header */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-blue-700 tracking-wide">
                  Installation &amp; Service Report Management System
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                  Select a form to start a new field report
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Complete customer job details, log equipment and parts, capture
                  digital signatures, and print A4 reports or export records to
                  Excel.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2 lg:pt-0 shrink-0">
                <div className="flex items-center justify-center bg-white border border-slate-200 rounded-lg px-4 py-2.5">
                  <img
                    src={COMPANY_PROFILES.advance_secure.logoPath}
                    alt="Advance Secure Sdn Bhd"
                    className="h-11 w-auto object-contain"
                  />
                </div>
                <div className="flex items-center justify-center bg-white border border-slate-200 rounded-lg px-4 py-2.5">
                  <img
                    src={COMPANY_PROFILES.as_one_stop.logoPath}
                    alt="AS One Stop Supply Sdn Bhd"
                    className="h-10 w-auto object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Clean KPI Summary Strip (no cards inside cards, subtle hairline top border) */}
            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <p className="text-xs text-slate-500">Saved Reports</p>
                <p className="mt-0.5 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.total}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Installation Forms</p>
                <p className="mt-0.5 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.installations}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Service Job Reports</p>
                <p className="mt-0.5 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.services}
                </p>
              </div>
            </div>
          </div>

          {/* Four Form Selection Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {FORM_TEMPLATES.map((tpl) => {
              const company = COMPANY_PROFILES[tpl.company];
              return (
                <button
                  key={tpl.formType}
                  type="button"
                  onClick={() => onSelectForm(tpl.formType)}
                  className="group text-left bg-white border border-slate-200 hover:border-blue-600 rounded-xl p-5 sm:p-6 transition-all flex flex-col justify-between gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="space-y-4 w-full">
                    <div className="flex items-center justify-between gap-4">
                      <img
                        src={company.logoPath}
                        alt={company.name}
                        className="h-10 sm:h-11 w-auto object-contain"
                      />
                      <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                        Form 0{tpl.number}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        {company.name} ·{' '}
                        {tpl.formKind === 'installation'
                          ? 'Installation'
                          : 'Service Job'}
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-blue-800 transition-colors">
                        {tpl.dashboardTitle}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {tpl.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="w-full pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-blue-700 group-hover:text-blue-800">
                      Open Form
                    </span>
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 text-blue-700 group-hover:bg-blue-700 group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Collected Records & Excel Sheet Review Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            {activeSection === 'records' && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('navigate-dashboard'))}
                className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
              >
                <span>← Back to All Four Forms</span>
              </button>
            )}
            <h2 className="text-xl font-bold text-slate-900">
              Submitted Records &amp; Excel Sheet
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Review all saved installation and service reports or export them to
              a multi-tab Excel workbook.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user && localPendingCount > 0 && (
              <button
                type="button"
                onClick={onSyncLocalToCloud}
                disabled={isSyncingCloud}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-blue-800 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
              >
                <CloudUpload className="w-4 h-4" />
                <span>
                  {isSyncingCloud
                    ? 'Syncing...'
                    : `Sync ${localPendingCount} Local Report${localPendingCount > 1 ? 's' : ''}`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => exportReportsToCsv(filteredReports)}
              disabled={filteredReports.length === 0}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
            >
              <FileText className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => exportReportsToExcel(filteredReports)}
              disabled={filteredReports.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Cloud Sync Notice when not signed in */}
        {!user && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-900">
                Cloud database sync is ready
              </p>
              <p className="text-xs sm:text-sm text-slate-600">
                Reports currently save to this device. Sign in with Google to
                collect and review records across all technicians and devices.
              </p>
            </div>
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <Cloud className="w-4 h-4" />
              <span>Sign in with Google</span>
            </button>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by report no., customer, site, PIC, or technician..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-600 min-h-[44px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Companies' },
                  { id: 'advance_secure', label: 'Advance Secure' },
                  { id: 'as_one_stop', label: 'AS One Stop' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCompanyFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    companyFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: 'All Types' },
                  { id: 'installation', label: 'Installation' },
                  { id: 'service', label: 'Service Job' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKindFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    kindFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Records Spreadsheet Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-11 bg-slate-100 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">
                No reports found
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                {reports.length === 0
                  ? 'Choose one of the four forms above to create your first installation or service report.'
                  : 'Try clearing your search text or changing the company/type filters.'}
              </p>
              {reports.length === 0 && (
                <button
                  type="button"
                  onClick={() => onSelectForm('advance_secure_installation')}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors min-h-[44px]"
                >
                  <span>Create First Report</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[860px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 text-left">Report No.</th>
                    <th className="py-3 px-4 text-left">Date</th>
                    <th className="py-3 px-4 text-left">Company &amp; Form</th>
                    <th className="py-3 px-4 text-left">Customer</th>
                    <th className="py-3 px-4 text-left">Site / Location</th>
                    <th className="py-3 px-4 text-left">Systems</th>
                    <th className="py-3 px-4 text-left">Prepared By</th>
                    <th className="py-3 px-4 text-left">Storage</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredReports.map((r) => {
                    const tpl = getFormTemplate(r.formType);
                    return (
                      <tr
                        key={r.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                          {r.reportNo || '—'}
                        </td>
                        <td className="py-3 px-4 tabular-nums text-slate-600 whitespace-nowrap">
                          {r.date || '—'}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">
                            {tpl.shortTitle}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-800 max-w-[180px] truncate">
                          {r.customer || '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-[180px] truncate">
                          {r.siteLocation || '—'}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 max-w-[160px] truncate">
                          {r.systems.length > 0 ? r.systems.join(', ') : '—'}
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {r.preparedByName || '—'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {r.syncState === 'cloud' ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Cloud</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                              <HardDrive className="w-3.5 h-3.5" />
                              <span>Local</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onEditReport(r)}
                              title="Edit report"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onPreviewReport(r)}
                              title="Preview & Print"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Print / PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(r)}
                              title="Delete report"
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this report?"
        description={
          deleteTarget
            ? `Report ${deleteTarget.reportNo || deleteTarget.id} (${deleteTarget.customer || 'Unnamed customer'}) will be permanently removed.`
            : ''
        }
        confirmLabel="Delete Report"
        danger
        onConfirm={async () => {
          if (deleteTarget) {
            await onDeleteReport(deleteTarget);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
