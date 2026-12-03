import {
  Attempt,
  ObserveSession,
  Student,
  UserAccount,
  UserRole,
} from '../types/scoring';

export type SyncBackendMode = 'local' | 'supabase';

export interface CreateAccountInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface DataStore {
  readonly mode: SyncBackendMode;
  getCurrentUser(): UserAccount | null;
  signIn(
    email: string,
    password: string
  ): { ok: true; user: UserAccount } | { ok: false; error: string };
  signOut(): void;
  listAccounts(): UserAccount[];
  createAccount(
    input: CreateAccountInput
  ): { ok: true; account: UserAccount } | { ok: false; error: string };
  toggleAccountStatus(accountId: string): UserAccount[];
  listStudents(teacherId?: string): Student[];
  createStudent(teacherId: string, name: string): Student;
  renameStudent(
    studentId: string,
    teacherId: string,
    newName: string
  ): Student | null;
  deleteStudent(studentId: string, teacherId: string): void;
  listSessions(teacherId?: string): ObserveSession[];
  saveSession(session: ObserveSession): ObserveSession;
  deleteSession(sessionId: string, teacherId: string): void;
  getAudioMuted(): boolean;
  setAudioMuted(muted: boolean): void;
}

const KEYS = {
  accounts: 'chunks_scoring_v2_accounts',
  currentUserId: 'chunks_scoring_v2_current_user',
  students: 'chunks_scoring_v2_students',
  sessions: 'chunks_scoring_v2_sessions',
  audioMuted: 'chunks_scoring_v2_audio_muted',
} as const;

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

const SEEDED_ACCOUNTS: UserAccount[] = [
  {
    id: 'acc_admin',
    name: 'Jordan Reyes',
    email: 'admin@chunks.app',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: 'acc_teacher',
    name: 'Elena Park',
    email: 'teacher@chunks.app',
    password: 'teacher123',
    role: 'teacher',
    status: 'active',
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
  },
];

const SEEDED_STUDENTS: Student[] = [
  {
    id: 'stu_alex',
    teacherId: 'acc_teacher',
    name: 'Alex',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 'stu_maya',
    teacherId: 'acc_teacher',
    name: 'Maya',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 'stu_sam',
    teacherId: 'acc_admin',
    name: 'Sam',
    createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
  },
  {
    id: 'stu_chloe',
    teacherId: 'acc_admin',
    name: 'Chloe',
    createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
  },
];

function buildSeededAttempt(
  sessionId: string,
  studentId: string,
  questionNumber: number,
  effectiveColor: Attempt['effectiveColor'],
  enteredProbeFlow: boolean,
  probeEventCount: number,
  baseTimeMs: number,
  offsetSec: number
): Attempt {
  return {
    id: `${sessionId}_${studentId}_q${questionNumber}`,
    sessionId,
    studentId,
    questionNumber,
    status: 'finalized',
    enteredProbeFlow,
    probeEventCount,
    effectiveColor,
    timestamp: new Date(baseTimeMs + offsetSec * 1000).toISOString(),
  };
}

