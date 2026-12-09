import React from 'react';
import {
  COMPANY_PROFILES,
  getFormTemplate,
  ReportRecord,
  SYSTEM_OPTIONS,
} from '../types/report';

interface PrintableDocumentProps {
  report: ReportRecord;
}

function formatDisplayDate(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return iso;
}

const CheckboxGlyph: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '11px',
      height: '11px',
      border: '1px solid #1e293b',
      backgroundColor: checked ? '#1f4e79' : '#ffffff',
      color: '#ffffff',
      fontSize: '9px',
      lineHeight: 1,
      fontWeight: 700,
      marginRight: '4px',
      verticalAlign: 'middle',
    }}
  >
    {checked ? '✓' : ''}
  </span>
);

const SignatureRender: React.FC<{ pathData: string }> = ({ pathData }) => {
  if (!pathData) {
    return <div style={{ height: '42px' }} />;
  }
  return (
    <svg
      viewBox="0 0 400 120"
      style={{ width: '165px', height: '44px', display: 'block' }}
    >
      <path
        d={pathData}
        fill="none"
        stroke="#0f172a"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const PrintableDocument: React.FC<PrintableDocumentProps> = ({
  report,
}) => {
  const company = COMPANY_PROFILES[report.company];
  const template = getFormTemplate(report.formType);
  const isInstallation = report.formKind === 'installation';

  const cellBorder = '1px solid #334155';
  const darkHeaderBg = '#1f4e79';
  const subHeaderBg = '#d9e2f3';

  return (
    <div
      className="print-only-sheet bg-white mx-auto text-slate-900"
      style={{
        width: '210mm',
        minHeight: '280mm',
        padding: '10mm 11mm',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '10px',
        lineHeight: 1.35,
        color: '#0f172a',
        boxSizing: 'border-box',
      }}
    >
      {/* Company Header matching original PDF */}
      {report.company === 'advance_secure' ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '10px',
          }}
        >
          <div style={{ flex: '0 0 auto', paddingLeft: '8px' }}>
            <img
              src={company.logoPath}
              alt={company.name}
              style={{ height: '64px', width: 'auto', objectFit: 'contain' }}
            />
          </div>
          <div
            style={{
              flex: '1 1 auto',
              maxWidth: '300px',
              fontSize: '10.5px',
              lineHeight: 1.35,
              color: '#334155',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '12px', color: '#0f172a' }}>
              Advance Secure Sdn Bhd{' '}
              <span style={{ fontWeight: 400, fontSize: '10px' }}>
                ({company.registrationNo})
              </span>
            </div>
            {company.headerLines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
            <div>Email: {company.email}</div>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '8px',
          }}
        >
          <div style={{ flex: '0 0 auto', paddingTop: '6px' }}>
            <img
              src={company.logoPath}
              alt={company.name}
              style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
            />
          </div>
          <div
            style={{
              flex: '1 1 auto',
              fontSize: '8.2px',
              lineHeight: 1.28,
              color: '#1e293b',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '9px', color: '#0f172a' }}>
              {company.name} ({company.registrationNo})
            </div>
            {company.headerLines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
            <div>Email: {company.email}</div>
          </div>
        </div>
      )}

      {/* Document Title */}
      <div
        style={{
          textAlign: 'center',
          fontFamily: '"Times New Roman", Georgia, serif',
          fontWeight: 700,
          fontSize: '18px',
          letterSpacing: '0.4px',
          color: '#0f172a',
          marginBottom: '8px',
        }}
      >
        {template.documentTitle}
      </div>

      {/* SECTION 1: CUSTOMER / JOB INFORMATION */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginBottom: '10px',
          tableLayout: 'fixed',
        }}
      >
        <colgroup>
          <col style={{ width: '21%' }} />
          <col style={{ width: '29%' }} />
          <col style={{ width: '21%' }} />
          <col style={{ width: '29%' }} />
        </colgroup>
        <thead>
          <tr>
            <th
              colSpan={4}
              style={{
                backgroundColor: darkHeaderBg,
                color: '#ffffff',
                textAlign: 'left',
                padding: '4px 7px',
                fontSize: '10px',
                fontWeight: 700,
                border: cellBorder,
              }}
            >
              CUSTOMER / JOB INFORMATION
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              rowSpan={2}
              style={{
                border: cellBorder,
                padding: '5px 7px',
                fontWeight: 700,
                verticalAlign: 'middle',
              }}
            >
              CUSTOMER
            </td>
            <td
              rowSpan={2}
              style={{
                border: cellBorder,
                padding: '5px 7px',
                verticalAlign: 'middle',
                wordBreak: 'break-word',
              }}
            >
              {report.customer}
            </td>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontWeight: 700,
              }}
            >
              REPORT NO.
            </td>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontFamily: 'monospace',
                fontWeight: 600,
              }}
            >
              {report.reportNo}
            </td>
          </tr>
          <tr>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontWeight: 700,
              }}
            >
              PIC NAME
            </td>
            <td style={{ border: cellBorder, padding: '4px 7px' }}>
              {report.picName}
            </td>
          </tr>
          <tr>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontWeight: 700,
              }}
            >
              SITE / LOCATION
            </td>
            <td style={{ border: cellBorder, padding: '4px 7px' }}>
              {report.siteLocation}
            </td>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontWeight: 700,
              }}
            >
              TEL NO.
            </td>
            <td style={{ border: cellBorder, padding: '4px 7px' }}>
              {report.telNo}
            </td>
          </tr>
          <tr>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontWeight: 700,
              }}
            >
              JOB TYPE
            </td>
            <td style={{ border: cellBorder, padding: '4px 7px' }}>
              {report.jobType}
            </td>
            <td
              style={{
                border: cellBorder,
                padding: '4px 7px',
                fontWeight: 700,
              }}
            >
              DATE
            </td>
            <td style={{ border: cellBorder, padding: '4px 7px' }}>
              {formatDisplayDate(report.date)}
            </td>
          </tr>
          <tr>
            <td
              style={{
                border: cellBorder,
                padding: '5px 7px',
                fontWeight: 700,
              }}
            >
              SYSTEM
            </td>
            <td
              colSpan={3}
              style={{
                border: cellBorder,
                padding: '5px 7px',
                lineHeight: 1.55,
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 10px' }}>
                {SYSTEM_OPTIONS.map((opt) => {
                  const checked = (report.systems || []).includes(opt);
                  return (
                    <span
                      key={opt}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        fontWeight: 600,
                        fontSize: '9.5px',
                      }}
                    >
                      <CheckboxGlyph checked={checked} />
                      <span>
                        {opt}
                        {opt === 'OTHERS' &&
                        checked &&
                        report.otherSystemText.trim()
                          ? `: ${report.otherSystemText.trim()}`
                          : ''}
                      </span>
                    </span>
                  );
                })}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* INSTALLATION FORM SPECIFIC SECTIONS */}
      {isInstallation ? (
        <>
          {/* PARTICULAR WORK */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '12px',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              <col style={{ width: '38%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '22%' }} />
              <col style={{ width: '20%' }} />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={4}
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  PARTICULAR WORK
                </th>
              </tr>
              <tr>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    color: '#0f172a',
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  PARTICULAR WORK
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    color: '#0f172a',
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  START DATE
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    color: '#0f172a',
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  COMPLETION DATE
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    color: '#0f172a',
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  BY
                </th>
              </tr>
            </thead>
            <tbody>
              {(report.particularWork || []).map((row, idx) => (
                <tr key={idx}>
                  <td
                    style={{
                      border: cellBorder,
                      padding: '6px 8px',
                      textAlign: 'center',
                      fontWeight: 500,
                    }}
                  >
                    {row.work}
                  </td>
                  <td
                    style={{
                      border: cellBorder,
                      padding: '6px 8px',
                      textAlign: 'center',
                    }}
                  >
                    {formatDisplayDate(row.startDate)}
                  </td>
                  <td
                    style={{
                      border: cellBorder,
                      padding: '6px 8px',
                      textAlign: 'center',
                    }}
                  >
                    {formatDisplayDate(row.completionDate)}
                  </td>
                  <td
                    style={{
                      border: cellBorder,
                      padding: '6px 8px',
                      textAlign: 'center',
                    }}
                  >
                    {row.by}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* DELIVERY ORDER */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '12px',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              <col style={{ width: '25%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '25%' }} />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={4}
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  DELIVERY ORDER
                </th>
              </tr>
              <tr>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  DELIVERY ORDER NO
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  DATE
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  INVOICE NO
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  DATE
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    border: cellBorder,
                    padding: '8px 7px',
                    textAlign: 'center',
                    minHeight: '26px',
                  }}
                >
                  {report.deliveryOrderNo || '\u00A0'}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '8px 7px',
                    textAlign: 'center',
                  }}
                >
                  {formatDisplayDate(report.deliveryOrderDate) || '\u00A0'}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '8px 7px',
                    textAlign: 'center',
                  }}
                >
                  {report.invoiceNo || '\u00A0'}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '8px 7px',
                    textAlign: 'center',
                  }}
                >
                  {formatDisplayDate(report.invoiceDate) || '\u00A0'}
                </td>
              </tr>
            </tbody>
          </table>

          {/* REMARKS */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '12px',
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  REMARKS
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    border: cellBorder,
                    padding: '8px 9px',
                    height: '78px',
                    verticalAlign: 'top',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {report.remarks || '\u00A0'}
                </td>
              </tr>
            </tbody>
          </table>
        </>
      ) : (
        <>
          {/* SERVICE DETAILS */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '10px',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              <col style={{ width: '32%' }} />
              <col style={{ width: '68%' }} />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={2}
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  SERVICE DETAILS
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    border: cellBorder,
                    padding: '6px 7px',
                    fontWeight: 700,
                    verticalAlign: 'top',
                  }}
                >
                  CUSTOMER COMPLAINT / REPORTED ISSUE
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '6px 7px',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {report.customerComplaint || '\u00A0'}
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    border: cellBorder,
                    padding: '6px 7px',
                    fontWeight: 700,
                    verticalAlign: 'top',
                  }}
                >
                  INSPECTION / FINDINGS
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '6px 7px',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {report.inspectionFindings || '\u00A0'}
                </td>
              </tr>
            </tbody>
          </table>

          {/* PARTS / EQUIPMENT FAULTY / PROBLEM ONSITE */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '10px',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              <col style={{ width: '10%' }} />
              <col style={{ width: '38%' }} />
              <col style={{ width: '26%' }} />
              <col style={{ width: '26%' }} />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={4}
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  PARTS / EQUIPMENT FAULTY / PROBLEM ONSITE
                </th>
              </tr>
              <tr>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  NO.
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  EQUIPMENT / ITEM
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  MODEL / PART NO.
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  SERIAL NO.
                </th>
              </tr>
            </thead>
            <tbody>
              {(report.faultyParts || []).map((row, idx) => (
                <tr key={idx}>
                  <td
                    style={{
                      border: cellBorder,
                      padding: '4px 6px',
                      textAlign: 'center',
                    }}
                  >
                    {idx + 1}
                  </td>
                  <td style={{ border: cellBorder, padding: '4px 7px' }}>
                    {row.equipmentItem}
                  </td>
                  <td style={{ border: cellBorder, padding: '4px 7px' }}>
                    {row.modelPartNo}
                  </td>
                  <td style={{ border: cellBorder, padding: '4px 7px' }}>
                    {row.serialNo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* PARTS / EQUIPMENT REPLACED */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '10px',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              <col style={{ width: '10%' }} />
              <col style={{ width: '38%' }} />
              <col style={{ width: '26%' }} />
              <col style={{ width: '26%' }} />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={4}
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  PARTS / EQUIPMENT REPLACED
                </th>
              </tr>
              <tr>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  NO.
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  EQUIPMENT / ITEM
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  MODEL / PART NO.
                </th>
                <th
                  style={{
                    backgroundColor: subHeaderBg,
                    textAlign: 'center',
                    padding: '4px 6px',
                    fontSize: '9.5px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  SERIAL NO.
                </th>
              </tr>
            </thead>
            <tbody>
              {(report.replacedParts || []).map((row, idx) => (
                <tr key={idx}>
                  <td
                    style={{
                      border: cellBorder,
                      padding: '4px 6px',
                      textAlign: 'center',
                    }}
                  >
                    {idx + 1}
                  </td>
                  <td style={{ border: cellBorder, padding: '4px 7px' }}>
                    {row.equipmentItem}
                  </td>
                  <td style={{ border: cellBorder, padding: '4px 7px' }}>
                    {row.modelPartNo}
                  </td>
                  <td style={{ border: cellBorder, padding: '4px 7px' }}>
                    {row.serialNo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* SERVICE / DOCUMENTATION */}
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              marginBottom: '10px',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              <col style={{ width: '25%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '32%' }} />
            </colgroup>
            <thead>
              <tr>
                <th
                  colSpan={4}
                  style={{
                    backgroundColor: darkHeaderBg,
                    color: '#ffffff',
                    textAlign: 'left',
                    padding: '4px 7px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: cellBorder,
                  }}
                >
                  SERVICE / DOCUMENTATION
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  style={{
                    border: cellBorder,
                    padding: '5px 7px',
                    fontWeight: 700,
                  }}
                >
                  DELIVERY ORDER NO.
                </td>
                <td style={{ border: cellBorder, padding: '5px 7px' }}>
                  {report.deliveryOrderNo}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '5px 7px',
                    fontWeight: 700,
                  }}
                >
                  DATE
                </td>
                <td style={{ border: cellBorder, padding: '5px 7px' }}>
                  {formatDisplayDate(report.deliveryOrderDate)}
                </td>
              </tr>
              <tr>
                <td
                  style={{
                    border: cellBorder,
                    padding: '5px 7px',
                    fontWeight: 700,
                  }}
                >
                  SERVICE REPORT NO.
                </td>
                <td style={{ border: cellBorder, padding: '5px 7px' }}>
                  {report.serviceReportNo}
                </td>
                <td
                  style={{
                    border: cellBorder,
                    padding: '5px 7px',
                    fontWeight: 700,
                  }}
                >
                  DATE
                </td>
                <td style={{ border: cellBorder, padding: '5px 7px' }}>
                  {formatDisplayDate(report.serviceReportDate)}
                </td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* CUSTOMER ACCEPTANCE */}
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          tableLayout: 'fixed',
        }}
      >
        <colgroup>
          <col style={{ width: '50%' }} />
          <col style={{ width: '50%' }} />
        </colgroup>
        <thead>
          <tr>
            <th
              colSpan={2}
              style={{
                backgroundColor: darkHeaderBg,
                color: '#ffffff',
                textAlign: 'left',
                padding: '4px 7px',
                fontSize: '10px',
                fontWeight: 700,
                border: cellBorder,
              }}
            >
              CUSTOMER ACCEPTANCE
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              colSpan={2}
              style={{
                border: cellBorder,
                padding: '5px 7px',
                fontWeight: 600,
              }}
            >
              {isInstallation
                ? 'I/We acknowledge that the above installation works have been completed and the system/equipment has been tested and handed over.'
                : 'I/We acknowledge that the above service work has been completed and the system/equipment has been tested.'}
            </td>
          </tr>
          <tr>
            <th
              style={{
                backgroundColor: subHeaderBg,
                textAlign: 'center',
                padding: '4px 6px',
                fontSize: '9.5px',
                fontWeight: 700,
                border: cellBorder,
              }}
            >
              {isInstallation ? 'PREPARED BY' : 'SERVICE BY / PREPARED BY'}
            </th>
            <th
              style={{
                backgroundColor: subHeaderBg,
                textAlign: 'center',
                padding: '4px 6px',
                fontSize: '9.5px',
                fontWeight: 700,
                border: cellBorder,
              }}
            >
              RECEIVED / ACCEPTED BY
            </th>
          </tr>
          <tr>
            <td style={{ border: cellBorder, padding: '6px 8px', verticalAlign: 'top' }}>
              <div style={{ marginBottom: '2px' }}>Signature:</div>
              <SignatureRender pathData={report.preparedBySignature} />
            </td>
            <td style={{ border: cellBorder, padding: '6px 8px', verticalAlign: 'top' }}>
              <div style={{ marginBottom: '2px' }}>Signature:</div>
              <SignatureRender pathData={report.acceptedBySignature} />
            </td>
          </tr>
          <tr>
            <td style={{ border: cellBorder, padding: '4px 8px' }}>
              <span>Name: </span>
              <span style={{ fontWeight: 600 }}>{report.preparedByName}</span>
            </td>
            <td style={{ border: cellBorder, padding: '4px 8px' }}>
              <span>Name: </span>
              <span style={{ fontWeight: 600 }}>{report.acceptedByName}</span>
            </td>
          </tr>
          <tr>
            <td style={{ border: cellBorder, padding: '4px 8px' }}>
              <span>Date: </span>
              <span>{formatDisplayDate(report.preparedByDate)}</span>
            </td>
            <td style={{ border: cellBorder, padding: '4px 8px' }}>
              <span>Date: </span>
              <span>{formatDisplayDate(report.acceptedByDate)}</span>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footer note */}
      <div
        style={{
          marginTop: '6px',
          textAlign: 'center',
          fontStyle: 'italic',
          fontSize: '9.5px',
          color: '#334155',
        }}
      >
        {isInstallation
          ? 'This form serves as the installation completion and customer handover record.'
          : 'This form serves as the service completion and customer acknowledgement record.'}
      </div>
    </div>
  );
};
