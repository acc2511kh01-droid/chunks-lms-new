/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo, useState } from 'react';
import {
  AdminNavView,
  ObserveSession,
  Student,
  TeacherNavView,
  TimeScope,
  UserAccount,
  WorkspaceRole,
} from './types/scoring';
import {
  CreateAccountInput,
  createId,
  dataStore,
} from './lib/data-store';
import { LoginScreen } from './components/LoginScreen';
import { Topbar } from './components/Topbar';
import { Sidebar } from './components/Sidebar';
import {
  MobileBottomWorkspaceBar,
  MobileSubNavBar,
} from './components/MobileNavBars';
import { AdminAccountsView } from './components/AdminAccountsView';
import { MyStudentsView } from './components/MyStudentsView';
import { SessionLauncher } from './components/SessionLauncher';
import {
  ActiveLiveSession,
  LiveObserveBoard,
} from './components/LiveObserveBoard';
import { AnalysisView } from './components/AnalysisView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    dataStore.getCurrentUser()
  );
  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    dataStore.listAccounts()
  );
  const [allStudents, setAllStudents] = useState<Student[]>(() =>
    dataStore.listStudents()
  );
  const [allSessions, setAllSessions] = useState<ObserveSession[]>(() =>
    dataStore.listSessions()
  );
  const [audioMuted, setAudioMuted] = useState<boolean>(() =>
    dataStore.getAudioMuted()
  );

  // Navigation state
  const [workspace, setWorkspace] = useState<WorkspaceRole>(() => {
    const user = dataStore.getCurrentUser();
    return user?.role === 'admin' ? 'admin' : 'teacher';
  });
  const [adminView, setAdminView] = useState<AdminNavView>('accounts');
  const [teacherView, setTeacherView] = useState<TeacherNavView>('students');

  // Active full-screen Dark Live Observe session
  const [activeSession, setActiveSession] = useState<ActiveLiveSession | null>(
    null
  );

  // Analysis filter state
  const [analysisStudentId, setAnalysisStudentId] = useState<string | 'all'>(
    'all'
  );
  const [analysisTimeScope, setAnalysisTimeScope] = useState<TimeScope>('all');
  const [analysisSessionId, setAnalysisSessionId] = useState<string>('');

  // Teacher-scoped data strictly filtered by currentUser.id
  const teacherStudents = useMemo(() => {
    if (!currentUser) return [];
    return allStudents.filter((s) => s.teacherId === currentUser.id);
  }, [allStudents, currentUser]);

  const teacherSessions = useMemo(() => {
    if (!currentUser) return [];
    return allSessions.filter((s) => s.teacherId === currentUser.id);
  }, [allSessions, currentUser]);

  const handleSignIn = useCallback(
    (email: string, password: string) => {
      const result = dataStore.signIn(email, password);
      if (!result.ok) {
        return result;
      }
      setCurrentUser(result.user);
      setAccounts(dataStore.listAccounts());
      setAllStudents(dataStore.listStudents());
      setAllSessions(dataStore.listSessions());
      setWorkspace(result.user.role === 'admin' ? 'admin' : 'teacher');
      setAdminView('accounts');
      setTeacherView('students');
      setAnalysisStudentId('all');
      setAnalysisTimeScope('all');
      setAnalysisSessionId('');
      setActiveSession(null);
      return { ok: true as const };
    },
    []
  );

  const handleSignOut = useCallback(() => {
    dataStore.signOut();
    setCurrentUser(null);
    setActiveSession(null);
  }, []);

  const handleSelectWorkspace = useCallback(
    (next: WorkspaceRole) => {
      if (next === 'admin' && currentUser?.role !== 'admin') return;
      setWorkspace(next);
    },
    [currentUser]
  );

  // Admin account handlers
  const handleCreateAccount = useCallback((input: CreateAccountInput) => {
    const res = dataStore.createAccount(input);
    if (res.ok) {
      setAccounts(dataStore.listAccounts());
    }
    return res;
  }, []);

  const handleToggleAccountStatus = useCallback((accountId: string) => {
    const updated = dataStore.toggleAccountStatus(accountId);
    setAccounts(updated);
  }, []);

  // Teacher-scoped student handlers
  const handleCreateStudent = useCallback(
    (name: string): Student | null => {
      if (!currentUser || !name.trim()) return null;
      const created = dataStore.createStudent(currentUser.id, name);
      setAllStudents(dataStore.listStudents());
      return created;
    },
    [currentUser]
  );

  const handleRenameStudent = useCallback(
    (studentId: string, newName: string) => {
      if (!currentUser) return;
      dataStore.renameStudent(studentId, currentUser.id, newName);
      setAllStudents(dataStore.listStudents());
    },
    [currentUser]
  );

  const handleDeleteStudent = useCallback(
    (studentId: string) => {
      if (!currentUser) return;
      dataStore.deleteStudent(studentId, currentUser.id);
      setAllStudents(dataStore.listStudents());
      setAnalysisStudentId((prev) => (prev === studentId ? 'all' : prev));
    },
    [currentUser]
  );

  // Start full-screen Dark Live Observe
  const handleStartSession = useCallback(
    (studentIds: string[], title: string) => {
      if (!currentUser || studentIds.length === 0) return;
      const ownedIds = studentIds.filter((id) =>
        teacherStudents.some((s) => s.id === id)
      );
      if (ownedIds.length === 0) return;

      const initialQuestions: Record<string, number> = {};
      const initialMaxQuestions: Record<string, number> = {};
      for (const id of ownedIds) {
        initialQuestions[id] = 1;
        initialMaxQuestions[id] = 1;
      }

      setActiveSession({
        id: createId('ses'),
        teacherId: currentUser.id,
        title: title.trim() || `Day ${teacherSessions.length + 1}`,
        studentIds: ownedIds,
        startedAt: new Date().toISOString(),
        attempts: [],
        activeStudentIndex: 0,
        currentQuestionByStudent: initialQuestions,
        maxQuestionByStudent: initialMaxQuestions,
      });
    },
    [currentUser, teacherSessions.length, teacherStudents]
  );

  const handleScoreLiveSingleStudent = useCallback(
    (studentId: string) => {
      const student = teacherStudents.find((s) => s.id === studentId);
      if (!student) return;
      handleStartSession(
        [student.id],
        `Day ${teacherSessions.length + 1} — ${student.name}`
      );
    },
    [handleStartSession, teacherSessions.length, teacherStudents]
  );

  const handleOpenStudentAnalysis = useCallback((studentId: string) => {
    setWorkspace('teacher');
    setTeacherView('analysis');
    setAnalysisStudentId(studentId);
    setAnalysisTimeScope('all');
    setAnalysisSessionId('');
  }, []);

  const handleUpdateActiveSession = useCallback(
    (updater: (prev: ActiveLiveSession) => ActiveLiveSession) => {
      setActiveSession((prev) => (prev ? updater(prev) : prev));
    },
    []
  );

  const handleFinishAndSave = useCallback(() => {
    if (!activeSession) return;
    const finalizedAttempts = activeSession.attempts.filter(
      (a) => a.status === 'finalized'
    );
    if (finalizedAttempts.length === 0) return;

    const savedSession: ObserveSession = {
      id: activeSession.id,
      teacherId: activeSession.teacherId,
      title: activeSession.title,
      studentIds: activeSession.studentIds,
      startedAt: activeSession.startedAt,
      finishedAt: new Date().toISOString(),
      attempts: finalizedAttempts,
    };

    dataStore.saveSession(savedSession);
    setAllSessions(dataStore.listSessions());

    const targetStudentId =
      activeSession.studentIds.length === 1
        ? activeSession.studentIds[0]
        : activeSession.studentIds[activeSession.activeStudentIndex] ??
          activeSession.studentIds[0] ??
          'all';

    setWorkspace('teacher');
    setTeacherView('analysis');
    setAnalysisStudentId(targetStudentId);
    setAnalysisTimeScope('single');
    setAnalysisSessionId(savedSession.id);
    setActiveSession(null);
  }, [activeSession]);

  const handleDiscardSession = useCallback(() => {
    setActiveSession(null);
  }, []);

  const handleDeleteSession = useCallback(
    (sessionId: string) => {
      if (!currentUser) return;
      dataStore.deleteSession(sessionId, currentUser.id);
      setAllSessions(dataStore.listSessions());
      setAnalysisSessionId((prev) => (prev === sessionId ? '' : prev));
    },
    [currentUser]
  );

  const handleToggleAudioMuted = useCallback(() => {
    setAudioMuted((prev) => {
      const next = !prev;
      dataStore.setAudioMuted(next);
      return next;
    });
  }, []);

  // Unauthenticated -> Login Screen
  if (!currentUser) {
    return <LoginScreen syncMode={dataStore.mode} onSignIn={handleSignIn} />;
  }

  // Active Live Observe -> Full-Screen DARK Focus Mode (hides Topbar & Sidebar completely)
  if (activeSession) {
    return (
      <LiveObserveBoard
        session={activeSession}
        students={teacherStudents}
        audioMuted={audioMuted}
        onToggleAudioMuted={handleToggleAudioMuted}
        onUpdateSession={handleUpdateActiveSession}
        onFinishAndSave={handleFinishAndSave}
        onDiscardSession={handleDiscardSession}
      />
    );
  }

  const effectiveWorkspace: WorkspaceRole =
    currentUser.role === 'admin' ? workspace : 'teacher';

  return (
    <div className="min-h-screen h-[100dvh] w-full bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
      <Topbar
        currentUser={currentUser}
        workspace={effectiveWorkspace}
        onSelectWorkspace={handleSelectWorkspace}
        syncMode={dataStore.mode}
        onSignOut={handleSignOut}
      />

      <MobileSubNavBar
        workspace={effectiveWorkspace}
        adminView={adminView}
        teacherView={teacherView}
        onSelectAdminView={setAdminView}
        onSelectTeacherView={setTeacherView}
        accountCount={accounts.length}
        studentCount={teacherStudents.length}
        sessionCount={teacherSessions.length}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          currentUser={currentUser}
          workspace={effectiveWorkspace}
          adminView={adminView}
          teacherView={teacherView}
          onSelectAdminView={setAdminView}
          onSelectTeacherView={setTeacherView}
          accountCount={accounts.length}
          studentCount={teacherStudents.length}
          sessionCount={teacherSessions.length}
        />

        {effectiveWorkspace === 'admin' ? (
          <AdminAccountsView
            currentUser={currentUser}
            accounts={accounts}
            allStudents={allStudents}
            onCreateAccount={handleCreateAccount}
            onToggleAccountStatus={handleToggleAccountStatus}
          />
        ) : teacherView === 'students' ? (
          <MyStudentsView
            students={teacherStudents}
            sessions={teacherSessions}
            onCreateStudent={handleCreateStudent}
            onRenameStudent={handleRenameStudent}
            onDeleteStudent={handleDeleteStudent}
            onScoreLiveStudent={handleScoreLiveSingleStudent}
            onOpenStudentAnalysis={handleOpenStudentAnalysis}
          />
        ) : teacherView === 'live' ? (
          <SessionLauncher
            students={teacherStudents}
            sessions={teacherSessions}
            onAddStudent={handleCreateStudent}
            onStartSession={handleStartSession}
          />
        ) : (
          <AnalysisView
            students={teacherStudents}
            sessions={teacherSessions}
            selectedStudentId={analysisStudentId}
            onSelectStudentId={setAnalysisStudentId}
            timeScope={analysisTimeScope}
            onChangeTimeScope={setAnalysisTimeScope}
            selectedSessionId={analysisSessionId}
            onSelectSessionId={setAnalysisSessionId}
            onDeleteSession={handleDeleteSession}
            onNavigateToObserve={() => setTeacherView('live')}
          />
        )}
      </div>

      <MobileBottomWorkspaceBar
        currentUser={currentUser}
        workspace={effectiveWorkspace}
        onSelectWorkspace={handleSelectWorkspace}
      />
    </div>
  );
}
