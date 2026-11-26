import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  Upload,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { jobService } from '../services/jobService';
import { applicationService } from '../services/applicationService';
import { savedJobService } from '../services/savedJobService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import JobCard from '../components/JobCard';
import { formatDate, formatSalary, getAssetUrl } from '../utils/formatters';

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);

  const [resumeFile, setResumeFile] = useState(null);
  const [useProfileResume, setUseProfileResume] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const data = await jobService.getJobById(id);
        setJob(data.job);
        setRelatedJobs(data.relatedJobs || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load job details');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, isAuthenticated]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in as a job seeker to save jobs.');
      navigate('/login');
      return;
    }
    if (user?.role !== 'jobseeker') {
      toast.error('Only job seekers can save jobs.');
      return;
    }

    try {
      if (job.isSaved) {
        await savedJobService.removeSavedJob(job._id);
        toast.success('Removed from saved jobs');
      } else {
        await savedJobService.saveJob(job._id);
        toast.success('Job saved to favorites');
      }
      setJob((prev) => ({ ...prev, isSaved: !prev.isSaved }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update saved job');
    }
  };

  const openApplyModal = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to apply for this job.');
      navigate('/login');
      return;
    }
    if (user?.role !== 'jobseeker') {
      toast.error('Only job seeker accounts can submit applications.');
      return;
    }
    setUseProfileResume(Boolean(user?.resume));
    setApplyModalOpen(true);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();

    if (!resumeFile && !(useProfileResume && user?.resume)) {
      toast.error('Please upload a PDF resume.');
      return;
    }

    const formData = new FormData();
    formData.append('jobId', job._id);
    formData.append('coverLetter', coverLetter);
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }

    setApplying(true);
    try {
      await applicationService.apply(formData);
      toast.success('Application submitted successfully!');
      setJob((prev) => ({
        ...prev,
        hasApplied: true,
        applicantsCount: (prev.applicantsCount || 0) + 1,
      }));
      setApplyModalOpen(false);
      setCoverLetter('');
      setResumeFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading job details..." />;
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Job not found</h2>
        <p className="mt-2 text-sm text-slate-600">This position may have been closed or removed.</p>
        <Link to="/jobs" className="btn-primary mt-6">
          Browse All Jobs
        </Link>
      </div>
    );
  }

  const company = job.company || {};
  const companyName = company.companyName || job.companyName || 'Company';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Job Listings
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Main Job Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="flex items-start gap-4">
                {company.logo ? (
                  <img
                    src={getAssetUrl(company.logo)}
                    alt={companyName}
                    className="h-16 w-16 rounded-2xl border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Building2 className="h-8 w-8" />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{job.title}</h1>
                  <p className="mt-1 text-base font-semibold text-blue-600">{companyName}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-4 w-4 text-slate-400" />
                      {job.employmentType}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      Posted {formatDate(job.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-4 w-4 text-slate-400" />
                      {job.applicantsCount || 0} applicants
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`btn-secondary px-3.5 py-2.5 ${
                    job.isSaved ? 'border-blue-300 bg-blue-50 text-blue-700' : ''
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${job.isSaved ? 'fill-current' : ''}`} />
                  {job.isSaved ? 'Saved' : 'Save'}
                </button>

                {job.hasApplied ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-4 w-4" />
                    Applied
                  </span>
                ) : (
                  <button type="button" onClick={openApplyModal} className="btn-primary px-5 py-2.5">
                    Apply Now
                  </button>
                )}
              </div>
            </div>

            {/* Key Highlights */}
            <div className="mt-7 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Salary</p>
                <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-slate-900">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                  {formatSalary(job.salary, job.salaryMax)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Experience</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{job.experience}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{job.category}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Work Type</p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">{job.employmentType}</p>
              </div>
            </div>

            {/* Description */}
            <div className="mt-7">
              <h2 className="text-lg font-bold text-slate-900">Job Description</h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {job.description}
              </div>
            </div>

            {/* Skills */}
            {job.skills?.length > 0 && (
              <div className="mt-7">
                <h2 className="text-lg font-bold text-slate-900">Required Skills</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Company Sidebar */}
        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-slate-900">About the Company</h2>
            <div className="mt-4 flex items-center gap-3">
              {company.logo ? (
                <img
                  src={getAssetUrl(company.logo)}
                  alt={companyName}
                  className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Building2 className="h-6 w-6" />
                </div>
              )}
              <div>
                <h3 className="font-bold text-slate-900">{companyName}</h3>
                <p className="text-xs text-slate-500">{company.industry || 'Technology'}</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {company.description || 'Verified hiring employer on CareerBridge.'}
            </p>

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              {company.location && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {company.location}
                </p>
              )}
              {company.companySize && (
                <p className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-slate-400" />
                  {company.companySize}
                </p>
              )}
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 font-medium text-blue-600 hover:underline"
                >
                  <Globe className="h-4 w-4" />
                  Company Website
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>

          {!job.hasApplied && (
            <div className="card bg-blue-50/70 p-6 border-blue-200">
              <h3 className="font-bold text-slate-900">Interested in this role?</h3>
              <p className="mt-1 text-xs text-slate-600">
                Submit your PDF resume and optional cover letter directly to {companyName}.
              </p>
              <button type="button" onClick={openApplyModal} className="btn-primary mt-4 w-full">
                Apply for this Position
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Related Jobs */}
      {relatedJobs.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-slate-900">Similar Open Positions</h2>
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedJobs.map((rel) => (
              <JobCard key={rel._id} job={rel} showSaveButton={false} />
            ))}
          </div>
        </section>
      )}

      {/* Apply Modal */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="card w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Apply for {job.title}</h2>
                <p className="text-xs text-slate-500">{companyName}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="mt-5 space-y-5">
              {user?.resume && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useProfileResume && !resumeFile}
                      onChange={(e) => {
                        setUseProfileResume(e.target.checked);
                        if (e.target.checked) setResumeFile(null);
                      }}
                      className="mt-1 h-4 w-4 rounded text-blue-600"
                    />
                    <div className="text-sm">
                      <span className="font-semibold text-slate-900">
                        Use my saved profile resume (PDF)
                      </span>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-blue-700">
                        <FileText className="h-3.5 w-3.5" />
                        Resume on file ready to attach
                      </p>
                    </div>
                  </label>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {user?.resume ? 'Or Upload a New PDF Resume' : 'Upload Resume (PDF only, max 5MB)'}
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-blue-400 hover:bg-blue-50/40">
                  <Upload className="h-6 w-6 text-blue-600" />
                  <span className="mt-2 text-sm font-medium text-slate-700">
                    {resumeFile ? resumeFile.name : 'Click to choose a PDF file'}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-400">PDF format only, up to 5MB</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.type !== 'application/pdf') {
                          toast.error('Only PDF files are allowed.');
                          return;
                        }
                        setResumeFile(file);
                        setUseProfileResume(false);
                      }
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Cover Letter (Optional)
                </label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Briefly highlight why you are a great fit for this position..."
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={applying} className="btn-primary">
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
