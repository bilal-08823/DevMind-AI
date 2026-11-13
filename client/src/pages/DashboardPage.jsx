import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  FileCode2,
  BotMessageSquare,
  ShieldCheck,
  Plus,
  ArrowRight,
  GitBranch,
  Layers,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { BrandLogo } from '../components/ui/BrandLogo';
import apiClient from '../api/client';
import { ImportRepositoryModal } from '../components/repositories/ImportRepositoryModal';

export const DashboardPage = () => {
  const { user } = useAuthStore();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [stats, setStats] = useState({
    totalRepositories: 0,
    indexedRepositories: 0,
    totalFiles: 0,
    questionsAsked: 0,
  });
  const [recentRepos, setRecentRepos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      // Attempt to fetch actual repositories from backend
      const res = await apiClient.get('/repositories').catch(() => null);
      if (res && res.data) {
        const repos = res.data.repositories || [];
        setRecentRepos(repos.slice(0, 5));
        setStats({
          totalRepositories: repos.length,
          indexedRepositories: repos.filter((r) => r.status === 'indexed').length,
          totalFiles: repos.reduce((acc, r) => acc + (r.totalFiles || 0), 0),
          questionsAsked: res.data.totalQuestions || 0,
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-[#151E30] via-[#172238] to-[#121B2C] border border-[#1E293B] shadow-lg">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-cyan-400 font-medium">
            <BrandLogo className="h-4 w-4 rounded-sm" />
            <span>Developer Intelligence Hub</span>
          </div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">
            Welcome back, {user?.name || 'Developer'}
          </h1>
          <p className="text-xs text-[#94A3B8]">
            Index codebases, run AI queries, detect security gaps and generate documentation.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          className="shadow-lg shadow-indigo-500/20"
          onClick={() => setIsImportModalOpen(true)}
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Import Repository
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <Card hoverEffect>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Total Repositories</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <span className="text-2xl font-bold text-[#F8FAFC]">{stats.totalRepositories}</span>
            )}
            <p className="text-[11px] text-[#94A3B8] mt-1">Connected GitHub repositories</p>
          </div>
        </Card>

        {/* Metric 2 */}
        <Card hoverEffect>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Indexed Repositories</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <span className="text-2xl font-bold text-[#F8FAFC]">{stats.indexedRepositories}</span>
            )}
            <p className="text-[11px] text-[#94A3B8] mt-1">Ready for Vector RAG queries</p>
          </div>
        </Card>

        {/* Metric 3 */}
        <Card hoverEffect>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Files Analyzed</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <FileCode2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <span className="text-2xl font-bold text-[#F8FAFC]">{stats.totalFiles}</span>
            )}
            <p className="text-[11px] text-[#94A3B8] mt-1">Chunked & embedded source files</p>
          </div>
        </Card>

        {/* Metric 4 */}
        <Card hoverEffect>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">AI Questions Asked</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <BotMessageSquare className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <span className="text-2xl font-bold text-[#F8FAFC]">{stats.questionsAsked}</span>
            )}
            <p className="text-[11px] text-[#94A3B8] mt-1">Grounded RAG answers generated</p>
          </div>
        </Card>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Repositories */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#F8FAFC]">Connected Repositories</h2>
            <Link to="/repositories" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1">
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          ) : recentRepos.length > 0 ? (
            <div className="space-y-3">
              {recentRepos.map((repo) => (
                <div
                  key={repo.id || repo._id}
                  className="p-4 rounded-xl bg-[#151E30] border border-[#1E293B] hover:border-slate-700 transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-10 w-10 rounded-lg bg-[#0E1422] border border-[#1E293B] flex items-center justify-center text-indigo-400 flex-shrink-0">
                      <FolderGit2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-[#F8FAFC] truncate">
                        {repo.fullName || repo.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[#94A3B8]">
                        <span className="flex items-center gap-1">
                          <GitBranch className="h-3 w-3" />
                          {repo.defaultBranch || 'main'}
                        </span>
                        <span>•</span>
                        <span>{repo.primaryLanguage || 'Code'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        repo.status === 'indexed'
                          ? 'success'
                          : repo.status === 'indexing'
                          ? 'warning'
                          : 'default'
                      }
                      size="sm"
                    >
                      {repo.status}
                    </Badge>
                    <Link to={`/chat?repo=${repo.id || repo._id}`}>
                      <Button variant="ghost" size="sm">
                        Chat
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="p-10 rounded-2xl bg-[#151E30] border border-dashed border-[#1E293B] text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#0E1422] border border-[#1E293B] flex items-center justify-center text-indigo-400 mx-auto">
                <FolderGit2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">No repositories imported yet</h3>
                <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1">
                  Connect your GitHub account or specify a repository to index code and start asking AI questions.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsImportModalOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Import Your First Repository
              </Button>
            </div>
          )}
        </div>

        {/* Quick Start / AI Activity */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-[#F8FAFC]">Quick Actions</h2>

          <Card className="space-y-3">
            <Link
              to="/chat"
              className="p-3.5 rounded-lg bg-[#0E1422] hover:bg-[#121B2C] border border-[#1E293B] flex items-center gap-3 transition-colors group block"
            >
              <div className="p-2 rounded-md bg-indigo-500/10 text-indigo-400 group-hover:scale-105 transition-transform">
                <BotMessageSquare className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-semibold text-[#F8FAFC]">Codebase Q&A</h4>
                <p className="text-[11px] text-[#94A3B8]">Ask architectural questions</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-indigo-400" />
            </Link>

            <Link
              to="/review"
              className="p-3.5 rounded-lg bg-[#0E1422] hover:bg-[#121B2C] border border-[#1E293B] flex items-center gap-3 transition-colors group block"
            >
              <div className="p-2 rounded-md bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition-transform">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-semibold text-[#F8FAFC]">Code Review</h4>
                <p className="text-[11px] text-[#94A3B8]">Audit security & best practices</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-emerald-400" />
            </Link>

            <Link
              to="/docs"
              className="p-3.5 rounded-lg bg-[#0E1422] hover:bg-[#121B2C] border border-[#1E293B] flex items-center gap-3 transition-colors group block"
            >
              <div className="p-2 rounded-md bg-purple-500/10 text-purple-400 group-hover:scale-105 transition-transform">
                <FileCode2 className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-semibold text-[#F8FAFC]">Generate Docs</h4>
                <p className="text-[11px] text-[#94A3B8]">Create README and API references</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-purple-400" />
            </Link>
          </Card>
        </div>
      </div>

      <ImportRepositoryModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => fetchDashboardData()}
      />
    </div>
  );
};
