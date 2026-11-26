import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, ExternalLink, FileText, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationService } from '../services/applicationService';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { formatDate, formatSalary } from '../utils/formatters';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadApps = async () => {
      setLoading(true);
      try {
        const res = await applicationService.getMyApplications({ status: statusFilter });
        setApplications(res.applications || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };
    loadApps();
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
          <p className="text-sm text-slate-500">Monitor every job application and employer decision.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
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

      {loading ? (
        <LoadingSpinner text="Loading your applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications found"
          description="Apply to jobs that match your skills and track their progress right here."
          action={
            <Link to="/jobs" className="btn-primary">
              Browse Open Jobs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const job = app.jobId;
            return (
              <div key={app._id} className="card p-5 transition hover:shadow-md">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {job ? (
                        <Link
                          to={`/jobs/${job._id}`}
                          className="text-lg font-bold text-slate-900 hover:text-blue-600"
                        >
                          {job.title}
                        </Link>
                      ) : (
                        <span className="text-lg font-bold text-slate-500">Position Unavailable</span>
                      )}
                      <StatusBadge status={app.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {job?.company?.companyName || job?.companyName || 'Company'}
                      </span>
                      {job?.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {job.location}
                        </span>
                      )}
                      {job?.salary && (
                        <span className="font-semibold text-slate-700">
                          {formatSalary(job.salary)}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        Applied {formatDate(app.appliedAt)}
                      </span>
                    </div>
                  </div>

                  {job && (
                    <Link to={`/jobs/${job._id}`} className="btn-secondary shrink-0 text-xs">
                      View Job <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                {app.coverLetter && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Cover Note: </span>
                    {app.coverLetter}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
