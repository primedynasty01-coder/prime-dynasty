export type CompanyId = 'advance_secure' | 'as_one_stop';
export type FormKind = 'installation' | 'service';
export type FormType =
  | 'advance_secure_installation'
  | 'as_one_stop_installation'
  | 'as_one_stop_service'
  | 'advance_secure_service';

export type ReportStatus = 'draft' | 'submitted';

export const SYSTEM_OPTIONS = [
  'ALARM',
  'AUTOGATE',
  'CCTV',
  'T.M.S',
  'BARRIER GATE',
  'DOOR ACCESS',
  'INTERCOM',
  'OTHERS',
] as const;

export type SystemOption = (typeof SYSTEM_OPTIONS)[number];

export interface ParticularWorkRow {
  work: string;
  startDate: string;
  completionDate: string;
  by: string;
}

export interface EquipmentPartRow {
  no: number;
  equipmentItem: string;
  modelPartNo: string;
  serialNo: string;
}

export interface CompanyProfile {
  id: CompanyId;
  name: string;
  registrationNo: string;
  logoPath: string;
  headerLines: string[];
  email: string;
}

export interface FormTemplateMeta {
  formType: FormType;
  company: CompanyId;
  formKind: FormKind;
  number: number;
  shortTitle: string;
  dashboardTitle: string;
  documentTitle: string;
  subtitle: string;
  defaultJobType: string;
  reportPrefix: string;
}

export interface ReportRecord {
  id: string;
  ownerId: string;
  ownerEmail: string;
  company: CompanyId;
  formKind: FormKind;
  formType: FormType;
  status: ReportStatus;
  reportNo: string;
  customer: string;
  picName: string;
  siteLocation: string;
  telNo: string;
  jobType: string;
  date: string;
  systems: string[];
  otherSystemText: string;
  particularWork: ParticularWorkRow[];
  deliveryOrderNo: string;
  deliveryOrderDate: string;
  invoiceNo: string;
  invoiceDate: string;
  serviceReportNo: string;
  serviceReportDate: string;
  remarks: string;
  customerComplaint: string;
  inspectionFindings: string;
  faultyParts: EquipmentPartRow[];
  replacedParts: EquipmentPartRow[];
  preparedBySignature: string;
  preparedByName: string;
  preparedByDate: string;
  acceptedBySignature: string;
  acceptedByName: string;
  acceptedByDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedAtIso?: string;
  syncState?: 'cloud' | 'local';
}

export const COMPANY_PROFILES: Record<CompanyId, CompanyProfile> = {
  advance_secure: {
    id: 'advance_secure',
    name: 'Advance Secure Sdn Bhd',
    registrationNo: '989413-V',
    logoPath: '/assets/logos/advance-secure-logo.png',
    headerLines: [
      'B-160, 1st Floor, Jalan Air Putih,',
      '25300 Kuantan, Pahang Darul Makmur.',
      'H/P: 017-228 9828',
    ],
    email: 'info@myadvancesecure.com',
  },
  as_one_stop: {
    id: 'as_one_stop',
    name: 'AS ONE STOP SUPPLY SDN BHD',
    registrationNo: '1401004-V',
    logoPath: '/assets/logos/as-one-stop-logo.png',
    headerLines: [
      'KTN Branch: B160, Ground Floor, Jalan Air Putih, 25300, Kuantan, PAHANG | TEL: 017-891 4828',
      'KT Branch: Lot 2991 (E), Padang Hiliran, Mukim Cabang Tiga, 21000, KUALA TERENGGANU | TEL: 019-422 6771',
      'KB Branch: 4712K Ground Floor, Jalan Sultan Yahya Petra, 15200 Kota Bharu, KELANTAN | TEL: 012-850 9828',
      'TML Branch: 46, Tingkat Bawah, Jalan Chengal 2, Taman Chengal, 28000, Temerloh, PAHANG | TEL: 012-539 6771',
      'TPG Branch: 43A, Jalan Kuala Kangsar Taiping, 34700, Simpang, PERAK | TEL: 012-542 9828',
      'KMN Branch: K-10713, Jalan Kubang Kurus, Taman Chukai Utama, 24000 Kemaman, Terengganu | TEL: 012-791 4828',
    ],
    email: 'asonestopsupply@gmail.com',
  },
};

