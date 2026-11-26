import { Link } from 'react-router-dom';
import { Briefcase, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold">
                Career<span className="text-blue-400">Bridge</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Connecting ambitious professionals with forward-thinking companies through transparent,
              streamlined hiring.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">For Job Seekers</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-blue-400">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link to="/my-applications" className="hover:text-blue-400">
                  Track Applications
                </Link>
              </li>
              <li>
                <Link to="/saved-jobs" className="hover:text-blue-400">
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-blue-400">
                  Resume & Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">For Employers</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/post-job" className="hover:text-blue-400">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link to="/dashboard/recruiter" className="hover:text-blue-400">
                  Recruiter Dashboard
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blue-400">
                  Why CareerBridge
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-400">
                  Contact Sales
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-blue-400" />
                500 Market St, San Francisco, CA
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-blue-400" />
                support@careerbridge.dev
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-blue-400" />
                +1 (800) 555-0199
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CareerBridge Job Portal. Built with the MERN Stack.</p>
          <div className="flex gap-5">
            <Link to="/about" className="hover:text-slate-300">
              About
            </Link>
            <Link to="/contact" className="hover:text-slate-300">
              Support
            </Link>
            <Link to="/jobs" className="hover:text-slate-300">
              Jobs Directory
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
