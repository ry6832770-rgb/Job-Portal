import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  DollarSign,
  Globe,
  MapPin,
  Search,
  Shield,
  TrendingUp,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { jobService } from '../services/jobService';
import { companyService } from '../services/companyService';
import { savedJobService } from '../services/savedJobService';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { JOB_CATEGORIES, getAssetUrl } from '../utils/formatters';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [latestJobs, setLatestJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [featuredRes, latestRes, catRes, compRes] = await Promise.all([
          jobService.getJobs({ featured: 'true', limit: 3 }),
          jobService.getJobs({ limit: 6, sort: 'newest' }),
          jobService.getCategories(),
          companyService.getCompanies({ limit: 6 }),
        ]);

        setFeaturedJobs(featuredRes.jobs || []);
        setLatestJobs(latestRes.jobs || []);
        setCategories(catRes.categories || []);
        setCompanies(compRes.companies || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, [isAuthenticated]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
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
        toast.success('Job saved to your favorites');
      }
      const updateList = (list) =>
        list.map((item) => (item._id === job._id ? { ...item, isSaved: !item.isSaved } : item));
      setFeaturedJobs(updateList);
      setLatestJobs(updateList);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update saved job');
    }
  };

  const categoryCountMap = new Map(categories.map((c) => [c.name, c.count]));
  const categoryIcons = [Code2, Compass, TrendingUp, Globe, Briefcase, Users, DollarSign, Shield, Building2];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 py-20 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.14),_transparent_50%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100">
              Trusted by Top Tech & Enterprise Teams
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Find Your Next Career Opportunity Today
            </h1>
            <p className="mt-4 text-base text-blue-100 sm:text-lg">
              Explore curated roles across engineering, design, product, data, and finance. Connect
              directly with verified hiring teams.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-xl sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
                <Search className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Job title, skills, or company..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
              <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
                <MapPin className="h-5 w-5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, state, or Remote..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-primary rounded-xl px-6 py-3 text-sm font-semibold shadow-md"
              >
                Search Jobs
              </button>
            </form>

            {/* Quick Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-8 text-center">
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">10,000+</p>
                <p className="mt-1 text-xs text-blue-200 sm:text-sm">Active Professionals</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">500+</p>
                <p className="mt-1 text-xs text-blue-200 sm:text-sm">Verified Employers</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold sm:text-3xl">94%</p>
                <p className="mt-1 text-xs text-blue-200 sm:text-sm">Faster Interview Match</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Popular Job Categories</h2>
            <p className="mt-1 text-sm text-slate-600">
              Browse openings organized by domain and specialization.
            </p>
          </div>
          <Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {JOB_CATEGORIES.slice(0, 6).map((cat, idx) => {
            const Icon = categoryIcons[idx % categoryIcons.length];
            const count = categoryCountMap.get(cat) || 0;
            return (
              <Link
                key={cat}
                to={`/jobs?category=${encodeURIComponent(cat)}`}
                className="card group flex items-center justify-between p-5 transition hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-blue-600">{cat}</h3>
                    <p className="text-xs text-slate-500">
                      {count} {count === 1 ? 'open position' : 'open positions'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Handpicked Opportunities
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Featured Jobs</h2>
            </div>
            <Link to="/jobs?featured=true" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
              See all featured <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading featured roles..." />
          ) : featuredJobs.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredJobs.map((job) => (
                <JobCard key={job._id} job={job} onToggleSave={handleToggleSave} />
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-slate-500">No featured jobs available at the moment.</p>
          )}
        </div>
      </section>

      {/* Latest Job Listings */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Latest Job Listings</h2>
            <p className="mt-1 text-sm text-slate-600">
              Fresh roles approved by our curation team.
            </p>
          </div>
          <Link to="/jobs" className="btn-secondary">
            Explore All Jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading latest jobs..." />
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestJobs.map((job) => (
              <JobCard key={job._id} job={job} onToggleSave={handleToggleSave} />
            ))}
          </div>
        )}
      </section>

      {/* Companies Hiring */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Top Companies Hiring</h2>
            <p className="mt-2 text-sm text-slate-600">
              Discover teams actively growing across technology, cloud, and finance.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <div key={company._id} className="card flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-3.5">
                    {company.logo ? (
                      <img
                        src={getAssetUrl(company.logo)}
                        alt={company.companyName}
                        className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Building2 className="h-6 w-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900">{company.companyName}</h3>
                      <p className="text-xs text-slate-500">
                        {company.industry} • {company.location}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-sm text-slate-600">{company.description}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {company.openJobsCount || 0} Open Roles
                  </span>
                  <Link
                    to={`/jobs?companyId=${company._id}`}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    View Openings &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-blue-600 p-8 text-white shadow-lg">
            <h3 className="text-2xl font-bold">Looking for your dream role?</h3>
            <p className="mt-2 text-sm text-blue-100">
              Create your profile, upload your PDF resume once, and track every application in real
              time.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-blue-50">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-200" />
                One-click PDF resume applications
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-200" />
                Live shortlist & interview status updates
              </li>
            </ul>
            <Link
              to="/register"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Get Started as Job Seeker <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h3 className="text-2xl font-bold text-slate-900">Hiring top talent?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Build your company profile, publish verified vacancies, and review candidate resumes
              from one clean workspace.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Dedicated Recruiter & Applicant Pipeline
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                Instant PDF resume downloads & status actions
              </li>
            </ul>
            <Link to="/register" className="btn-primary mt-6">
              Start Hiring Today <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
