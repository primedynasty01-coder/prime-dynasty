import * as XLSX from 'xlsx';
import { getFormTemplate, ReportRecord } from '../types/report';

function formatSystems(r: ReportRecord): string {
  const list = [...(r.systems || [])];
  if (list.includes('OTHERS') && r.otherSystemText.trim()) {
    return list
      .map((s) => (s === 'OTHERS' ? `OTHERS (${r.otherSystemText.trim()})` : s))
      .join(', ');
  }
  return list.join(', ');
}

function formatParticularWork(r: ReportRecord): string {
  return (r.particularWork || [])
    .filter((w) => w.startDate || w.completionDate || w.by)
    .map(
      (w) =>
        `${w.work}: ${w.startDate || '-'} to ${w.completionDate || '-'}${w.by ? ` (By: ${w.by})` : ''}`
    )
    .join(' | ');
}

function formatPartsList(rows: ReportRecord['faultyParts']): string {
  return (rows || [])
    .filter((p) => p.equipmentItem.trim() || p.modelPartNo.trim() || p.serialNo.trim())
    .map(
      (p, i) =>
        `${i + 1}. ${p.equipmentItem || '-'} [Model: ${p.modelPartNo || '-'}, S/N: ${p.serialNo || '-'}]`
    )
    .join(' | ');
}

function toSummaryRow(r: ReportRecord) {
  const meta = getFormTemplate(r.formType);
  return {
    'Report No.': r.reportNo,
    Date: r.date,
    Company:
      r.company === 'advance_secure'
        ? 'Advance Secure Sdn Bhd'
        : 'AS One Stop Supply Sdn Bhd',
    'Form Type': meta.dashboardTitle,
    Status: r.status.toUpperCase(),
    Customer: r.customer,
    'PIC Name': r.picName,
    'Site / Location': r.siteLocation,
    'Tel No.': r.telNo,
    'Job Type': r.jobType,
    Systems: formatSystems(r),
    'Delivery Order No.': r.deliveryOrderNo,
    'DO Date': r.deliveryOrderDate,
    'Invoice / Service Report No.':
      r.formKind === 'installation' ? r.invoiceNo : r.serviceReportNo,
    'Invoice / SR Date':
      r.formKind === 'installation' ? r.invoiceDate : r.serviceReportDate,
    'Details / Remarks / Findings':
      r.formKind === 'installation'
        ? r.remarks
        : [
            r.customerComplaint ? `Complaint: ${r.customerComplaint}` : '',
            r.inspectionFindings ? `Findings: ${r.inspectionFindings}` : '',
          ]
            .filter(Boolean)
            .join(' | '),
    'Prepared / Service By': r.preparedByName,
    'Prepared Date': r.preparedByDate,
    'Accepted By': r.acceptedByName,
    'Accepted Date': r.acceptedByDate,
  };
}

function toInstallationRow(r: ReportRecord) {
  return {
    'Report No.': r.reportNo,
    Date: r.date,
    Customer: r.customer,
    'PIC Name': r.picName,
    'Site / Location': r.siteLocation,
    'Tel No.': r.telNo,
    'Job Type': r.jobType,
    Systems: formatSystems(r),
    'Particular Work Schedule': formatParticularWork(r),
    'Delivery Order No.': r.deliveryOrderNo,
    'DO Date': r.deliveryOrderDate,
    'Invoice No.': r.invoiceNo,
    'Invoice Date': r.invoiceDate,
    Remarks: r.remarks,
    'Prepared By': r.preparedByName,
    'Prepared Date': r.preparedByDate,
    'Received / Accepted By': r.acceptedByName,
    'Accepted Date': r.acceptedByDate,
    Status: r.status.toUpperCase(),
  };
}

function toServiceRow(r: ReportRecord) {
  return {
    'Report No.': r.reportNo,
    Date: r.date,
    Customer: r.customer,
    'PIC Name': r.picName,
    'Site / Location': r.siteLocation,
    'Tel No.': r.telNo,
    'Job Type': r.jobType,
    Systems: formatSystems(r),
    'Customer Complaint / Reported Issue': r.customerComplaint,
    'Inspection / Findings': r.inspectionFindings,
    'Faulty Parts / Equipment Onsite': formatPartsList(r.faultyParts),
    'Replaced Parts / Equipment': formatPartsList(r.replacedParts),
    'Delivery Order No.': r.deliveryOrderNo,
    'DO Date': r.deliveryOrderDate,
    'Service Report No.': r.serviceReportNo,
    'Service Report Date': r.serviceReportDate,
    'Service By / Prepared By': r.preparedByName,
    'Service Date': r.preparedByDate,
    'Received / Accepted By': r.acceptedByName,
    'Accepted Date': r.acceptedByDate,
    Status: r.status.toUpperCase(),
  };
}

function autoSizeColumns(ws: XLSX.WorkSheet, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  ws['!cols'] = keys.map((key) => {
    const maxVal = Math.max(
      key.length,
      ...rows.map((r) => String(r[key] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxVal + 3, 12), 48) };
  });
}

export function exportReportsToExcel(
  reports: ReportRecord[],
  filenamePrefix = 'Installation_Service_Reports'
) {
  const wb = XLSX.utils.book_new();

  const summaryRows = reports.map(toSummaryRow);
  const summarySheet = XLSX.utils.json_to_sheet(
    summaryRows.length ? summaryRows : [{ Notice: 'No reports available yet' }]
  );
  autoSizeColumns(summarySheet, summaryRows);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'All Reports');

  const sheets: Array<{
    name: string;
    filter: (r: ReportRecord) => boolean;
    mapper: (r: ReportRecord) => Record<string, unknown>;
  }> = [
    {
      name: 'AdvSecure Install',
      filter: (r) => r.formType === 'advance_secure_installation',
      mapper: toInstallationRow,
    },
    {
      name: 'ASOneStop Install',
      filter: (r) => r.formType === 'as_one_stop_installation',
      mapper: toInstallationRow,
    },
    {
      name: 'ASOneStop Service',
      filter: (r) => r.formType === 'as_one_stop_service',
      mapper: toServiceRow,
    },
    {
      name: 'AdvSecure Service',
      filter: (r) => r.formType === 'advance_secure_service',
      mapper: toServiceRow,
    },
  ];

  for (const s of sheets) {
    const rows = reports.filter(s.filter).map(s.mapper);
    const ws = XLSX.utils.json_to_sheet(
      rows.length ? rows : [{ Notice: `No records for ${s.name}` }]
    );
    autoSizeColumns(ws, rows);
    XLSX.utils.book_append_sheet(wb, ws, s.name);
  }

  const today = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `${filenamePrefix}_${today}.xlsx`);
}

export function exportReportsToCsv(reports: ReportRecord[]) {
  const summaryRows = reports.map(toSummaryRow);
  const ws = XLSX.utils.json_to_sheet(
    summaryRows.length ? summaryRows : [{ Notice: 'No reports available yet' }]
  );
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Installation_Service_Reports_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
