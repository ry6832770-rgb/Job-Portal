import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  PlusCircle,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { jobService } from '../services/jobService';
import { applicationService } from '../services/applicationService';
import { companyService } from '../services/companyService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate, formatSalary, getAssetUrl } from '../utils/formatters';

export default function RecruiterDashboardPage() {
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedJobFilter, setSelectedJobFilter] = useState('all');
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  const [companyForm, setCompanyForm] = useState({
    companyName: '',
    location: '',
    industry: 'Technology',
    companySize: '11-50 employees',
    website: '',
    description: '',
  });
  const [logoFile, setLogoFile] = useState(null);
  const [savingCompany, setSavingCompany] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes, compRes] = await Promise.all([
        jobService.getJobs({ mine: 'true', limit: 50 }),
        applicationService.getRecruiterApplications(),
        companyService.getMyCompany(),
      ]);

      setJobs(jobsRes.jobs || []);
      setApplications(appsRes.applications || []);

      if (compRes.company) {
        setCompany(compRes.company);
        setCompanyForm({
          companyName: compRes.company.companyName || '',
          location: compRes.company.location || '',
          industry: compRes.company.industry || 'Technology',
          companySize: compRes.company.companySize || '11-50 employees',
          website: compRes.company.website || '',
          description: compRes.company.description || '',
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load recruiter data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting and its applications?')) return;
    try {
      await jobService.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setApplications((prev) => prev.filter((a) => a.jobId?._id !== jobId));
      toast.success('Job deleted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete job');
    }
  };

  const handleApplicationStatus = async (appId, newStatus) => {
    try {
      const res = await applicationService.updateStatus(appId, newStatus);
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: res.application.status } : a))
      );
      toast.success(`Applicant marked as ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDownloadResume = async (app) => {
    try {
      const blob = await applicationService.downloadResumeBlob(app._id);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      const safeName = (app.applicantId?.name || 'applicant').replace(/\s+/g, '_');
      link.setAttribute('download', `${safeName}_Resume.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to download resume');
    }
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    try {
      const formData = new FormData();
      Object.entries(companyForm).forEach(([k, v]) => formData.append(k, v));
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      const res = company
        ? await companyService.updateCompany(company._id, formData)
        : await companyService.createCompany(formData);

      setCompany(res.company);
      setLogoFile(null);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save company profile');
    } finally {
      setSavingCompany(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading recruiter workspace..." />;
  }

  const approvedCount = jobs.filter((j) => j.status === 'approved').length;
  const pendingCount = jobs.filter((j) => j.status === 'pending').length;
  const filteredApps =
    selectedJobFilter === 'all'
      ? applications
      : applications.filter((a) => a.jobId?._id === selectedJobFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruiter Dashboard</h1>
          <p className="text-sm text-slate-500">
            Manage your company profile, open vacancies, and candidate pipeline.
          </p>
        </div>
        <Link to="/post-job" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          Post a New Job
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Briefcase} label="Total Jobs Posted" value={jobs.length} tone="blue" />
        <StatCard icon={CheckCircle2} label="Active Approved" value={approvedCount} tone="emerald" />
        <StatCard icon={Clock} label="Pending Review" value={pendingCount} tone="amber" />
        <StatCard icon={Users} label="Total Applicants" value={applications.length} tone="indigo" />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'jobs', label: `Job Postings (${jobs.length})` },
          { id: 'applicants', label: `Applicants (${applications.length})` },
          { id: 'company', label: company ? 'Company Profile' : 'Setup Company Profile' },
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

      {/* Job Postings Tab */}
      {activeTab === 'jobs' && (
        <div className="card overflow-hidden">
          {jobs.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-500">You haven&apos;t posted any jobs yet.</p>
              <Link to="/post-job" className="btn-primary mt-4">
                Post Your First Job
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Job Title</th>
                    <th className="px-5 py-3">Location & Salary</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Applicants</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <Link to={`/jobs/${job._id}`} className="font-semibold text-slate-900 hover:text-blue-600">
                          {job.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {job.employmentType} • Posted {formatDate(job.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>{job.location}</p>
                        <p className="font-semibold text-slate-800">{formatSalary(job.salary, job.salaryMax)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedJobFilter(job._id);
                            setActiveTab('applicants');
                          }}
                          className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          {job.applicantsCount || 0} View
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/edit-job/${job._id}`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            title="Edit Job"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job._id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete Job"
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
          )}
        </div>
      )}

      {/* Applicants Tab */}
      {activeTab === 'applicants' && (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-base font-bold text-slate-900">Candidate Applications</h2>
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="input-field w-full sm:w-64"
            >
              <option value="all">All Job Postings</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          {filteredApps.length === 0 ? (
            <div className="card p-10 text-center text-sm text-slate-500">
              No applications received for this selection yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApps.map((app) => (
                <div key={app._id} className="card p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-bold text-slate-900">
                          {app.applicantId?.name || 'Applicant'}
                        </h3>
                        <StatusBadge status={app.status} />
                      </div>
                      <p className="text-xs text-slate-500">
                        {app.applicantId?.email} {app.applicantId?.phone ? `• ${app.applicantId.phone}` : ''}
                      </p>
                      <p className="mt-1 text-xs font-medium text-blue-600">
                        Applied for: {app.jobId?.title} • {formatDate(app.appliedAt)}
                      </p>
                      {app.applicantId?.skills?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {app.applicantId.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleDownloadResume(app)}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        <Download className="h-3.5 w-3.5 text-blue-600" />
                        Download Resume PDF
                      </button>

                      <select
                        value={app.status}
                        onChange={(e) => handleApplicationStatus(app._id, e.target.value)}
                        className="input-field w-auto py-2 text-xs font-semibold"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>

                  {app.coverLetter && (
                    <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                      <span className="font-semibold text-slate-700">Cover Letter: </span>
                      {app.coverLetter}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Company Profile Tab */}
      {activeTab === 'company' && (
        <form onSubmit={handleSaveCompany} className="card space-y-5 p-6">
          <div className="flex items-center gap-4">
            {company?.logo ? (
              <img
                src={getAssetUrl(company.logo)}
                alt={company.companyName}
                className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-8 w-8" />
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {company ? 'Manage Company Profile' : 'Create Your Company Profile'}
              </h2>
              <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline">
                <Upload className="h-3.5 w-3.5" />
                {logoFile ? logoFile.name : 'Upload Company Logo (PNG/JPG)'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Company Name *</label>
              <input
                type="text"
                required
                value={companyForm.companyName}
                onChange={(e) => setCompanyForm((p) => ({ ...p, companyName: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Location *</label>
              <input
                type="text"
                required
                value={companyForm.location}
                onChange={(e) => setCompanyForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="San Francisco, CA"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Industry</label>
              <input
                type="text"
                value={companyForm.industry}
                onChange={(e) => setCompanyForm((p) => ({ ...p, industry: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Company Size</label>
              <select
                value={companyForm.companySize}
                onChange={(e) => setCompanyForm((p) => ({ ...p, companySize: e.target.value }))}
                className="input-field"
              >
                <option value="1-10 employees">1-10 employees</option>
                <option value="11-50 employees">11-50 employees</option>
                <option value="51-200 employees">51-200 employees</option>
                <option value="201-500 employees">201-500 employees</option>
                <option value="501+ employees">501+ employees</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Website URL</label>
              <input
                type="url"
                value={companyForm.website}
                onChange={(e) => setCompanyForm((p) => ({ ...p, website: e.target.value }))}
                placeholder="https://yourcompany.com"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Company Description *</label>
              <textarea
                rows={4}
                required
                value={companyForm.description}
                onChange={(e) => setCompanyForm((p) => ({ ...p, description: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingCompany} className="btn-primary">
              {savingCompany ? 'Saving...' : company ? 'Update Company Profile' : 'Create Company'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
