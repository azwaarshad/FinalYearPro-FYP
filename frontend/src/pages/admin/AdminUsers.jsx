
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  RefreshCw,
  ArrowLeft,
  GraduationCap,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  UserCheck,
  UserX,
  AlertCircle,
} from 'lucide-react';

const API_URL = 'http://localhost:3000';

const roleLabels = {
  STUDENT: 'Student',
  MENTOR: 'Mentor',
  INDUSTRY: 'Industry',
  ADMIN: 'Admin',
};

function formatDate(date) {
  if (!date) return 'Not available';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return 'Not available';

  return parsed.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function StatusBadge({ children, color = 'slate' }) {
  const styles = {
    green: 'bg-green-50 text-green-700 border-green-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[color]}`}
    >
      {children}
    </span>
  );
}

function getRoleColor(role) {
  const colors = {
    STUDENT: 'blue',
    MENTOR: 'purple',
    INDUSTRY: 'orange',
    ADMIN: 'slate',
  };

  return colors[role] || 'slate';
}

function getProfileSummary(user) {
  if (user.role === 'STUDENT') {
    const profile = user.studentProfile;

    if (!profile) return 'Student profile not completed';

    return [
      profile.university,
      profile.department,
      profile.degree,
      profile.currentYear ? `Year ${profile.currentYear}` : null,
    ]
      .filter(Boolean)
      .join(' • ') || 'Student profile available';
  }

  if (user.role === 'MENTOR') {
    const profile = user.mentorProfile;

    if (!profile) return 'Mentor profile not completed';

    return [
      profile.designation,
      profile.department,
    ]
      .filter(Boolean)
      .join(' • ') || 'Mentor profile available';
  }

  if (user.role === 'INDUSTRY') {
    return user.industryProfile
      ? 'Industry profile available'
      : 'Industry profile not completed';
  }

  return 'Administrator account';
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [actionMessage, setActionMessage] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [approvalFilter, setApprovalFilter] = useState('ALL');
  const [activeFilter, setActiveFilter] = useState('ALL');

  // Fetch all registered users
  const fetchUsers = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError('');

    try {
      const token = sessionStorage.getItem('accessToken');

      if (!token) {
        throw new Error('Your session has expired. Please log in again.');
      }

      const response = await fetch(`${API_URL}/admin/users`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load registered users.'
        );
      }

      if (!Array.isArray(data)) {
        throw new Error('Unexpected response received from the server.');
      }

      setUsers(data);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Deactivate or reactivate an account
  const handleAccountStatus = async (user) => {
    const isCurrentlyActive = user.isActive;
    const action = isCurrentlyActive ? 'deactivate' : 'reactivate';

    const confirmation = isCurrentlyActive
      ? `Are you sure you want to deactivate ${user.fullName}? They will no longer be able to log in. Their historical records will be preserved.`
      : `Are you sure you want to reactivate ${user.fullName}?`;

    if (!window.confirm(confirmation)) return;

    setActionLoadingId(user.id);
    setActionMessage('');

    try {
      const token = sessionStorage.getItem('accessToken');

      if (!token) {
        throw new Error('Your session has expired. Please log in again.');
      }

      const response = await fetch(
        `${API_URL}/admin/users/${user.id}/${action}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to ${action} account.`
        );
      }

      setActionMessage(
        data.message || 'Account status updated successfully.'
      );

      await fetchUsers(true);
    } catch (err) {
      setActionMessage(err.message || 'Something went wrong.');
    } finally {
      setActionLoadingId(null);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Dashboard statistics
  const statistics = useMemo(() => {
    return {
      total: users.length,
      students: users.filter((user) => user.role === 'STUDENT').length,
      mentors: users.filter((user) => user.role === 'MENTOR').length,
      industry: users.filter((user) => user.role === 'INDUSTRY').length,
      active: users.filter((user) => user.isActive).length,
      inactive: users.filter((user) => !user.isActive).length,
    };
  }, [users]);

  // Search and filters
  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        (user.fullName || '').toLowerCase().includes(normalizedSearch) ||
        (user.email || '').toLowerCase().includes(normalizedSearch);

      const matchesRole =
        roleFilter === 'ALL' || user.role === roleFilter;

      const matchesApproval =
        approvalFilter === 'ALL' ||
        (approvalFilter === 'NOT_APPLICABLE'
          ? user.approvalStatus == null
          : user.approvalStatus === approvalFilter);

      const matchesActive =
        activeFilter === 'ALL' ||
        (activeFilter === 'ACTIVE' && user.isActive === true) ||
        (activeFilter === 'INACTIVE' && user.isActive === false);

      return (
        matchesSearch &&
        matchesRole &&
        matchesApproval &&
        matchesActive
      );
    });
  }, [users, search, roleFilter, approvalFilter, activeFilter]);

  const clearFilters = () => {
    setSearch('');
    setRoleFilter('ALL');
    setApprovalFilter('ALL');
    setActiveFilter('ALL');
  };

  const statisticsCards = [
    {
      title: 'Total Accounts',
      value: statistics.total,
      icon: Users,
      color: 'blue',
    },
    {
      title: 'Students',
      value: statistics.students,
      icon: GraduationCap,
      color: 'indigo',
    },
    {
      title: 'Mentors',
      value: statistics.mentors,
      icon: BriefcaseBusiness,
      color: 'purple',
    },
    {
      title: 'Industry Accounts',
      value: statistics.industry,
      icon: Building2,
      color: 'orange',
    },
  ];

  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* HEADER */}
      <header className="bg-slate-950 text-white px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/admin/dashboard"
            className="text-2xl font-bold"
          >
            FinalYear<span className="text-blue-400">Pro</span>
            <span className="text-sm text-slate-400 ml-3">
              Admin Panel
            </span>
          </Link>

          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 text-sm font-medium transition"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* PAGE INTRO */}
        <div className="mb-8">
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest">
            Administration
          </p>

          <h1 className="text-3xl font-bold text-slate-900 mt-2">
            User Management
          </h1>

          <p className="text-slate-500 mt-2">
            View, monitor, and manage all registered accounts across the platform.
          </p>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {statisticsCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      {card.title}
                    </p>

                    <p className="text-3xl font-bold text-slate-900 mt-2">
                      {loading ? '...' : card.value}
                    </p>
                  </div>

                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorStyles[card.color]}`}
                  >
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ACCOUNT STATUS SUMMARY */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <UserCheck size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Active Accounts</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '...' : statistics.active}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <UserX size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-500">Inactive Accounts</p>
              <p className="text-2xl font-bold text-slate-900">
                {loading ? '...' : statistics.inactive}
              </p>
            </div>
          </div>
        </div>

        {/* FILTERS */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm mt-8 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Registered Users
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Search and filter the registered accounts.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchUsers(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              {refreshing ? 'Refreshing...' : 'Refresh Users'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email..."
                className="w-full border border-slate-300 rounded-lg pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Roles</option>
              <option value="STUDENT">Students</option>
              <option value="MENTOR">Mentors</option>
              <option value="INDUSTRY">Industry</option>
              <option value="ADMIN">Administrators</option>
            </select>

            <select
              value={approvalFilter}
              onChange={(event) => setApprovalFilter(event.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Approval Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="NOT_APPLICABLE">Not Applicable</option>
            </select>

            <select
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Account States</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <p className="text-sm text-slate-500">
              Showing{' '}
              <span className="font-semibold text-slate-800">
                {filteredUsers.length}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-800">
                {users.length}
              </span>{' '}
              accounts
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* ACTION MESSAGE */}
        {actionMessage && (
          <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {actionMessage}
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 flex items-start gap-3">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />

            <div>
              <p className="font-semibold">Unable to load users</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* USER TABLE */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm mt-6 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500">
              Loading registered users from database...
            </div>
          ) : !error && filteredUsers.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={38} className="mx-auto text-slate-300" />

              <h3 className="font-bold text-slate-800 mt-4">
                No users found
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Try changing your search or filter settings.
              </p>
            </div>
          ) : !error ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      User
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Role
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Profile Information
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Approval
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Account Status
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Registered
                    </th>

                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50 transition"
                    >
                      <td className="px-5 py-4 min-w-64">
                        <p className="font-semibold text-slate-900">
                          {user.fullName || 'Name unavailable'}
                        </p>

                        <p className="text-sm text-slate-500 mt-1 break-all">
                          {user.email || 'Email unavailable'}
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          Account ID: {user.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge color={getRoleColor(user.role)}>
                          {roleLabels[user.role] || user.role}
                        </StatusBadge>
                      </td>

                      <td className="px-5 py-4 min-w-56 max-w-xs">
                        <p className="text-sm text-slate-600">
                          {getProfileSummary(user)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {user.approvalStatus ? (
                          <StatusBadge
                            color={
                              user.approvalStatus === 'APPROVED'
                                ? 'green'
                                : user.approvalStatus === 'REJECTED'
                                  ? 'red'
                                  : 'amber'
                            }
                          >
                            {user.approvalStatus}
                          </StatusBadge>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not applicable
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.isActive ? (
                          <StatusBadge color="green">
                            Active
                          </StatusBadge>
                        ) : (
                          <StatusBadge color="red">
                            Inactive
                          </StatusBadge>
                        )}
                      </td>

                      <td className="px-5 py-4 min-w-32">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <CalendarDays size={15} />
                          {formatDate(user.createdAt)}
                        </div>
                      </td>

                      {/* ACCOUNT ACTIONS */}
                      <td className="px-5 py-4 min-w-36">
                        {user.role !== 'ADMIN' && (
                          user.isActive ? (
                            <button
                              type="button"
                              disabled={actionLoadingId === user.id}
                              onClick={() => handleAccountStatus(user)}
                              className="rounded-lg bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 disabled:opacity-50 px-3 py-2 text-xs font-semibold transition"
                            >
                              {actionLoadingId === user.id
                                ? 'Processing...'
                                : 'Deactivate'}
                            </button>
                          ) : user.approvalStatus === 'APPROVED' ? (
                            <button
                              type="button"
                              disabled={actionLoadingId === user.id}
                              onClick={() => handleAccountStatus(user)}
                              className="rounded-lg bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 disabled:opacity-50 px-3 py-2 text-xs font-semibold transition"
                            >
                              {actionLoadingId === user.id
                                ? 'Processing...'
                                : 'Reactivate'}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Not eligible
                            </span>
                          )
                        )}

                        {user.role === 'ADMIN' && (
                          <span className="text-xs text-slate-400">
                            Protected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>

        <p className="text-xs text-slate-400 mt-5 text-center">
          Deactivated accounts cannot log in. Their historical records are preserved.
          Administrator accounts are protected from deactivation.
        </p>
      </main>
    </div>
  );
}
