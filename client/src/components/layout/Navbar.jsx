import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  Github,
  LogOut,
  User as UserIcon,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Global Ctrl+K / Cmd+K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/repositories?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="h-20 bg-[#0A0E1A]/95 backdrop-blur-md border-b border-[#1B2338] sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8">
      {/* Left side: Mobile menu toggle + Global Command Search */}
      <div className="flex items-center gap-4 flex-1 max-w-2xl">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl text-[#94A3B8] hover:text-white hover:bg-[#131B2E] md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Search Pill Input matching Image 1 */}
        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-lg hidden sm:block">
          <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search repositories, ask questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-14 py-2.5 rounded-full bg-[#121826] border border-[#1E293B] text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/40 shadow-inner transition-all"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#1B2338] border border-[#2B3754] text-[10px] font-mono text-[#94A3B8]">
            <span>⌘</span>
            <span>K</span>
          </div>
        </form>
      </div>

      {/* Right Controls matching Image 1 */}
      <div className="flex items-center gap-4">
        {/* Notification Bell with Badge */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-full text-[#94A3B8] hover:text-white hover:bg-[#131B2E] relative transition-colors"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center ring-2 ring-[#0A0E1A]">
              3
            </span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#121826] border border-[#1E293B] shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-[#1E293B] mb-2 px-1">
                <span className="text-xs font-bold text-white">Notifications</span>
                <span className="text-[10px] text-purple-400 cursor-pointer">Mark all read</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2 rounded-xl bg-[#172033] border border-[#232F4A]">
                  <p className="font-semibold text-white text-[11px]">Repository Indexed</p>
                  <p className="text-[#94A3B8] text-[10px] mt-0.5">expressjs/cookie-parser is ready for RAG query.</p>
                </div>
                <div className="p-2 rounded-xl bg-[#0D1322] border border-[#1E293B]">
                  <p className="font-semibold text-white text-[11px]">Security Audit Completed</p>
                  <p className="text-[#94A3B8] text-[10px] mt-0.5">Found 0 critical vulnerabilities.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Pill / Profile Dropdown matching Image 1 */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full hover:bg-[#131B2E] transition-colors border border-transparent hover:border-[#1E293B]"
          >
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-xs font-bold text-white uppercase overflow-hidden border border-purple-400/30">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                (user?.name?.[0] || 'S')
              )}
            </div>
            <span className="text-xs font-semibold text-white hidden sm:inline-block">
              {user?.name || 'Sarah Chen'}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#121826] border border-[#1E293B] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-3 py-2 border-b border-[#1E293B] mb-1">
                <p className="text-xs font-bold text-white">{user?.name || 'Sarah Chen'}</p>
                <p className="text-[10px] text-[#64748B] truncate">{user?.email || 'sarah@devmind.ai'}</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#94A3B8] hover:text-white hover:bg-[#172033]"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Settings</span>
              </button>
              <a
                href="https://github.com/signup"
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#94A3B8] hover:text-white hover:bg-[#172033]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>Sign up on GitHub</span>
              </a>
              <div className="my-1 border-t border-[#1E293B]" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