function buildSeededSessions(): ObserveSession[] {
  const now = Date.now();
  const day1Start = now - 5 * 86400000;
  const day2Start = now - 3 * 86400000;
  const day3Start = now - 1 * 86400000;

  const s1Id = 'ses_teacher_day1';
  const s1Attempts: Attempt[] = [
    buildSeededAttempt(s1Id, 'stu_alex', 1, 'orange', false, 0, day1Start, 18),
    buildSeededAttempt(s1Id, 'stu_alex', 2, 'yellow', true, 1, day1Start, 52),
    buildSeededAttempt(s1Id, 'stu_alex', 3, 'indigo', true, 2, day1Start, 95),
    buildSeededAttempt(s1Id, 'stu_alex', 4, 'red', false, 0, day1Start, 130),
    buildSeededAttempt(s1Id, 'stu_alex', 5, 'indigo', true, 3, day1Start, 180),
    buildSeededAttempt(s1Id, 'stu_alex', 6, 'purple', false, 0, day1Start, 215),
    buildSeededAttempt(s1Id, 'stu_alex', 7, 'yellow', true, 0, day1Start, 254),
    buildSeededAttempt(s1Id, 'stu_alex', 8, 'indigo', true, 1, day1Start, 300),
    buildSeededAttempt(s1Id, 'stu_maya', 1, 'purple', false, 0, day1Start, 24),
    buildSeededAttempt(s1Id, 'stu_maya', 2, 'indigo', true, 1, day1Start, 65),
    buildSeededAttempt(s1Id, 'stu_maya', 3, 'orange', false, 0, day1Start, 108),
    buildSeededAttempt(s1Id, 'stu_maya', 4, 'indigo', true, 2, day1Start, 160),
    buildSeededAttempt(s1Id, 'stu_maya', 5, 'purple', false, 0, day1Start, 198),
    buildSeededAttempt(s1Id, 'stu_maya', 6, 'yellow', true, 1, day1Start, 242),
    buildSeededAttempt(s1Id, 'stu_maya', 7, 'purple', false, 0, day1Start, 285),
    buildSeededAttempt(s1Id, 'stu_maya', 8, 'indigo', true, 2, day1Start, 330),
  ];

  const s2Id = 'ses_teacher_day2';
  const s2Attempts: Attempt[] = [
    buildSeededAttempt(s2Id, 'stu_alex', 1, 'indigo', true, 1, day2Start, 20),
    buildSeededAttempt(s2Id, 'stu_alex', 2, 'purple', false, 0, day2Start, 54),
    buildSeededAttempt(s2Id, 'stu_alex', 3, 'orange', false, 0, day2Start, 88),
    buildSeededAttempt(s2Id, 'stu_alex', 4, 'indigo', true, 3, day2Start, 145),
    buildSeededAttempt(s2Id, 'stu_alex', 5, 'purple', false, 0, day2Start, 182),
    buildSeededAttempt(s2Id, 'stu_alex', 6, 'yellow', true, 1, day2Start, 224),
    buildSeededAttempt(s2Id, 'stu_alex', 7, 'indigo', true, 2, day2Start, 278),
    buildSeededAttempt(s2Id, 'stu_alex', 8, 'purple', false, 0, day2Start, 315),
    buildSeededAttempt(s2Id, 'stu_maya', 1, 'purple', false, 0, day2Start, 16),
    buildSeededAttempt(s2Id, 'stu_maya', 2, 'purple', false, 0, day2Start, 48),
    buildSeededAttempt(s2Id, 'stu_maya', 3, 'indigo', true, 2, day2Start, 95),
    buildSeededAttempt(s2Id, 'stu_maya', 4, 'purple', false, 0, day2Start, 130),
    buildSeededAttempt(s2Id, 'stu_maya', 5, 'indigo', true, 1, day2Start, 175),
    buildSeededAttempt(s2Id, 'stu_maya', 6, 'orange', false, 0, day2Start, 210),
    buildSeededAttempt(s2Id, 'stu_maya', 7, 'purple', false, 0, day2Start, 250),
    buildSeededAttempt(s2Id, 'stu_maya', 8, 'purple', false, 0, day2Start, 290),
  ];

  const s3Id = 'ses_teacher_day3';
  const s3Attempts: Attempt[] = [
    buildSeededAttempt(s3Id, 'stu_alex', 1, 'purple', false, 0, day3Start, 22),
    buildSeededAttempt(s3Id, 'stu_alex', 2, 'indigo', true, 2, day3Start, 68),
    buildSeededAttempt(s3Id, 'stu_alex', 3, 'purple', false, 0, day3Start, 102),
    buildSeededAttempt(s3Id, 'stu_alex', 4, 'indigo', true, 1, day3Start, 146),
    buildSeededAttempt(s3Id, 'stu_alex', 5, 'purple', false, 0, day3Start, 184),
    buildSeededAttempt(s3Id, 'stu_alex', 6, 'orange', false, 0, day3Start, 220),
    buildSeededAttempt(s3Id, 'stu_alex', 7, 'indigo', true, 2, day3Start, 268),
    buildSeededAttempt(s3Id, 'stu_alex', 8, 'purple', false, 0, day3Start, 304),
    buildSeededAttempt(s3Id, 'stu_alex', 9, 'purple', false, 0, day3Start, 340),
    buildSeededAttempt(s3Id, 'stu_maya', 1, 'purple', false, 0, day3Start, 18),
    buildSeededAttempt(s3Id, 'stu_maya', 2, 'purple', false, 0, day3Start, 50),
    buildSeededAttempt(s3Id, 'stu_maya', 3, 'indigo', true, 1, day3Start, 92),
    buildSeededAttempt(s3Id, 'stu_maya', 4, 'purple', false, 0, day3Start, 126),
    buildSeededAttempt(s3Id, 'stu_maya', 5, 'purple', false, 0, day3Start, 162),
    buildSeededAttempt(s3Id, 'stu_maya', 6, 'indigo', true, 2, day3Start, 210),
    buildSeededAttempt(s3Id, 'stu_maya', 7, 'purple', false, 0, day3Start, 248),
    buildSeededAttempt(s3Id, 'stu_maya', 8, 'purple', false, 0, day3Start, 286),
    buildSeededAttempt(s3Id, 'stu_maya', 9, 'indigo', true, 1, day3Start, 326),
  ];

  const sAdmin1Id = 'ses_admin_day1';
  const sAdmin1Attempts: Attempt[] = [
    buildSeededAttempt(sAdmin1Id, 'stu_sam', 1, 'indigo', true, 2, day2Start, 20),
    buildSeededAttempt(sAdmin1Id, 'stu_sam', 2, 'purple', false, 0, day2Start, 55),
    buildSeededAttempt(sAdmin1Id, 'stu_sam', 3, 'yellow', true, 1, day2Start, 95),
    buildSeededAttempt(sAdmin1Id, 'stu_sam', 4, 'purple', false, 0, day2Start, 130),
    buildSeededAttempt(sAdmin1Id, 'stu_chloe', 1, 'purple', false, 0, day2Start, 25),
    buildSeededAttempt(sAdmin1Id, 'stu_chloe', 2, 'indigo', true, 1, day2Start, 70),
    buildSeededAttempt(sAdmin1Id, 'stu_chloe', 3, 'purple', false, 0, day2Start, 110),
    buildSeededAttempt(sAdmin1Id, 'stu_chloe', 4, 'indigo', true, 2, day2Start, 155),
  ];

  return [
    {
      id: s1Id,
      teacherId: 'acc_teacher',
      title: 'Day 1 — Baseline Recall',
      studentIds: ['stu_alex', 'stu_maya'],
      startedAt: new Date(day1Start).toISOString(),
      finishedAt: new Date(day1Start + 360000).toISOString(),
      attempts: s1Attempts,
    },
    {
      id: s2Id,
      teacherId: 'acc_teacher',
      title: 'Day 2 — Guided Chunks',
      studentIds: ['stu_alex', 'stu_maya'],
      startedAt: new Date(day2Start).toISOString(),
      finishedAt: new Date(day2Start + 340000).toISOString(),
      attempts: s2Attempts,
    },
    {
      id: s3Id,
      teacherId: 'acc_teacher',
      title: 'Day 3 — Independent Synthesis',
      studentIds: ['stu_alex', 'stu_maya'],
      startedAt: new Date(day3Start).toISOString(),
      finishedAt: new Date(day3Start + 380000).toISOString(),
      attempts: s3Attempts,
    },
    {
      id: sAdmin1Id,
      teacherId: 'acc_admin',
      title: 'Day 1 — Cohort Calibration',
      studentIds: ['stu_sam', 'stu_chloe'],
      startedAt: new Date(day2Start).toISOString(),
      finishedAt: new Date(day2Start + 200000).toISOString(),
      attempts: sAdmin1Attempts,
    },
  ];
}

