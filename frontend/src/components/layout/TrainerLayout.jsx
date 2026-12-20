import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { trainerApi } from '../../api/trainerApi';
import { resolveAssetUrl } from '../../utils/formatters';
import { Dropdown } from '../common/Dropdown';
import { ThemeToggle } from '../common/ThemeToggle';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Dumbbell,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    label: 'Coaching',
    items: [
      { name: 'Command Center', path: '/trainer/dashboard', icon: LayoutDashboard },
      { name: 'Client Directory', path: '/trainer/clients', icon: Users },
    ],
  },
  {
    label: 'Programming',
    items: [
      { name: 'Diet & Macros', path: '/trainer/diet-manager', icon: UtensilsCrossed },
    ],
  },
  {
    label: 'Account',
    items: [
      { name: 'Trainer Profile', path: '/trainer/profile', icon: UserCircle },
    ],
  },
];

export function TrainerLayout() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [attentionClients, setAttentionClients] = useState([]);

  useEffect(() => {
    let active = true;
    trainerApi
      .getDashboard()
      .then((res) => {
        if (!active || !res.success || !res.data?.clients) return;
        const flagged = res.data.clients.filter((c) => (c.weeklyConsistency ?? 100) < 60);
        setAttentionClients(flagged);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/trainer/login');
  };

  const avatarSrc =
    resolveAssetUrl(user?.avatarUrl) ||
    'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=100';

  return (
    <div className="min-h-screen bg-dark-bg text-dark-text flex flex-col md:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden md:flex flex-col ${
          isSidebarCollapsed ? 'w-[76px] p-3' : 'w-64 p-5'
        } bg-dark-secondary border-r border-dark-border shrink-0 justify-between md:sticky md:top-0 md:h-screen md:overflow-y-auto transition-all duration-200 z-40`}
      >
        <div>
          {/* Brand Logo */}
          <div
            className={`flex items-center gap-2.5 mb-7 px-1 cursor-pointer ${
              isSidebarCollapsed ? 'justify-center' : ''
            }`}
            onClick={() => navigate('/trainer/dashboard')}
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
                  Trainer Cockpit
                </span>
              </div>
            )}
          </div>

          {/* Grouped Nav Links */}
          <nav className="space-y-5" aria-label="Trainer sidebar navigation">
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

        {/* Footer Utilities & Profile */}
        <div className="pt-4 border-t border-dark-border space-y-2">
          <Link
            to="/"
            title="View public site"
            className={`flex items-center ${
              isSidebarCollapsed ? 'justify-center px-2' : 'px-3'
            } gap-2.5 py-2 rounded-xl text-xs font-medium text-dark-muted hover:text-dark-text hover:bg-dark-tint transition-colors`}
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {!isSidebarCollapsed && <span>Public Homepage</span>}
          </Link>

          <div
            onClick={() => navigate('/trainer/profile')}
            className={`flex items-center gap-2.5 ${
              isSidebarCollapsed ? 'justify-center px-1' : 'px-2.5'
            } py-2 rounded-xl cursor-pointer hover:bg-dark-tint transition-colors group`}
            title="Go to Trainer Profile"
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
                <p className="text-[11px] text-dark-muted truncate">Coach Profile</p>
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
                Coach {user?.fullName}
              </p>
              <p className="text-[11px] text-dark-muted truncate">
                Trainer Command Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            {/* Actionable Alerts Dropdown */}
            <Dropdown
              widthClass="w-72"
              trigger={
                <button
                  type="button"
                  aria-label="Client attention alerts"
                  className="relative p-2 rounded-xl bg-dark-surface border border-dark-border text-dark-muted hover:text-dark-text hover:border-lime/40 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {attentionClients.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-orange" />
                  )}
                </button>
              }
            >
              {({ close }) => (
                <div className="p-2 space-y-1.5">
                  <div className="px-2 py-1 border-b border-dark-border flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-dark-muted">
                      Coaching Alerts
                    </span>
                    <span className="text-[10px] font-semibold text-accent-orange tabular-nums">
                      {attentionClients.length} Flagged
                    </span>
                  </div>
                  {attentionClients.length === 0 ? (
                    <div className="px-2.5 py-3 flex items-center gap-2 text-xs text-dark-muted">
                      <CheckCircle2 size={15} className="text-lime shrink-0" />
                      <span>All active clients are at or above 60% weekly consistency.</span>
                    </div>
                  ) : (
                    attentionClients.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          close();
                          navigate(`/trainer/clients/${c.id}`);
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs hover:bg-dark-tint transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <AlertTriangle size={14} className="text-accent-orange shrink-0" />
                          <span className="font-semibold text-dark-text truncate">{c.fullName}</span>
                        </div>
                        <span className="text-accent-orange font-bold tabular-nums shrink-0">
                          {c.weeklyConsistency}%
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
              onClick={() => navigate('/trainer/profile')}
              className="w-9 h-9 rounded-full object-cover border border-dark-border cursor-pointer hover:border-lime transition-colors"
              title="View Trainer Profile"
            />
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer Overlay */}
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
              <div
                onClick={() => {
                  navigate('/trainer/profile');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2.5 px-2 py-2 rounded-xl cursor-pointer hover:bg-dark-tint"
              >
                <img
                  src={avatarSrc}
                  alt={user?.fullName}
                  className="w-9 h-9 rounded-full object-cover border border-dark-border"
                />
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold truncate text-dark-text">{user?.fullName}</p>
                  <p className="text-[11px] text-dark-muted truncate">Coach Profile</p>
                </div>
              </div>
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
