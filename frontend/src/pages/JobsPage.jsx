import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, Filter, MapPin, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobService } from '../services/jobService';
import { savedJobService } from '../services/savedJobService';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import JobCard from '../components/JobCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS, JOB_CATEGORIES } from '../utils/formatters';

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || 'All',
    experience: searchParams.get('experience') || 'All',
    employmentType: searchParams.get('employmentType') || 'All',
    minSalary: searchParams.get('minSalary') || '',
    maxSalary: searchParams.get('maxSalary') || '',
    companyId: searchParams.get('companyId') || '',
    featured: searchParams.get('featured') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 350);
  const debouncedLocation = useDebounce(filters.location, 350);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 9,
          sort: filters.sort,
        };
        if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
        if (debouncedLocation.trim()) params.location = debouncedLocation.trim();
        if (filters.category !== 'All') params.category = filters.category;
        if (filters.experience !== 'All') params.experience = filters.experience;
        if (filters.employmentType !== 'All') params.employmentType = filters.employmentType;
        if (filters.minSalary) params.minSalary = filters.minSalary;
        if (filters.maxSalary) params.maxSalary = filters.maxSalary;
        if (filters.companyId) params.companyId = filters.companyId;
        if (filters.featured === 'true') params.featured = 'true';

        const data = await jobService.getJobs(params);
        setJobs(data.jobs || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 9 });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [
    debouncedSearch,
    debouncedLocation,
    filters.category,
    filters.experience,
    filters.employmentType,
    filters.minSalary,
    filters.maxSalary,
    filters.companyId,
    filters.featured,
    filters.sort,
    page,
  ]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters({
      search: '',
      location: '',
      category: 'All',
      experience: 'All',
      employmentType: 'All',
      minSalary: '',
      maxSalary: '',
      companyId: '',
      featured: '',
      sort: 'newest',
    });
    setSearchParams({});
  };

  const handleToggleSave = async (job) => {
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
      setJobs((prev) =>
        prev.map((item) => (item._id === job._id ? { ...item, isSaved: !item.isSaved } : item))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update saved job');
    }
  };

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Filter className="h-4 w-4 text-blue-600" />
          Filter Jobs
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Location
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
            placeholder="e.g. San Francisco, Remote"
            className="input-field pl-9 py-2"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Category
        </label>
        <select
          value={filters.category}
          onChange={(e) => updateFilter('category', e.target.value)}
          className="input-field py-2"
        >
          <option value="All">All Categories</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Experience Level
        </label>
        <select
          value={filters.experience}
          onChange={(e) => updateFilter('experience', e.target.value)}
          className="input-field py-2"
        >
          <option value="All">All Levels</option>
          {EXPERIENCE_LEVELS.map((exp) => (
            <option key={exp} value={exp}>
              {exp}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Employment Type
        </label>
        <select
          value={filters.employmentType}
          onChange={(e) => updateFilter('employmentType', e.target.value)}
          className="input-field py-2"
        >
          <option value="All">All Types</option>
          {EMPLOYMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          Annual Salary Range (USD)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={filters.minSalary}
            onChange={(e) => updateFilter('minSalary', e.target.value)}
            placeholder="Min ($)"
            className="input-field py-2"
          />
          <input
            type="number"
            min="0"
            value={filters.maxSalary}
            onChange={(e) => updateFilter('maxSalary', e.target.value)}
            placeholder="Max ($)"
            className="input-field py-2"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 p-6 text-white shadow-md sm:p-8">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Explore Open Positions</h1>
        <p className="mt-1 text-sm text-blue-100">
          Search across verified roles and apply directly with your resume.
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search job title, skills, or company..."
              className="w-full rounded-xl bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-700 focus:outline-none"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="salary_high">Sort: Highest Salary</option>
            <option value="salary_low">Sort: Lowest Salary</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 flex flex-col gap-7 lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="card sticky top-24 p-5">{filterPanel}</div>
        </aside>

        {/* Mobile Filters Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileFiltersOpen(false)} />
            <div className="relative z-10 h-full w-80 overflow-y-auto bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Search Filters</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary mt-6 w-full"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Job Results */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">
              Showing <span className="font-bold text-slate-900">{jobs.length}</span> of{' '}
              <span className="font-bold text-slate-900">{pagination.total}</span> approved jobs
            </p>
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching matching jobs..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No matching jobs found"
              description="Try adjusting your search keywords, location, or salary filters."
              action={
                <button type="button" onClick={resetFilters} className="btn-primary">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} onToggleSave={handleToggleSave} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onPageChange={(newPage) => {
                  setPage(newPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
