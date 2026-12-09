import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { ReportRecord } from '../types/report';

export async function downloadReportPdf(
  element: HTMLElement,
  report: ReportRecord
): Promise<void> {
  const dataUrl = await toPng(element, {
    quality: 1.0,
    pixelRatio: 2.4,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 6;
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2;

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (err) => reject(err);
    img.src = dataUrl;
  });

  const imgAspect = img.width / img.height;
  let drawWidth = usableWidth;
  let drawHeight = drawWidth / imgAspect;

  if (drawHeight > usableHeight) {
    drawHeight = usableHeight;
    drawWidth = drawHeight * imgAspect;
  }

  const x = (pageWidth - drawWidth) / 2;
  const y = margin;

  pdf.addImage(dataUrl, 'PNG', x, y, drawWidth, drawHeight, undefined, 'FAST');

  const safeReportNo = (report.reportNo || report.id || 'Report')
    .replace(/[^a-zA-Z0-9_\-]/g, '_');
  const fileName = `${safeReportNo}_${report.formType}.pdf`;
  pdf.save(fileName);
}
