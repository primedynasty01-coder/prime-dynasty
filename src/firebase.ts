import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { ReportRecord } from './types/report';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'primedynasty01@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutGoogle(): Promise<void> {
  await signOut(auth);
}

function clampStr(val: string | undefined | null, maxLen: number): string {
  if (!val) return '';
  return String(val).slice(0, maxLen);
}

function sanitizeId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return cleaned || `rpt_${Date.now()}`;
}

function buildFirestorePayload(
  report: ReportRecord,
  uid: string,
  email: string,
  isCreate: boolean,
  existingCreatedAt?: unknown
) {
  const id = sanitizeId(report.id);
  const systems = (report.systems || []).slice(0, 10).map((s) => clampStr(s, 40));
  const particularWork = (report.particularWork || []).slice(0, 25).map((row) => ({
    work: clampStr(row.work, 200),
    startDate: clampStr(row.startDate, 40),
    completionDate: clampStr(row.completionDate, 40),
    by: clampStr(row.by, 120),
  }));
  const faultyParts = (report.faultyParts || []).slice(0, 30).map((row, idx) => ({
    no: idx + 1,
    equipmentItem: clampStr(row.equipmentItem, 250),
    modelPartNo: clampStr(row.modelPartNo, 150),
    serialNo: clampStr(row.serialNo, 150),
  }));
  const replacedParts = (report.replacedParts || []).slice(0, 30).map((row, idx) => ({
    no: idx + 1,
    equipmentItem: clampStr(row.equipmentItem, 250),
    modelPartNo: clampStr(row.modelPartNo, 150),
    serialNo: clampStr(row.serialNo, 150),
  }));

  return {
    id,
    ownerId: sanitizeId(report.ownerId || uid),
    ownerEmail: clampStr(report.ownerEmail || email, 200),
    company: report.company,
    formKind: report.formKind,
    formType: report.formType,
    status: report.status,
    reportNo: clampStr(report.reportNo, 100),
    customer: clampStr(report.customer, 300),
    picName: clampStr(report.picName, 200),
    siteLocation: clampStr(report.siteLocation, 400),
    telNo: clampStr(report.telNo, 80),
    jobType: clampStr(report.jobType, 100),
    date: clampStr(report.date, 40),
    systems,
    otherSystemText: clampStr(report.otherSystemText, 200),
    particularWork,
    deliveryOrderNo: clampStr(report.deliveryOrderNo, 100),
    deliveryOrderDate: clampStr(report.deliveryOrderDate, 40),
    invoiceNo: clampStr(report.invoiceNo, 100),
    invoiceDate: clampStr(report.invoiceDate, 40),
    serviceReportNo: clampStr(report.serviceReportNo, 100),
    serviceReportDate: clampStr(report.serviceReportDate, 40),
    remarks: clampStr(report.remarks, 4000),
    customerComplaint: clampStr(report.customerComplaint, 4000),
    inspectionFindings: clampStr(report.inspectionFindings, 4000),
    faultyParts,
    replacedParts,
    preparedBySignature: clampStr(report.preparedBySignature, 50000),
    preparedByName: clampStr(report.preparedByName, 200),
    preparedByDate: clampStr(report.preparedByDate, 40),
    acceptedBySignature: clampStr(report.acceptedBySignature, 50000),
    acceptedByName: clampStr(report.acceptedByName, 200),
    acceptedByDate: clampStr(report.acceptedByDate, 40),
    createdAt: isCreate ? serverTimestamp() : existingCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function saveReportToFirestore(
  report: ReportRecord,
  user: User
): Promise<ReportRecord> {
  const id = sanitizeId(report.id);
  const path = `reports/${id}`;
  const docRef = doc(db, 'reports', id);

  let existingData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      existingData = snap.data() as Record<string, unknown>;
    }
  } catch {
    existingData = null;
  }

  const isCreate = !existingData;
  const payload = buildFirestorePayload(
    report,
    user.uid,
    user.email || '',
    isCreate,
    existingData?.createdAt
  );

  try {
    await setDoc(docRef, payload);
    return {
      ...report,
      id,
      ownerId: payload.ownerId,
      ownerEmail: payload.ownerEmail,
      updatedAtIso: new Date().toISOString(),
      syncState: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isCreate ? OperationType.CREATE : OperationType.UPDATE,
      path
    );
  }
}

export async function fetchReportsFromFirestore(
  user: User
): Promise<ReportRecord[]> {
  const path = 'reports';
  const isAdmin =
    user.email === ADMIN_EMAIL && user.emailVerified === true;

  try {
    const q = isAdmin
      ? query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100))
      : query(
          collection(db, path),
          where('ownerId', '==', user.uid),
          limit(100)
        );

    const snapshot = await getDocs(q);
    const items: ReportRecord[] = snapshot.docs.map((docSnap) => {
      const d = docSnap.data() as ReportRecord & { updatedAt?: Timestamp };
      let updatedAtIso = d.updatedAtIso || '';
      if (d.updatedAt && typeof (d.updatedAt as Timestamp).toDate === 'function') {
        updatedAtIso = (d.updatedAt as Timestamp).toDate().toISOString();
      }
      return {
        ...d,
        id: docSnap.id,
        updatedAtIso,
        syncState: 'cloud',
      };
    });

    items.sort((a, b) => (b.updatedAtIso || b.date || '').localeCompare(a.updatedAtIso || a.date || ''));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteReportFromFirestore(reportId: string): Promise<void> {
  const id = sanitizeId(reportId);
  const path = `reports/${id}`;
  try {
    await deleteDoc(doc(db, 'reports', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