export const FORM_TEMPLATES: FormTemplateMeta[] = [
  {
    formType: 'advance_secure_installation',
    company: 'advance_secure',
    formKind: 'installation',
    number: 1,
    shortTitle: 'Advance Secure · Installation',
    dashboardTitle: 'Advance Secure – Installation Form',
    documentTitle: 'INSTALLATION FORM',
    subtitle: 'New system installation, cabling, programming, testing & customer handover.',
    defaultJobType: 'NEW INSTALLATION',
    reportPrefix: 'AS-INS',
  },
  {
    formType: 'as_one_stop_installation',
    company: 'as_one_stop',
    formKind: 'installation',
    number: 2,
    shortTitle: 'AS One Stop · Installation',
    dashboardTitle: 'AS One Stop Supply – Installation Form',
    documentTitle: 'INSTALLATION FORM',
    subtitle: 'New system installation, particular work schedule, DO & customer handover.',
    defaultJobType: 'NEW INSTALLATION',
    reportPrefix: 'ASOS-INS',
  },
  {
    formType: 'as_one_stop_service',
    company: 'as_one_stop',
    formKind: 'service',
    number: 3,
    shortTitle: 'AS One Stop · Service Job',
    dashboardTitle: 'AS One Stop Supply – Service Job Report',
    documentTitle: 'SERVICE JOB REPORT',
    subtitle: 'Site complaint, inspection findings, faulty & replaced parts, and sign-off.',
    defaultJobType: 'SERVICE',
    reportPrefix: 'ASOS-SVC',
  },
  {
    formType: 'advance_secure_service',
    company: 'advance_secure',
    formKind: 'service',
    number: 4,
    shortTitle: 'Advance Secure · Services Job',
    dashboardTitle: 'Advance Secure – Services Job Report',
    documentTitle: 'SERVICE JOB REPORT',
    subtitle: 'Site troubleshooting, inspection findings, parts replaced & customer sign-off.',
    defaultJobType: 'SERVICE',
    reportPrefix: 'AS-SVC',
  },
];

export function getFormTemplate(formType: FormType): FormTemplateMeta {
  return (
    FORM_TEMPLATES.find((t) => t.formType === formType) || FORM_TEMPLATES[0]
  );
}

export const DEFAULT_PARTICULAR_WORKS: string[] = [
  'SITE PREPARATION',
  'CABLING WORK',
  'INSTALLATION',
  'PROGRAMMING / SETTING',
  'TESTING & COMMISSIONING',
];

export function generateReportId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `rpt_${Date.now()}_${rand}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function suggestReportNo(formType: FormType): string {
  const meta = getFormTemplate(formType);
  const now = new Date();
  const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const seq = String(Math.floor(100 + Math.random() * 900));
  return `${meta.reportPrefix}-${ym}-${seq}`;
}

export function createEmptyReport(formType: FormType): ReportRecord {
  const meta = getFormTemplate(formType);
  const today = getTodayIso();

  return {
    id: generateReportId(),
    ownerId: '',
    ownerEmail: '',
    company: meta.company,
    formKind: meta.formKind,
    formType: meta.formType,
    status: 'draft',
    reportNo: suggestReportNo(formType),
    customer: '',
    picName: '',
    siteLocation: '',
    telNo: '',
    jobType: meta.defaultJobType,
    date: today,
    systems: [],
    otherSystemText: '',
    particularWork: DEFAULT_PARTICULAR_WORKS.map((work) => ({
      work,
      startDate: '',
      completionDate: '',
      by: '',
    })),
    deliveryOrderNo: '',
    deliveryOrderDate: '',
    invoiceNo: '',
    invoiceDate: '',
    serviceReportNo: '',
    serviceReportDate: '',
    remarks: '',
    customerComplaint: '',
    inspectionFindings: '',
    faultyParts: [1, 2, 3, 4].map((no) => ({
      no,
      equipmentItem: '',
      modelPartNo: '',
      serialNo: '',
    })),
    replacedParts: [1, 2, 3, 4].map((no) => ({
      no,
      equipmentItem: '',
      modelPartNo: '',
      serialNo: '',
    })),
    preparedBySignature: '',
    preparedByName: '',
    preparedByDate: today,
    acceptedBySignature: '',
    acceptedByName: '',
    acceptedByDate: today,
    updatedAtIso: new Date().toISOString(),
    syncState: 'local',
  };
}
