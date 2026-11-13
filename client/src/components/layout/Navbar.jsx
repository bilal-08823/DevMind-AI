import React from 'react';
import { Menu, Github, Bell, ExternalLink } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../ui/Badge';
import { BrandLogo } from '../ui/BrandLogo';

export const Navbar = ({ onMenuClick }) => {
  const { user, isGitHubConnected } = useAuthStore();

  return (
    <header className="h-16 bg-[#0B1020]/90 backdrop-blur-md border-b border-[#1E293B] sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8">
      {/* Mobile Menu Button */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#151E30] md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-[#94A3B8]">
          <BrandLogo className="h-5 w-5 rounded-md shadow-none border-cyan-500/20" />
          <span className="font-medium text-[#F8FAFC]">DevMind AI</span>
          <span>/</span>
          <span>Code Intelligence Console</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* GitHub Connection Badge */}
        {isGitHubConnected || user?.githubUsername ? (
          <Badge variant="success" size="sm" className="hidden sm:inline-flex items-center gap-1.5 py-1">
            <Github className="h-3 w-3" />
            <span>@{user.githubUsername || 'connected'}</span>
          </Badge>
        ) : (
          <a
            href="https://github.com/signup"
            target="_blank"
            rel="noopener noreferrer"
            title="Sign up for GitHub"
          >
            <Badge variant="warning" size="sm" className="hidden sm:inline-flex items-center gap-1.5 py-1 hover:border-yellow-500/50 cursor-pointer">
              <Github className="h-3 w-3" />
              <span>Sign up for GitHub</span>
            </Badge>
          </a>
        )}

        {/* GitHub Sign Up Button */}
        <a
          href="https://github.com/signup"
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#151E30] transition-colors"
          title="Sign up for GitHub"
        >
          <Github className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
};
