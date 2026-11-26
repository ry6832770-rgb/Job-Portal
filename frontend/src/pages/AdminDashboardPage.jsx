import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Check,
  Clock,
  FileText,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminService';
import { jobService } from '../services/jobService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import { formatDate, formatSalary } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);

  const [jobs, setJobs] = useState([]);
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [jobSearch, setJobSearch] = useState('');
  const [jobPage, setJobPage] = useState(1);
  const [jobPagination, setJobPagination] = useState({ page: 1, pages: 1 });

  const [users, setUsers] = useState([]);
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState({ page: 1, pages: 1 });

  const [applications, setApplications] = useState([]);
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appPage, setAppPage] = useState(1);
  const [appPagination, setAppPagination] = useState({ page: 1, pages: 1 });

  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    try {
      const res = await adminService.getDashboard();
      setDashboard(res);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin statistics');
    } finally {
      setLoading(false);
    }
  };

  const loadJobs = async () => {
    try {
      const res = await adminService.getJobs({
        status: jobStatusFilter,
        search: jobSearch,
        page: jobPage,
        limit: 10,
      });
      setJobs(res.jobs || []);
      setJobPagination(res.pagination || { page: 1, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load jobs');
    }
  };

  const loadUsers = async () => {
    try {
      const res = await adminService.getUsers({
        role: userRoleFilter,
        search: userSearch,
        page: userPage,
        limit: 10,
      });
      setUsers(res.users || []);
      setUserPagination(res.pagination || { page: 1, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users');
    }
  };

  const loadApplications = async () => {
    try {
      const res = await adminService.getApplications({
        status: appStatusFilter,
        page: appPage,
        limit: 10,
      });
      setApplications(res.applications || []);
      setAppPagination(res.pagination || { page: 1, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load applications');
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  useEffect(() => {
    if (activeTab === 'jobs') loadJobs();
  }, [activeTab, jobStatusFilter, jobSearch, jobPage]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
  }, [activeTab, userRoleFilter, userSearch, userPage]);

  useEffect(() => {
    if (activeTab === 'applications') loadApplications();
  }, [activeTab, appStatusFilter, appPage]);

  const handleJobModeration = async (jobId, payload) => {
    try {
      const res = await adminService.updateJobStatus(jobId, payload);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? res.job : j)));
      loadOverview();
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update job');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Permanently delete this job posting?')) return;
    try {
      await jobService.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      loadOverview();
      toast.success('Job deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete job');
    }
  };

  const handleToggleUserStatus = async (userItem) => {
    try {
      const res = await adminService.toggleUserStatus(userItem._id, !userItem.isActive);
      setUsers((prev) => prev.map((u) => (u._id === userItem._id ? res.user : u)));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user and all associated records?')) return;
    try {
      await adminService.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      loadOverview();
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin control center..." />;
  }

  const stats = dashboard?.stats || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Control Center</h1>
        <p className="text-sm text-slate-500">
          Monitor platform metrics, approve job postings, and manage users.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Registered Users"
          value={stats.totalUsers || 0}
          subtext={`${stats.totalJobSeekers || 0} Seekers • ${stats.totalRecruiters || 0} Recruiters`}
          tone="blue"
        />
        <StatCard
          icon={Briefcase}
          label="Total Job Postings"
          value={stats.totalJobs || 0}
          subtext={`${stats.approvedJobs || 0} Approved • ${stats.rejectedJobs || 0} Rejected`}
          tone="emerald"
        />
        <StatCard
          icon={Clock}
          label="Pending Approvals"
          value={stats.pendingJobs || 0}
          subtext="Awaiting moderation"
          tone="amber"
        />
        <StatCard
          icon={FileText}
          label="Total Applications"
          value={stats.totalApplications || 0}
          subtext={`${stats.totalCompanies || 0} Verified Companies`}
          tone="indigo"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'jobs', label: `Manage Jobs (${stats.pendingJobs || 0} pending)` },
          { id: 'users', label: 'Manage Users' },
          { id: 'applications', label: 'Monitor Applications' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">Recent Registrations</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {(dashboard?.recentUsers || []).map((u) => (
                <div key={u._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">Latest Job Submissions</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {(dashboard?.recentJobs || []).map((j) => (
                <div key={j._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{j.title}</p>
                    <p className="text-xs text-slate-500">
                      {j.company?.companyName || j.companyName} • {formatDate(j.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={j.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Manage Jobs Tab */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={jobSearch}
                onChange={(e) => {
                  setJobPage(1);
                  setJobSearch(e.target.value);
                }}
                placeholder="Search jobs by title, company, or location..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={jobStatusFilter}
              onChange={(e) => {
                setJobPage(1);
                setJobStatusFilter(e.target.value);
              }}
              className="input-field sm:w-44"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Job & Company</th>
                    <th className="px-5 py-3">Recruiter</th>
                    <th className="px-5 py-3">Salary</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{job.title}</p>
                        <p className="text-xs text-slate-500">
                          {job.company?.companyName || job.companyName} • {job.location}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        <p>{job.recruiterId?.name}</p>
                        <p className="text-slate-400">{job.recruiterId?.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                        {formatSalary(job.salary)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {job.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleJobModeration(job._id, { status: 'approved' })}
                              title="Approve Job"
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          )}
                          {job.status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleJobModeration(job._id, { status: 'rejected' })}
                              title="Reject Job"
                              className="rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              handleJobModeration(job._id, { isFeatured: !job.isFeatured })
                            }
                            title={job.isFeatured ? 'Unfeature Job' : 'Mark Featured'}
                            className={`rounded-lg p-1.5 ${
                              job.isFeatured
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            <Sparkles className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job._id)}
                            title="Delete Job"
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={jobPagination.page}
            pages={jobPagination.pages}
            onPageChange={setJobPage}
          />
        </div>
      )}

      {/* Manage Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => {
                  setUserPage(1);
                  setUserSearch(e.target.value);
                }}
                placeholder="Search users by name or email..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={userRoleFilter}
              onChange={(e) => {
                setUserPage(1);
                setUserRoleFilter(e.target.value);
              }}
              className="input-field sm:w-44"
            >
              <option value="all">All Roles</option>
              <option value="jobseeker">Job Seekers</option>
              <option value="recruiter">Recruiters</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3">Account State</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                          {u.role === 'recruiter' && <Building2 className="h-3 w-3" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {u.role !== 'admin' && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleUserStatus(u)}
                              title={u.isActive ? 'Suspend User' : 'Activate User'}
                              className={`rounded-lg p-1.5 ${
                                u.isActive
                                  ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              }`}
                            >
                              {u.isActive ? (
                                <UserX className="h-4 w-4" />
                              ) : (
                                <UserCheck className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u._id)}
                              title="Delete User"
                              className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={userPagination.page}
            pages={userPagination.pages}
            onPageChange={setUserPage}
          />
        </div>
      )}

      {/* Monitor Applications Tab */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <select
              value={appStatusFilter}
              onChange={(e) => {
                setAppPage(1);
                setAppStatusFilter(e.target.value);
              }}
              className="input-field w-full sm:w-48"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Applicant</th>
                    <th className="px-5 py-3">Job Title</th>
                    <th className="px-5 py-3">Recruiter</th>
                    <th className="px-5 py-3">Applied On</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{app.applicantId?.name}</p>
                        <p className="text-xs text-slate-500">{app.applicantId?.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{app.jobId?.title || 'Deleted Job'}</p>
                        <p className="text-xs text-slate-500">{app.jobId?.companyName}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {app.recruiterId?.name}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(app.appliedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={appPagination.page}
            pages={appPagination.pages}
            onPageChange={setAppPage}
          />
        </div>
      )}
    </div>
  );
}
