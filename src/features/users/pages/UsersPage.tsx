// UsersPage.tsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { USER_ROUTES } from '@/features/users/constants/user.constants';
import { useUsers } from '@/features/users/hooks/useUsers';

const PAGE_SIZE = 10;

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);

  const { data: users = [], isLoading } = useUsers({
    search,
    role: role as never,
    status: status as never,
  });

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === 'ACTIVE').length,
      inactive: users.filter((u) => u.status === 'INACTIVE').length,
      admins: users.filter((u) => u.role === 'SUPER_ADMIN' || u.role === 'ADMIN').length,
      staff: users.filter((u) => u.role !== 'SUPER_ADMIN' && u.role !== 'ADMIN').length,
    }),
    [users]
  );

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = users.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Staff &amp; User Management</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Manage RBAC roles, granular permissions, and company-level access.
          </p>
        </div>
        <Link
          to={USER_ROUTES.create}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Staff</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">Total Users: <strong>{stats.total}</strong></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">Active: <strong>{stats.active}</strong></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">Inactive: <strong>{stats.inactive}</strong></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">Administrators: <strong>{stats.admins}</strong></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">Staff Members: <strong>{stats.staff}</strong></div>
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search name, email, or mobile..."
          className="h-9.5 rounded-xl border border-slate-300 px-3 text-xs"
        />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs">
          <option value="ALL">All Roles</option>
          <option value="SUPER_ADMIN">Super Admin</option>
          <option value="ADMIN">Admin</option>
          <option value="ACCOUNTANT">Accountant</option>
          <option value="BILLING_STAFF">Billing Staff</option>
          <option value="PAYMENT_STAFF">Payment Staff</option>
          <option value="VIEWER">Viewer</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9.5 rounded-xl border border-slate-300 bg-white px-3 text-xs">
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="INVITATION_PENDING">Invitation Pending</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-xs text-slate-500">Loading staff...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Mobile</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Company Access</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Last Login</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.mobile}</td>
                  <td className="px-4 py-3 font-mono">{u.role}</td>
                  <td className="px-4 py-3">
                    {u.hasAllCompaniesAccess
                      ? 'All Companies'
                      : `${u.assignedCompanyIds.length} company(ies)`}
                  </td>
                  <td className="px-4 py-3">{u.status}</td>
                  <td className="px-4 py-3">{u.lastLoginAt ? u.lastLoginAt.slice(0, 10) : 'Never'}</td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <Link to={USER_ROUTES.details(u.id)} className="text-indigo-600 hover:underline">View</Link>
                    <Link to={USER_ROUTES.edit(u.id)} className="text-slate-700 hover:underline">Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
