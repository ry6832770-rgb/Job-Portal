import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationService } from '../services/applicationService';
import { savedJobService } from '../services/savedJobService';
import { jobService } from '../services/jobService';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDate } from '../utils/formatters';

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [appRes, savedRes, jobsRes] = await Promise.all([
          applicationService.getMyApplications(),
          savedJobService.getSavedJobs(),
          jobService.getJobs({ limit: 4 }),
        ]);
        setApplications(appRes.applications || []);
        setSavedCount(savedRes.savedJobs?.length || 0);
        setRecommendedJobs(jobsRes.jobs || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard..." />;
  }

  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;
  const acceptedCount = applications.filter((a) => a.status === 'accepted').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}</h1>
          <p className="text-sm text-slate-500">
            Track your active applications, saved opportunities, and profile readiness.
          </p>
        </div>
        <Link to="/jobs" className="btn-primary">
          <Briefcase className="h-4 w-4" />
          Browse Jobs
        </Link>
      </div>

      {/* Resume Alert if missing */}
      {!user?.resume && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Upload className="h-5 w-5 shrink-0 text-amber-600" />
            <p className="text-sm font-medium text-amber-900">
              Upload your default PDF resume to apply to jobs faster.
            </p>
          </div>
          <Link to="/profile" className="btn-secondary border-amber-300 bg-white text-xs text-amber-900">
            Upload Resume
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FileText} label="Total Applications" value={applications.length} tone="blue" />
        <StatCard icon={Clock} label="Shortlisted" value={shortlistedCount} tone="indigo" />
        <StatCard icon={CheckCircle2} label="Offers / Accepted" value={acceptedCount} tone="emerald" />
        <StatCard icon={Bookmark} label="Saved Jobs" value={savedCount} tone="amber" />
      </div>

      {/* Recent Applications */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
          <Link to="/my-applications" className="text-xs font-semibold text-blue-600 hover:underline">
            View All &rarr;
          </Link>
        </div>
        {applications.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            You haven&apos;t applied to any jobs yet.{' '}
            <Link to="/jobs" className="font-semibold text-blue-600 hover:underline">
              Explore openings
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Applied Date</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.slice(0, 5).map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">
                      {app.jobId ? (
                        <Link to={`/jobs/${app.jobId._id}`} className="hover:text-blue-600">
                          {app.jobId.title}
                        </Link>
                      ) : (
                        'Job Removed'
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {app.jobId?.company?.companyName || app.jobId?.companyName || '-'}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{formatDate(app.appliedAt)}</td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recommended Jobs */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recommended Open Roles</h2>
          <Link to="/jobs" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
            See more <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommendedJobs.map((job) => (
            <Link
              key={job._id}
              to={`/jobs/${job._id}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/30"
            >
              <div>
                <p className="font-semibold text-slate-900">{job.title}</p>
                <p className="text-xs text-slate-500">
                  {job.company?.companyName || job.companyName} • {job.location}
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                {job.employmentType}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
