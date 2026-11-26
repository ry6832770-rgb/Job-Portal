import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Building2,
  Clock,
  DollarSign,
  MapPin,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { formatSalary, getAssetUrl, timeAgo } from '../utils/formatters';

export default function JobCard({ job, onToggleSave, showSaveButton = true }) {
  const companyName = job.company?.companyName || job.companyName || 'Company';
  const companyLogo = job.company?.logo ? getAssetUrl(job.company.logo) : '';

  return (
    <div className="card group flex flex-col justify-between p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {companyLogo ? (
              <img
                src={companyLogo}
                alt={companyName}
                className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-6 w-6" />
              </div>
            )}
            <div>
              <Link
                to={`/jobs/${job._id}`}
                className="line-clamp-1 text-base font-bold text-slate-900 transition group-hover:text-blue-600"
              >
                {job.title}
              </Link>
              <p className="text-sm font-medium text-slate-600">{companyName}</p>
            </div>
          </div>

          {showSaveButton && onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job)}
              title={job.isSaved ? 'Remove from saved jobs' : 'Save job'}
              className={`rounded-lg border p-2 transition ${
                job.isSaved
                  ? 'border-blue-200 bg-blue-50 text-blue-600'
                  : 'border-slate-200 bg-white text-slate-400 hover:border-blue-200 hover:text-blue-600'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${job.isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {job.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              <Sparkles className="h-3 w-3" />
              Featured
            </span>
          )}
          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            {job.employmentType}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {job.experience}
          </span>
          {job.hasApplied && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" />
              Applied
            </span>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>

        {job.skills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="px-1 text-xs text-slate-400">+{job.skills.length - 4}</span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <DollarSign className="h-3.5 w-3.5 text-blue-600" />
            {formatSalary(job.salary, job.salaryMax)}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {timeAgo(job.createdAt)}
          </span>
          <Link
            to={`/jobs/${job._id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            <Briefcase className="h-3.5 w-3.5" />
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
