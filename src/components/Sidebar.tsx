import React from 'react';
import {
  Activity,
  BarChart3,
  Shield,
  Users,
} from 'lucide-react';
import {
  AdminNavView,
  TeacherNavView,
  UserAccount,
  WorkspaceRole,
} from '../types/scoring';

interface SidebarProps {
  currentUser: UserAccount;
  workspace: WorkspaceRole;
  adminView: AdminNavView;
  teacherView: TeacherNavView;
  onSelectAdminView: (view: AdminNavView) => void;
  onSelectTeacherView: (view: TeacherNavView) => void;
  accountCount: number;
  studentCount: number;
  sessionCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  workspace,
  adminView,
  teacherView,
  onSelectAdminView,
  onSelectTeacherView,
  accountCount,
  studentCount,
  sessionCount,
}) => {
  const initials = currentUser.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="hidden lg:flex w-60 shrink-0 border-r border-slate-200/80 bg-white p-3 flex-col select-none">
      {/* User Avatar + Sidebar Label & Subtitle */}
      <div className="flex items-center gap-3 px-2 py-2.5 mb-3 border-b border-slate-100">
        <div className="h-9 w-9 rounded-xl bg-red-50 border border-red-100 text-red-800 font-display text-xs font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 leading-tight">
            {workspace === 'admin' ? 'ADMIN' : 'TEACHING'}
          </div>
          <div className="text-xs text-slate-500 truncate mt-0.5">
            {currentUser.name}
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      {workspace === 'admin' ? (
        <nav aria-label="Admin navigation" className="space-y-1">
          <button
            type="button"
            onClick={() => onSelectAdminView('accounts')}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors whitespace-nowrap ${
              adminView === 'accounts'
                ? 'bg-red-50 font-semibold text-red-800'
                : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Shield
                className={`w-4 h-4 shrink-0 ${
                  adminView === 'accounts' ? 'text-red-700' : 'text-slate-400'
                }`}
              />
              <span>Accounts</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                adminView === 'accounts' ? 'text-red-700' : 'text-slate-400'
              }`}
            >
              {accountCount}
            </span>
          </button>
        </nav>
      ) : (
        <nav aria-label="Teacher navigation" className="space-y-1">
          <button
            type="button"
            onClick={() => onSelectTeacherView('students')}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors whitespace-nowrap ${
              teacherView === 'students'
                ? 'bg-red-50 font-semibold text-red-800'
                : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Users
                className={`w-4 h-4 shrink-0 ${
                  teacherView === 'students' ? 'text-red-700' : 'text-slate-400'
                }`}
              />
              <span>My Students</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                teacherView === 'students' ? 'text-red-700' : 'text-slate-400'
              }`}
            >
              {studentCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTeacherView('live')}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors whitespace-nowrap ${
              teacherView === 'live'
                ? 'bg-red-50 font-semibold text-red-800'
                : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Activity
                className={`w-4 h-4 shrink-0 ${
                  teacherView === 'live' ? 'text-red-700' : 'text-slate-400'
                }`}
              />
              <span>Live Session</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTeacherView('analysis')}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors whitespace-nowrap ${
              teacherView === 'analysis'
                ? 'bg-red-50 font-semibold text-red-800'
                : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <BarChart3
                className={`w-4 h-4 shrink-0 ${
                  teacherView === 'analysis' ? 'text-red-700' : 'text-slate-400'
                }`}
              />
              <span>Analysis</span>
            </span>
            <span
              className={`font-mono text-xs tabular-nums ${
                teacherView === 'analysis' ? 'text-red-700' : 'text-slate-400'
              }`}
            >
              {sessionCount}
            </span>
          </button>
        </nav>
      )}
    </aside>
  );
};
