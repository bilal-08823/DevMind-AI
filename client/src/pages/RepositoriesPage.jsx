import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  Search,
  GitBranch,
  FileCode2,
  Layers,
  Trash2,
  ExternalLink,
  BotMessageSquare,
  ShieldCheck,
  FileText,
  AlertCircle,
  RefreshCw,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { ImportRepositoryModal } from '../components/repositories/ImportRepositoryModal';

export const RepositoriesPage = () => {
  const [repositories, setRepositories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // '' | 'indexed' | 'indexing' | 'pending' | 'failed'

  // Modal & Deletion states
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [deletingRepoId, setDeletingRepoId] = useState(null);

  const fetchRepositories = async (page = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await repositoryApi.getRepositories({
        page,
        limit: pagination.limit,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      });

      if (res.success && res.data) {
        setRepositories(res.data.repositories || []);
        setPagination(res.data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
      }
    } catch (err) {
      setError(err.message || 'Failed to load repositories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRepositories(1);
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRepositories(1);
  };

  const handleDelete = async (repoId, repoName) => {
    if (!window.confirm(`Are you sure you want to delete "${repoName}" and all its indexed files, chunks, and sessions?`)) {
      return;
    }

    setDeletingRepoId(repoId);
    try {
      const res = await repositoryApi.deleteRepository(repoId);
      if (res.success) {
        setRepositories((prev) => prev.filter((r) => (r.id || r._id) !== repoId));
        setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
      }
    } catch (err) {
      alert(err.message || 'Failed to delete repository');
    } finally {
      setDeletingRepoId(null);
    }
  };

  const handleImportSuccess = (newRepo) => {
    fetchRepositories(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">Repositories</h1>
          <p className="text-xs text-[#94A3B8]">
            Manage, sync, inspect file trees, and index your GitHub codebases
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsImportModalOpen(true)}
          className="shadow-lg shadow-indigo-500/20"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Import Repository
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search form */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 absolute left-3.5 top-3 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search repositories by name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#151E30] border border-[#1E293B] text-xs text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </form>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#151E30] border border-[#1E293B] rounded-lg overflow-x-auto">
          {[
            { id: '', label: 'All' },
            { id: 'indexed', label: 'Indexed' },
            { id: 'indexing', label: 'Indexing' },
            { id: 'pending', label: 'Pending' },
            { id: 'failed', label: 'Failed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-between text-xs text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => fetchRepositories(1)}>
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Retry
          </Button>
        </div>
      )}

      {/* Main List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="space-y-4">
              <Skeleton className="h-6 w-3/4 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <div className="flex gap-2 pt-4">
                <Skeleton className="h-8 flex-1 rounded-md" />
                <Skeleton className="h-8 w-12 rounded-md" />
              </div>
            </Card>
          ))}
        </div>
      ) : repositories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {repositories.map((repo) => {
            const repoId = repo.id || repo._id;
            return (
              <Card
                key={repoId}
                hoverEffect
                className="flex flex-col justify-between space-y-4 group"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-[#0E1422] border border-[#1E293B] flex items-center justify-center text-indigo-400 flex-shrink-0 group-hover:border-indigo-500/40 transition-colors">
                        <FolderGit2 className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/repositories/${repoId}`}
                          className="text-sm font-semibold text-[#F8FAFC] hover:text-indigo-400 truncate block transition-colors"
                        >
                          {repo.name}
                        </Link>
                        <span className="text-[11px] text-[#94A3B8] truncate block">
                          {repo.fullName}
                        </span>
                      </div>
                    </div>

                    <Badge
                      variant={
                        repo.status === 'indexed'
                          ? 'success'
                          : repo.status === 'indexing'
                          ? 'warning'
                          : repo.status === 'failed'
                          ? 'danger'
                          : 'default'
                      }
                      size="sm"
                    >
                      {repo.status}
                    </Badge>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-[#94A3B8] line-clamp-2 min-h-[32px] mb-4">
                    {repo.description || 'No description provided for this repository.'}
                  </p>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8] pt-2 border-t border-[#1E293B]/70">
                    <div className="flex items-center gap-1">
                      <GitBranch className="h-3.5 w-3.5 text-slate-500" />
                      <span>{repo.defaultBranch || 'main'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileCode2 className="h-3.5 w-3.5 text-slate-500" />
                      <span>{repo.totalFiles || 0} files</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-slate-500" />
                      <span>{repo.totalChunks || 0} chunks</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-4 border-t border-[#1E293B] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Link to={`/chat?repo=${repoId}`} title="Chat with Codebase">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <BotMessageSquare className="h-4 w-4 text-indigo-400" />
                      </Button>
                    </Link>
                    <Link to={`/review?repo=${repoId}`} title="Review Code">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      </Button>
                    </Link>
                    <Link to={`/docs?repo=${repoId}`} title="Technical Docs">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <FileText className="h-4 w-4 text-purple-400" />
                      </Button>
                    </Link>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(repoId, repo.name)}
                      disabled={deletingRepoId === repoId}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      title="Delete repository"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <Link to={`/repositories/${repoId}`}>
                      <Button variant="secondary" size="sm">
                        View
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 rounded-2xl bg-[#151E30] border border-dashed border-[#1E293B] text-center space-y-4">
          <div className="h-14 w-14 rounded-2xl bg-[#0E1422] border border-[#1E293B] flex items-center justify-center text-indigo-400 mx-auto">
            <FolderGit2 className="h-7 w-7" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#F8FAFC]">
              {search || statusFilter ? 'No matching repositories found' : 'No repositories connected yet'}
            </h3>
            <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1">
              {search || statusFilter
                ? 'Try adjusting your search terms or status filters.'
                : 'Import a GitHub repository to index code, explore file trees, and run AI intelligence queries.'}
            </p>
          </div>
          {search || statusFilter ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
              }}
            >
              Clear Filters
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsImportModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Import Your First Repository
            </Button>
          )}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-[#1E293B]">
          <span className="text-xs text-[#94A3B8]">
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} repositories)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => fetchRepositories(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchRepositories(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Import Modal */}
      <ImportRepositoryModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={handleImportSuccess}
      />
    </div>
  );
};
