import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Power,
  Shield,
  UserCheck,
} from 'lucide-react';
import { Student, UserAccount, UserRole } from '../types/scoring';
import { CreateAccountInput } from '../lib/data-store';

interface AdminAccountsViewProps {
  currentUser: UserAccount;
  accounts: UserAccount[];
  allStudents: Student[];
  onCreateAccount: (
    input: CreateAccountInput
  ) => { ok: true; account: UserAccount } | { ok: false; error: string };
  onToggleAccountStatus: (accountId: string) => void;
}

export const AdminAccountsView: React.FC<AdminAccountsViewProps> = ({
  currentUser,
  accounts,
  allStudents,
  onCreateAccount,
  onToggleAccountStatus,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('teacher');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const studentCountByTeacher = useMemo(() => {
    const map = new Map<string, number>();
    for (const stu of allStudents) {
      map.set(stu.teacherId, (map.get(stu.teacherId) ?? 0) + 1);
    }
    return map;
  }, [allStudents]);

  const activeCount = accounts.filter((a) => a.status === 'active').length;
  const teacherCount = accounts.filter((a) => a.role === 'teacher').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const res = onCreateAccount({ name, email, password, role });
    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setName('');
    setEmail('');
    setPassword('');
    setRole('teacher');
    setFormSuccess(`Created ${res.account.role} account for ${res.account.name}.`);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-6xl mx-auto space-y-3 px-4 py-4">
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
              Staff Accounts
            </h1>
            <p className="text-xs text-slate-500">
              Manage teacher and administrator access to Chunks Scoring
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-slate-500 tabular-nums">
            <span>{accounts.length} total</span>
            <span aria-hidden="true">·</span>
            <span>{activeCount} active</span>
            <span aria-hidden="true">·</span>
            <span>{teacherCount} teachers</span>
          </div>
        </div>

        {/* Create Account Panel */}
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="min-h-10 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Create Account
            </h2>
            <span className="text-[11px] text-slate-400">
              New accounts start active immediately
            </span>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-3">
            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                <AlertCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
            {formSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-3 space-y-1">
                <label
                  htmlFor="acct-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="acct-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Marcus Lin"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-red-700"
                />
              </div>

              <div className="lg:col-span-3 space-y-1">
                <label
                  htmlFor="acct-email"
                  className="block text-xs font-medium text-slate-700"
                >
                  Email
                </label>
                <input
                  id="acct-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="marcus@chunks.app"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-red-700"
                />
              </div>

              <div className="lg:col-span-2 space-y-1">
                <label
                  htmlFor="acct-password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Password
                </label>
                <input
                  id="acct-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 4 chars"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-red-700"
                />
              </div>

              <div className="lg:col-span-2 space-y-1">
                <label
                  htmlFor="acct-role"
                  className="block text-xs font-medium text-slate-700"
                >
                  Role
                </label>
                <select
                  id="acct-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:bg-white focus:border-red-700"
                >
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Account</span>
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Accounts Table Panel */}
        <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="min-h-10 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              All Staff Accounts
            </h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 px-4">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Students</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {accounts.map((acc) => {
                  const isSelf = acc.id === currentUser.id;
                  const studentCount = studentCountByTeacher.get(acc.id) ?? 0;

                  return (
                    <tr
                      key={acc.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <span>{acc.name}</span>
                          {isSelf && (
                            <span className="font-mono text-[10px] font-medium text-slate-400">
                              (You)
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600 whitespace-nowrap">
                        {acc.email}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                            acc.role === 'admin'
                              ? 'text-red-800'
                              : 'text-slate-700'
                          }`}
                        >
                          {acc.role === 'admin' ? (
                            <Shield className="w-3 h-3 text-red-700" />
                          ) : (
                            <UserCheck className="w-3 h-3 text-slate-400" />
                          )}
                          <span>{acc.role}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold ${
                            acc.status === 'active'
                              ? 'text-emerald-700'
                              : 'text-slate-400'
                          }`}
                        >
                          <span>{acc.status === 'active' ? 'Active' : 'Inactive'}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {studentCount}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {isSelf ? (
                          <span className="text-[11px] text-slate-400">
                            Current session
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleAccountStatus(acc.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                              acc.status === 'active'
                                ? 'border-slate-200 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-800'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            <span>
                              {acc.status === 'active'
                                ? 'Set Inactive'
                                : 'Set Active'}
                            </span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
