import React, { useState, useEffect } from 'react';
import {
  X,
  FolderGit2,
  Github,
  Link as LinkIcon,
  Search,
  Star,
  GitFork,
  Lock,
  Globe,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Skeleton } from '../ui/Skeleton';
import { repositoryApi } from '../../api/repositories';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

export const ImportRepositoryModal = ({ isOpen, onClose, onSuccess }) => {
  const { user, isGitHubConnected } = useAuthStore();
  const [tab, setTab] = useState('url'); // 'url' | 'github'
  const [repoUrl, setRepoUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // GitHub account repos state
  const [ghRepos, setGhRepos] = useState([]);
  const [ghSearch, setGhSearch] = useState('');
  const [isLoadingGhRepos, setIsLoadingGhRepos] = useState(false);
  const [ghError, setGhError] = useState(null);
  const [importingRepoId, setImportingRepoId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setGhError(null);
      if (tab === 'github' && isGitHubConnected) {
        loadGitHubRepos();
      }
    }
  }, [isOpen, tab, isGitHubConnected]);

  const loadGitHubRepos = async () => {
    setIsLoadingGhRepos(true);
    setGhError(null);
    try {
      const res = await repositoryApi.getGitHubRepositories();
      if (res.success && res.data?.repositories) {
        setGhRepos(res.data.repositories);
      }
    } catch (err) {
      setGhError(err.message || 'Failed to load repositories from GitHub');
    } finally {
      setIsLoadingGhRepos(false);
    }
  };

  const handleConnectGitHub = async () => {
    try {
      const res = await authApi.getGitHubAuthUrl();
      if (res.success && res.data?.url && !res.data.url.includes('mock_github_client_id')) {
        window.location.href = res.data.url;
      } else {
        window.open('https://github.com/signup', '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      window.open('https://github.com/signup', '_blank', 'noopener,noreferrer');
    }
  };

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    if (!repoUrl.trim()) {
      setError('Please enter a GitHub repository URL or owner/name.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await repositoryApi.importRepository({ repoUrl: repoUrl.trim() });
      if (res.success && res.data?.repository) {
        setRepoUrl('');
        onSuccess(res.data.repository);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to import repository. Please check URL and permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImportGhRepo = async (repo) => {
    setImportingRepoId(repo.githubRepoId);
    setGhError(null);

    try {
      const res = await repositoryApi.importRepository({
        repoUrl: repo.repoUrl,
        githubRepoId: repo.githubRepoId,
        owner: repo.owner,
        repo: repo.name,
      });

      if (res.success && res.data?.repository) {
        onSuccess(res.data.repository);
        onClose();
      }
    } catch (err) {
      setGhError(err.message || 'Failed to import repository');
    } finally {
      setImportingRepoId(null);
    }
  };

  if (!isOpen) return null;

  const filteredGhRepos = ghRepos.filter(
    (r) =>
      r.name.toLowerCase().includes(ghSearch.toLowerCase()) ||
      r.fullName.toLowerCase().includes(ghSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#151E30] border border-[#1E293B] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#1E293B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <FolderGit2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F8FAFC]">Import Repository</h2>
              <p className="text-xs text-[#94A3B8]">
                Add a repository to index code, run RAG queries and audits
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#1E293B] px-6 bg-[#0E1422]">
          <button
            onClick={() => setTab('url')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
              tab === 'url'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <LinkIcon className="h-3.5 w-3.5" />
            Public or Private URL
          </button>
          <button
            onClick={() => setTab('github')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
              tab === 'github'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Github className="h-3.5 w-3.5" />
            From Connected GitHub
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {tab === 'url' ? (
            /* Import by URL */
            <form onSubmit={handleUrlSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-xs text-red-400">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Input
                  label="GitHub Repository URL or Identifier"
                  placeholder="https://github.com/facebook/react or facebook/react"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  icon={Github}
                  helperText="Supports public repositories or private repositories authorized through your GitHub OAuth connection."
                  autoFocus
                />
              </div>

              <div className="p-4 rounded-xl bg-[#0E1422] border border-[#1E293B] space-y-2 text-xs text-[#94A3B8]">
                <h4 className="font-semibold text-slate-300">What happens after importing?</h4>
                <ul className="space-y-1 list-disc list-inside text-[11px] text-[#94A3B8]">
                  <li>DevMind AI fetches repository metadata and default branch file tree.</li>
                  <li>Source files (JS, TS, Python, Java, C++, etc.) are filtered and indexed.</li>
                  <li>Binary files, generated build artifacts, and vendor files are ignored.</li>
                </ul>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={isSubmitting}>
                  Import & Fetch Files
                </Button>
              </div>
            </form>
          ) : (
            /* From GitHub Account */
            <div className="space-y-4">
              {ghError && (
                <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-xs text-red-400">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{ghError}</span>
                </div>
              )}

              {!isGitHubConnected && !user?.githubUsername ? (
                /* Not connected state */
                <div className="p-8 text-center bg-[#0E1422] rounded-xl border border-[#1E293B] space-y-4">
                  <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
                    <Github className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F8FAFC]">
                      GitHub Account Not Connected
                    </h3>
                    <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1">
                      Link your GitHub account to directly list and import your personal and organization repositories with a single click.
                    </p>
                  </div>
                  <Button variant="primary" size="md" onClick={handleConnectGitHub}>
                    <Github className="h-4 w-4 mr-2" />
                    Connect GitHub Account
                  </Button>
                </div>
              ) : (
                /* Connected state with repos list */
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-3 top-3 text-[#94A3B8]" />
                    <input
                      type="text"
                      placeholder="Filter your GitHub repositories..."
                      value={ghSearch}
                      onChange={(e) => setGhSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0E1422] border border-[#1E293B] text-xs text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {isLoadingGhRepos ? (
                    <div className="space-y-2">
                      <Skeleton className="h-16 w-full rounded-lg" />
                      <Skeleton className="h-16 w-full rounded-lg" />
                      <Skeleton className="h-16 w-full rounded-lg" />
                    </div>
                  ) : filteredGhRepos.length > 0 ? (
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {filteredGhRepos.map((repo) => (
                        <div
                          key={repo.githubRepoId}
                          className="p-3.5 rounded-lg bg-[#0E1422] border border-[#1E293B] hover:border-slate-700 flex items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {repo.isPrivate ? (
                                <Lock className="h-3 w-3 text-amber-400 flex-shrink-0" />
                              ) : (
                                <Globe className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                              )}
                              <h4 className="text-xs font-semibold text-[#F8FAFC] truncate">
                                {repo.fullName}
                              </h4>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-[11px] text-[#94A3B8]">
                              <span>{repo.primaryLanguage}</span>
                              <span className="flex items-center gap-0.5">
                                <Star className="h-3 w-3 text-amber-400" />
                                {repo.stars}
                              </span>
                              <span className="flex items-center gap-0.5">
                                <GitFork className="h-3 w-3" />
                                {repo.forks}
                              </span>
                            </div>
                          </div>

                          <Button
                            size="sm"
                            variant="secondary"
                            isLoading={importingRepoId === repo.githubRepoId}
                            disabled={Boolean(importingRepoId)}
                            onClick={() => handleImportGhRepo(repo)}
                          >
                            Import
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-xs text-[#94A3B8]">
                      No repositories found matching your filter.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
