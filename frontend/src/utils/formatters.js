export const JOB_CATEGORIES = [
  'Software Engineering',
  'Design & UX',
  'Data & Analytics',
  'Cloud & DevOps',
  'Product Management',
  'Marketing',
  'Finance',
  'Cybersecurity',
  'Operations',
];

export const EXPERIENCE_LEVELS = [
  'Entry Level',
  '1-3 Years',
  '3-5 Years',
  '5+ Years',
  'Lead / Manager',
];

export const EMPLOYMENT_TYPES = [
  'Full-Time',
  'Part-Time',
  'Contract',
  'Internship',
  'Remote',
];

export const formatSalary = (salary, salaryMax) => {
  if (!salary && salary !== 0) return 'Competitive';
  const fmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  if (salaryMax && salaryMax > salary) {
    return `${fmt.format(salary)} - ${fmt.format(salaryMax)}/yr`;
  }
  return `${fmt.format(salary)}/yr`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? '1 month ago' : `${months} months ago`;
};

export const getStatusBadgeClass = (status) => {
  const styles = {
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    shortlisted: 'bg-blue-50 text-blue-700 border-blue-200',
    reviewed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';
};

export const getAssetUrl = (relativePath) => {
  if (!relativePath) return '';
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    return relativePath;
  }
  const baseUrl = import.meta.env.VITE_ASSET_URL || '';
  return `${baseUrl}${relativePath}`;
};

export const getDashboardPathByRole = (role) => {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'recruiter') return '/dashboard/recruiter';
  return '/dashboard/seeker';
};