function readJson<T>(key: string, seed: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      const initial = seed();
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    return seed();
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

class LocalDataStore implements DataStore {
  readonly mode: SyncBackendMode = 'local';

  listAccounts(): UserAccount[] {
    return readJson<UserAccount[]>(KEYS.accounts, () => SEEDED_ACCOUNTS);
  }

  getCurrentUser(): UserAccount | null {
    try {
      const id = localStorage.getItem(KEYS.currentUserId);
      if (!id) return null;
      const account = this.listAccounts().find((a) => a.id === id) ?? null;
      if (!account || account.status !== 'active') {
        localStorage.removeItem(KEYS.currentUserId);
        return null;
      }
      return account;
    } catch {
      return null;
    }
  }

  signIn(
    email: string,
    password: string
  ): { ok: true; user: UserAccount } | { ok: false; error: string } {
    const normalized = email.trim().toLowerCase();
    const account = this.listAccounts().find(
      (a) => a.email.toLowerCase() === normalized
    );

    if (!account || account.password !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }

    if (account.status !== 'active') {
      return {
        ok: false,
        error: 'This account is inactive. Contact an administrator to reactivate access.',
      };
    }

    try {
      localStorage.setItem(KEYS.currentUserId, account.id);
    } catch {
      // Ignore storage errors
    }
    return { ok: true, user: account };
  }

  signOut(): void {
    try {
      localStorage.removeItem(KEYS.currentUserId);
    } catch {
      // Ignore storage errors
    }
  }

  createAccount(
    input: CreateAccountInput
  ): { ok: true; account: UserAccount } | { ok: false; error: string } {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const password = input.password;

    if (!name || !email || !password) {
      return { ok: false, error: 'Full name, email, and password are required.' };
    }
    if (!email.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }

    const accounts = this.listAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const created: UserAccount = {
      id: createId('acc'),
      name,
      email,
      password,
      role: input.role,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    writeJson(KEYS.accounts, [...accounts, created]);
    return { ok: true, account: created };
  }

  toggleAccountStatus(accountId: string): UserAccount[] {
    const accounts = this.listAccounts();
    const updated = accounts.map((acc) =>
      acc.id === accountId
        ? {
            ...acc,
            status:
              acc.status === 'active'
                ? ('inactive' as const)
                : ('active' as const),
          }
        : acc
    );
    writeJson(KEYS.accounts, updated);
    return updated;
  }

  listStudents(teacherId?: string): Student[] {
    const all = readJson<Student[]>(KEYS.students, () => SEEDED_STUDENTS);
    if (!teacherId) return all;
    return all.filter((s) => s.teacherId === teacherId);
  }

  createStudent(teacherId: string, name: string): Student {
    const all = this.listStudents();
    const created: Student = {
      id: createId('stu'),
      teacherId,
      name: name.trim(),
      createdAt: new Date().toISOString(),
    };
    writeJson(KEYS.students, [...all, created]);
    return created;
  }

  renameStudent(
    studentId: string,
    teacherId: string,
    newName: string
  ): Student | null {
    const trimmed = newName.trim();
    if (!trimmed) return null;
    const all = this.listStudents();
    let updatedStudent: Student | null = null;
    const next = all.map((s) => {
      if (s.id === studentId && s.teacherId === teacherId) {
        updatedStudent = { ...s, name: trimmed };
        return updatedStudent;
      }
      return s;
    });
    writeJson(KEYS.students, next);
    return updatedStudent;
  }

  deleteStudent(studentId: string, teacherId: string): void {
    const all = this.listStudents();
    const next = all.filter(
      (s) => !(s.id === studentId && s.teacherId === teacherId)
    );
    writeJson(KEYS.students, next);
  }

  listSessions(teacherId?: string): ObserveSession[] {
    const all = readJson<ObserveSession[]>(KEYS.sessions, buildSeededSessions);
    if (!teacherId) return all;
    return all.filter((s) => s.teacherId === teacherId);
  }

  saveSession(session: ObserveSession): ObserveSession {
    const all = this.listSessions();
    const next = [session, ...all.filter((s) => s.id !== session.id)];
    writeJson(KEYS.sessions, next);
    return session;
  }

  deleteSession(sessionId: string, teacherId: string): void {
    const all = this.listSessions();
    const next = all.filter(
      (s) => !(s.id === sessionId && s.teacherId === teacherId)
    );
    writeJson(KEYS.sessions, next);
  }

  getAudioMuted(): boolean {
    try {
      return localStorage.getItem(KEYS.audioMuted) === 'true';
    } catch {
      return false;
    }
  }

  setAudioMuted(muted: boolean): void {
    try {
      localStorage.setItem(KEYS.audioMuted, String(muted));
    } catch {
      // Ignore storage errors
    }
  }
}

export const dataStore: DataStore = new LocalDataStore();
