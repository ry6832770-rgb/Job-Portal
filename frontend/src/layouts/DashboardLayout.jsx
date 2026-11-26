import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  FileText,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getMenuItems = () => {
    if (user?.role === 'admin') {
      return [
        { to: '/dashboard/admin', label: 'Admin Dashboard', icon: ShieldCheck },
        { to: '/jobs', label: 'Public Job Board', icon: Briefcase },
        { to: '/profile', label: 'My Profile', icon: User },
      ];
    }

    if (user?.role === 'recruiter') {
      return [
        { to: '/dashboard/recruiter', label: 'Recruiter Overview', icon: LayoutDashboard },
        { to: '/post-job', label: 'Post a New Job', icon: PlusCircle },
        { to: '/jobs', label: 'Browse All Jobs', icon: Briefcase },
        { to: '/profile', label: 'My Profile', icon: User },
      ];
    }

    return [
      { to: '/dashboard/seeker', label: 'Seeker Dashboard', icon: LayoutDashboard },
      { to: '/jobs', label: 'Find Jobs', icon: Briefcase },
      { to: '/my-applications', label: 'My Applications', icon: FileText },
      { to: '/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
      { to: '/profile', label: 'Profile & Resume', icon: User },
    ];
  };

  const menuItems = getMenuItems();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="card sticky top-24 p-4">
            <div className="mb-4 border-b border-slate-100 pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {user?.role} Workspace
              </p>
              <p className="mt-1 truncate text-sm font-bold text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <nav className="space-y-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={linkClass}>
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Mobile Sidebar Toggle & Drawer */}
        <div className="flex-1 min-w-0">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Menu className="h-4 w-4" />
              Workspace Menu
            </button>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
              {user?.role}
            </span>
          </div>

          {sidebarOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div
                className="fixed inset-0 bg-slate-900/40"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="relative z-10 w-72 bg-white p-5 shadow-xl">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      {user?.role} Menu
                    </p>
                    <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-1.5">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={linkClass}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </NavLink>
                    );
                  })}
                </nav>
              </div>
            </div>
          )}

          <Outlet />
        </div>
      </div>
    </div>
  );
}
