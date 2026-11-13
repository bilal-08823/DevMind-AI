import React, { useState } from 'react';
import { Settings, User, Key, Github, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { authApi } from '../api/auth';

export const SettingsPage = () => {
  const { user, isGitHubConnected } = useAuthStore();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const handleConnectGitHub = async () => {
    setIsConnecting(true);
    setError(null);
    try {
      const res = await authApi.getGitHubAuthUrl();
      if (res.success && res.data?.url && !res.data.url.includes('mock_github_client_id')) {
        window.location.href = res.data.url;
      } else {
        window.open('https://github.com/signup', '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      window.open('https://github.com/signup', '_blank', 'noopener,noreferrer');
    } finally {
      setIsConnecting(false);
    }
  };

  const isConnected = Boolean(isGitHubConnected || user?.githubUsername);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC]">Settings</h1>
        <p className="text-xs text-[#94A3B8]">Manage your profile, integrations, and preferences</p>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-xs text-red-400">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>User Profile</CardTitle>
              <p className="text-xs text-[#94A3B8]">Your personal account details</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <div className="flex items-center gap-4 pb-4 border-b border-[#1E293B]">
            <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-lg font-bold text-white uppercase overflow-hidden border border-slate-700">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                (user?.name?.[0] || 'U')
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F8FAFC]">{user?.name || 'Developer'}</h3>
              <p className="text-xs text-[#94A3B8]">{user?.email}</p>
              {user?.githubUsername && (
                <div className="inline-flex items-center gap-1.5 mt-1 text-[11px] text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Linked with @{user.githubUsername}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-[#94A3B8] font-semibold uppercase">Full Name</label>
              <p className="text-sm font-medium text-[#F8FAFC] mt-1">{user?.name || 'Developer'}</p>
            </div>
            <div>
              <label className="text-xs text-[#94A3B8] font-semibold uppercase">Email Address</label>
              <p className="text-sm font-medium text-[#F8FAFC] mt-1">{user?.email || 'dev@example.com'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* GitHub Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Github className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>GitHub Integration</CardTitle>
              <p className="text-xs text-[#94A3B8]">Manage connected repositories and OAuth permissions</p>
            </div>
          </div>
          <Badge variant={isConnected ? 'success' : 'default'}>
            {isConnected ? 'Connected' : 'Not Connected'}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Connecting your GitHub account allows DevMind AI to securely read repository metadata and source files for embedding generation and automated code reviews. Tokens are encrypted using AES-256-GCM and never exposed to the browser.
          </p>

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant={isConnected ? 'outline' : 'primary'}
              size="md"
              onClick={handleConnectGitHub}
              isLoading={isConnecting}
            >
              <Github className="h-4 w-4 mr-2" />
              {isConnected ? 'Reconnect GitHub Account' : 'Connect GitHub Account'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
