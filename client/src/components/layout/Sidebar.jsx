import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderGit2,
  BotMessageSquare,
  ShieldCheck,
  FileCode2,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  Github,
  ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { BrandLogo } from '../ui/BrandLogo';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Repositories', path: '/repositories', icon: FolderGit2 },
  { name: 'AI Chat', path: '/chat', icon: BotMessageSquare },
  { name: 'Code Review', path: '/review', icon: ShieldCheck },
  { name: 'Documentation', path: '/docs', icon: FileCode2 },
  { name: 'Analytics', path: '/dashboard#analytics', icon: BarChart3 },
  { name: 'Settings', path: '/settings', icon: Settings },
  { name: 'Support', path: 'mailto:support@devmind.ai', icon: HelpCircle, isExternal: true },
];

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, isGitHubConnected, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0A0E1A] border-r border-[#1B2338] flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-5 border-b border-[#1B2338]">
        <NavLink to="/dashboard" className="flex items-center gap-3 group">
          <BrandLogo className="h-9 w-9 shadow-lg shadow-purple-500/20 border-purple-500/40" />
          <div className="flex flex-col">
            <span className="font-bold text-lg tracking-tight text-white flex items-center">
              DevMind <span className="text-[#8B5CF6] ml-1">AI</span>
            </span>
            <span className="text-[10px] text-[#64748B] tracking-wider uppercase font-medium">
              Code. Understand. Innovate.
            </span>
          </div>
        </NavLink>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;

          if (item.isExternal) {
            return (
              <a
                key={item.name}
                href={item.path}
                className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-[#131B2E] transition-all group"
              >
                <Icon className="h-4 w-4 text-[#64748B] group-hover:text-purple-400 transition-colors" />
                <span>{item.name}</span>
              </a>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen && setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-lg shadow-purple-600/30'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[#131B2E]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-white' : 'text-[#64748B] group-hover:text-purple-400'
                    }`}
                  />
                  <span>{item.name}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Connect GitHub Card */}
      {!isGitHubConnected && (
        <div className="px-3 pb-3">
          <div className="p-4 rounded-2xl bg-gradient-to-b from-[#12192C] to-[#0D1322] border border-[#1E293B] text-center shadow-lg relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none" />
            <div className="h-10 w-10 mx-auto rounded-full bg-[#1A233A] border border-[#2B3754] flex items-center justify-center text-white mb-2.5 shadow-inner">
              <Github className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-white mb-1">Connect GitHub</h4>
            <p className="text-[11px] text-[#94A3B8] leading-snug mb-3">
              Import your repositories and unlock the full potential of DevMind AI.
            </p>
            <a
              href="https://github.com/signup"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white text-xs font-semibold shadow-md shadow-purple-500/25 transition-all"
            >
              <span>Connect GitHub</span>
              <ArrowRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}

      {/* User Footer Profile */}
      <div className="p-3 border-t border-[#1B2338] bg-[#070A14]">
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-[#131B2E] transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-xs font-bold text-white uppercase overflow-hidden border border-purple-400/30">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                (user?.name?.[0] || 'S')
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-white truncate">
                {user?.name || 'Sarah Chen'}
              </span>
              <span className="text-[10px] text-[#64748B] truncate">
                {user?.role || 'Pro Developer'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 rounded-lg text-[#64748B] hover:text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
