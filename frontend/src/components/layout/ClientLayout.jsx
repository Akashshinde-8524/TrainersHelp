import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { clientApi } from '../../api/clientApi';
import { resolveAssetUrl } from '../../utils/formatters';
import { Dropdown } from '../common/Dropdown';
import { ThemeToggle } from '../common/ThemeToggle';
import {
  Bell,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  Dumbbell,
  ExternalLink,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    label: 'Daily Routine',
    items: [
      { name: 'Athlete Home', path: '/client/dashboard', icon: Home },
      { name: 'Progress', path: '/client/progress', icon: TrendingUp },
      { name: 'Nutrition Hub', path: '/client/diet', icon: UtensilsCrossed },
    ],
  },
  {
    label: 'Tools & Coaching',
    items: [
      { name: 'Calculators', path: '/client/calculators', icon: Calculator },
      { name: 'Find Trainers', path: '/client/trainers', icon: Compass },
    ],
  },
  {
    label: 'Account',
    items: [
      { name: 'Profile', path: '/client/profile', icon: User },
    ],
  },
];

const MOBILE_BOTTOM_TABS = [
  { name: 'Home', path: '/client/dashboard', icon: Home },
  { name: 'Progress', path: '/client/progress', icon: TrendingUp },
  { name: 'Nutrition', path: '/client/diet', icon: UtensilsCrossed },
  { name: 'Calc', path: '/client/calculators', icon: Calculator },
  { name: 'Profile', path: '/client/profile', icon: User },
];

