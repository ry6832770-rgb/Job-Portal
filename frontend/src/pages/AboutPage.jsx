import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Globe, ShieldCheck, Users, Zap } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      <section className="bg-blue-700 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold sm:text-5xl">About CareerBridge</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-blue-100 sm:text-lg">
            We are on a mission to make hiring transparent, merit-driven, and effortless for both
            ambitious professionals and growing teams.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Verified Listings',
              desc: 'Every job posting passes administrative moderation before going live, keeping spam and outdated roles off the board.',
            },
            {
              icon: Zap,
              title: 'Streamlined Applications',
              desc: 'Candidates upload their PDF resume once and track every stage—Pending, Reviewed, Shortlisted, and Accepted.',
            },
            {
              icon: Globe,
              title: 'Built for Modern Teams',
              desc: 'Whether remote-first startups or established enterprises, recruiters manage companies, roles, and applicants seamlessly.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="card p-8">
            <div className="flex items-center gap-3 text-blue-600">
              <Users className="h-6 w-6" />
              <h3 className="text-xl font-bold text-slate-900">For Job Seekers</h3>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                Create a rich professional profile with skills, bio, and default PDF resume.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                Filter openings by salary range, location, experience level, and work mode.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                Bookmark favorites and monitor application decisions in real time.
              </li>
            </ul>
          </div>

          <div className="card p-8">
            <div className="flex items-center gap-3 text-blue-600">
              <Award className="h-6 w-6" />
              <h3 className="text-xl font-bold text-slate-900">For Recruiters</h3>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                Showcase your employer brand with a custom company profile and logo.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                Publish, edit, and manage open roles from an intuitive dashboard.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                Review candidate profiles, download PDF resumes, and update hiring statuses.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 rounded-2xl bg-white p-8 text-center shadow-sm border border-slate-200">
          <h3 className="text-2xl font-bold text-slate-900">Ready to take the next step?</h3>
          <p className="mt-2 text-sm text-slate-600">
            Join CareerBridge today as a candidate or hiring partner.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/jobs" className="btn-primary">
              Browse Open Jobs
            </Link>
            <Link to="/contact" className="btn-secondary">
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
