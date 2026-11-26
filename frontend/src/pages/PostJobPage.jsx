import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, PlusCircle, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobService } from '../services/jobService';
import { companyService } from '../services/companyService';
import LoadingSpinner from '../components/LoadingSpinner';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES } from '../utils/formatters';

export default function PostJobPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    companyName: '',
    location: '',
    salary: '',
    salaryMax: '',
    category: JOB_CATEGORIES[0],
    experience: EXPERIENCE_LEVELS[1],
    employmentType: EMPLOYMENT_TYPES[0],
    skills: '',
    description: '',
  });

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const compRes = await companyService.getMyCompany();
        setCompany(compRes.company);

        if (isEditing) {
          const jobRes = await jobService.getJobById(id);
          const j = jobRes.job;
          setForm({
            title: j.title || '',
            companyName: j.company?.companyName || j.companyName || '',
            location: j.location || '',
            salary: j.salary ?? '',
            salaryMax: j.salaryMax ?? '',
            category: j.category || JOB_CATEGORIES[0],
            experience: j.experience || EXPERIENCE_LEVELS[1],
            employmentType: j.employmentType || EMPLOYMENT_TYPES[0],
            skills: Array.isArray(j.skills) ? j.skills.join(', ') : '',
            description: j.description || '',
          });
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, [id, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.salaryMax && Number(form.salaryMax) < Number(form.salary)) {
      toast.error('Maximum salary cannot be lower than minimum salary.');
      return;
    }

    if (!company && !form.companyName.trim() && !isEditing) {
      toast.error('Please enter your company name or create a company profile first.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        location: form.location.trim(),
        salary: Number(form.salary),
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        category: form.category,
        experience: form.experience,
        employmentType: form.employmentType,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: form.description.trim(),
      };

      if (company) {
        payload.company = company._id;
      } else if (form.companyName.trim()) {
        payload.companyName = form.companyName.trim();
      }

      if (isEditing) {
        await jobService.updateJob(id, payload);
        toast.success('Job posting updated successfully!');
      } else {
        const res = await jobService.createJob(payload);
        toast.success(res.message || 'Job posted successfully!');
      }
      navigate('/dashboard/recruiter');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save job posting');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Preparing job form..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/dashboard/recruiter"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Recruiter Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {isEditing ? 'Edit Job Posting' : 'Post a New Job Vacancy'}
          </h1>
        </div>
      </div>

      {company ? (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <Building2 className="h-5 w-5 text-blue-600" />
          <span>
            Posting under verified company profile: <strong>{company.companyName}</strong> ({company.location})
          </span>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You haven&apos;t set up a full company profile yet. Enter a Company Name below to create one
          automatically, or customize your full company details in the Recruiter Dashboard.
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Job Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Senior React & Node.js Developer"
              className="input-field"
            />
          </div>

          {!company && !isEditing && (
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Company Name *</label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
                placeholder="e.g. Acme Tech Solutions"
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Location *</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              placeholder="e.g. Austin, TX or Remote"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="input-field"
            >
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Experience Level *</label>
            <select
              value={form.experience}
              onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
              className="input-field"
            >
              {EXPERIENCE_LEVELS.map((exp) => (
                <option key={exp} value={exp}>
                  {exp}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Employment Type *</label>
            <select
              value={form.employmentType}
              onChange={(e) => setForm((p) => ({ ...p, employmentType: e.target.value }))}
              className="input-field"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Minimum Annual Salary (USD) *
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.salary}
              onChange={(e) => setForm((p) => ({ ...p, salary: e.target.value }))}
              placeholder="95000"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Maximum Annual Salary (Optional)
            </label>
            <input
              type="number"
              min="0"
              value={form.salaryMax}
              onChange={(e) => setForm((p) => ({ ...p, salaryMax: e.target.value }))}
              placeholder="125000"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Required Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
              placeholder="React, Node.js, MongoDB, Express, TypeScript"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Job Description *</label>
            <textarea
              rows={7}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe key responsibilities, qualifications, benefits, and team culture..."
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link to="/dashboard/recruiter" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className="btn-primary">
            {isEditing ? <Save className="h-4 w-4" /> : <PlusCircle className="h-4 w-4" />}
            {submitting
              ? 'Saving...'
              : isEditing
                ? 'Update Job Posting'
                : 'Publish Job Posting'}
          </button>
        </div>
      </form>
    </div>
  );
}