export function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [pendingTasks, setPendingTasks] = useState([]);

  useEffect(() => {
    let active = true;
    clientApi
      .getDashboard()
      .then((res) => {
        if (!active || !res.success || !res.data?.todayTasks) return;
        setPendingTasks(res.data.todayTasks.filter((t) => !t.completedToday));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/client/login');
  };

  const avatarSrc =
    resolveAssetUrl(user?.avatarUrl) ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100';

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text flex flex-col md:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden md:flex flex-col ${
          isSidebarCollapsed ? 'w-[76px] p-3' : 'w-64 p-5'
        } bg-dark-secondary border-r border-dark-border shrink-0 justify-between md:sticky md:top-0 md:h-screen md:overflow-y-auto transition-all duration-200 z-40`}
      >
        <div>
          <div
            className={`flex items-center gap-2.5 mb-7 px-1 cursor-pointer ${
              isSidebarCollapsed ? 'justify-center' : ''
            }`}
            onClick={() => navigate('/client/dashboard')}
          >
            <div className="w-9 h-9 rounded-xl bg-lime flex items-center justify-center text-lime-fg font-extrabold shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden">
                <span className="font-display font-extrabold text-base tracking-tight block truncate">
                  TRAINERS<span className="text-lime">HELP</span>
                </span>
                <span className="text-[10px] text-dark-muted uppercase font-semibold tracking-widest block -mt-0.5">
                  Athlete Portal
                </span>
              </div>
            )}
          </div>

          <nav className="space-y-5" aria-label="Client sidebar navigation">
            {NAV_SECTIONS.map((section) => (
              <div key={section.label} className="space-y-1">
                {!isSidebarCollapsed && (
                  <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-dark-muted">
                    {section.label}
                  </p>
                )}
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      title={item.name}
                      className={({ isActive }) =>
                        `flex items-center gap-3 ${
                          isSidebarCollapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
                        } rounded-xl text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-lime-dim text-lime border border-lime/25 font-semibold'
                            : 'text-dark-muted hover:text-dark-text hover:bg-dark-tint border border-transparent'
                        }`
                      }
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0" />
                      {!isSidebarCollapsed && <span className="truncate">{item.name}</span>}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-dark-border space-y-2">
          <Link
            to="/"
            title="Public Homepage"
            className={`flex items-center ${
              isSidebarCollapsed ? 'justify-center px-2' : 'px-3'
            } gap-2.5 py-2 rounded-xl text-xs font-medium text-dark-muted hover:text-dark-text hover:bg-dark-tint transition-colors`}
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {!isSidebarCollapsed && <span>Public Homepage</span>}
          </Link>

          <div
            onClick={() => navigate('/client/profile')}
            className={`flex items-center gap-2.5 ${
              isSidebarCollapsed ? 'justify-center px-1' : 'px-2.5'
            } py-2 rounded-xl cursor-pointer hover:bg-dark-tint transition-colors group`}
            title="Go to Athlete Profile"
          >
            <img
              src={avatarSrc}
              alt={user?.fullName}
              className="w-9 h-9 rounded-full object-cover border border-dark-border group-hover:border-lime transition-colors shrink-0"
            />
            {!isSidebarCollapsed && (
              <div className="overflow-hidden">
                <p className="text-xs font-semibold truncate text-dark-text group-hover:text-lime transition-colors">
                  {user?.fullName}
                </p>
                <p className="text-[11px] text-dark-muted truncate">Athlete Profile</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className={`w-full flex items-center ${
              isSidebarCollapsed ? 'justify-center px-2' : 'px-3'
            } gap-2.5 py-2 rounded-xl text-xs font-semibold text-accent-red hover:bg-accent-redDim transition-colors`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Sticky Top Header */}
        <header className="flex items-center justify-between px-4 md:px-8 py-3.5 border-b border-dark-border bg-dark-bg/95 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 768) {
                  setMobileMenuOpen(true);
                } else {
                  setIsSidebarCollapsed((prev) => !prev);
                }
              }}
              className="p-2 rounded-xl bg-dark-surface border border-dark-border text-dark-muted hover:text-dark-text hover:border-lime/40 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              <Menu className="w-4 h-4 md:hidden" />
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 hidden md:block" />
              ) : (
                <PanelLeftClose className="w-4 h-4 hidden md:block" />
              )}
            </button>

            <div className="min-w-0">
              <p className="text-sm font-display font-bold text-dark-text truncate">
                Hi, {user?.fullName?.split(' ')[0] || 'Athlete'}
              </p>
              <p className="text-[11px] text-dark-muted truncate">Athlete Training Companion</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            {/* Real Actionable Task Reminders Dropdown */}
            <Dropdown
              widthClass="w-72"
              trigger={
                <button
                  type="button"
                  aria-label="Daily task notifications"
                  className="relative p-2 rounded-xl bg-dark-surface border border-dark-border text-dark-muted hover:text-dark-text hover:border-lime/40 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {pendingTasks.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-lime" />
                  )}
                </button>
              }
            >
              {({ close }) => (
                <div className="p-2 space-y-1.5">
                  <div className="px-2 py-1 border-b border-dark-border flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-dark-muted">
                      Today&apos;s Checklist
                    </span>
                    <span className="text-[10px] font-semibold text-lime tabular-nums">
                      {pendingTasks.length} Remaining
                    </span>
                  </div>
                  {pendingTasks.length === 0 ? (
                    <div className="px-2.5 py-3 flex items-center gap-2 text-xs text-dark-muted">
                      <CheckCircle2 size={15} className="text-lime shrink-0" />
                      <span>All scheduled tasks for today are completed.</span>
                    </div>
                  ) : (
                    pendingTasks.slice(0, 5).map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => {
                          close();
                          navigate('/client/dashboard');
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs hover:bg-dark-tint transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Clock size={14} className="text-lime shrink-0" />
                          <span className="font-semibold text-dark-text truncate">{task.title}</span>
                        </div>
                        <span className="text-[10px] text-dark-muted uppercase shrink-0">
                          {task.category}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </Dropdown>

            <img
              src={avatarSrc}
              alt={user?.fullName}
              onClick={() => navigate('/client/profile')}
              className="w-9 h-9 rounded-full object-cover border border-dark-border cursor-pointer hover:border-lime transition-colors"
              title="View Profile"
            />
          </div>
        </header>

        {/* Dynamic Nested Content (extra bottom padding on mobile for bottom nav) */}
        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-dark-secondary/95 backdrop-blur-md border-t border-dark-border px-1.5 py-1.5 grid grid-cols-5 gap-1"
      >
        {MOBILE_BOTTOM_TABS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'text-lime bg-lime-dim'
                    : 'text-dark-muted hover:text-dark-text'
                }`
              }
            >
              <Icon className="w-[18px] h-[18px] mb-0.5" />
              <span className="truncate max-w-full">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Mobile Drawer Overlay (Full menu incl. Find Trainers & Sign Out) */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative w-72 max-w-[82vw] bg-dark-secondary border-r border-dark-border p-5 flex flex-col justify-between h-full z-10 shadow-elevated">
            <div>
              <div className="flex items-center justify-between mb-7">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-lime flex items-center justify-center text-lime-fg font-extrabold">
                    <Dumbbell className="w-5 h-5" />
                  </div>
                  <span className="font-display font-extrabold text-base tracking-tight">
                    TRAINERS<span className="text-lime">HELP</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg bg-dark-surface text-dark-muted hover:text-dark-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-4">
                {NAV_SECTIONS.map((section) => (
                  <div key={section.label} className="space-y-1">
                    <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-dark-muted">
                      {section.label}
                    </p>
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          onClick={() => setMobileMenuOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-lime-dim text-lime border border-lime/25 font-semibold'
                                : 'text-dark-muted hover:text-dark-text hover:bg-dark-tint'
                            }`
                          }
                        >
                          <Icon className="w-[18px] h-[18px] shrink-0" />
                          <span>{item.name}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                ))}
              </nav>
            </div>

            <div className="pt-4 border-t border-dark-border space-y-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-dark-muted hover:text-dark-text hover:bg-dark-tint"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Public Homepage</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-accent-red hover:bg-accent-redDim"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
