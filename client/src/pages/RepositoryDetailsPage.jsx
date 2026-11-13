import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FolderGit2,
  GitBranch,
  FileCode2,
  Layers,
  Clock,
  ExternalLink,
  BotMessageSquare,
  ShieldCheck,
  FileText,
  Search,
  Eye,
  RefreshCw,
  Trash2,
  AlertCircle,
  Copy,
  Check,
  X,
  Code2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';

export const RepositoryDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [repository, setRepository] = useState(null);
  const [stats, setStats] = useState(null);
  const [files, setFiles] = useState([]);
  const [filesPagination, setFilesPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [fileSearch, setFileSearch] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');

  const [isLoadingRepo, setIsLoadingRepo] = useState(true);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [isReindexing, setIsReindexing] = useState(false);
  const [error, setError] = useState(null);

  // File Preview Modal State
  const [previewFile, setPreviewFile] = useState(null);
  const [previewContent, setPreviewContent] = useState('');
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    fetchRepoData();
  }, [id]);

  useEffect(() => {
    if (repository) {
      fetchFiles(1);
    }
  }, [id, selectedLanguage]);

  const fetchRepoData = async () => {
    setIsLoadingRepo(true);
    setError(null);
    try {
      const [repoRes, statsRes] = await Promise.all([
        repositoryApi.getRepositoryById(id),
        repositoryApi.getRepositoryStats(id).catch(() => null),
      ]);

      if (repoRes.success && repoRes.data?.repository) {
        setRepository(repoRes.data.repository);
      }
      if (statsRes && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load repository');
    } finally {
      setIsLoadingRepo(false);
    }
  };

  const fetchFiles = async (page = 1) => {
    setIsLoadingFiles(true);
    try {
      const res = await repositoryApi.getRepositoryFiles(id, {
        page,
        limit: filesPagination.limit,
        search: fileSearch.trim() || undefined,
        language: selectedLanguage || undefined,
      });

      if (res.success && res.data) {
        setFiles(res.data.files || []);
        setFilesPagination(res.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
      }
    } catch (err) {
      console.error('Failed to load files:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFiles(1);
  };

  const handleReindex = async () => {
    setIsReindexing(true);
    try {
      const res = await repositoryApi.triggerIndexing(id);
      if (res.success) {
        setRepository((prev) => ({ ...prev, status: 'indexing' }));
      }
    } catch (err) {
      alert(err.message || 'Failed to trigger indexing');
    } finally {
      setIsReindexing(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${repository?.name}? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await repositoryApi.deleteRepository(id);
      if (res.success) {
        navigate('/repositories');
      }
    } catch (err) {
      alert(err.message || 'Failed to delete repository');
    }
  };

  const handleOpenFileContent = async (file) => {
    setPreviewFile(file);
    setIsLoadingContent(true);
    setPreviewContent('');
    try {
      const res = await repositoryApi.getFileContent(id, file.path);
      if (res.success && res.data) {
        setPreviewContent(res.data.content);
      }
    } catch (err) {
      setPreviewContent(`// Failed to fetch content from GitHub:\n// ${err.message}`);
    } finally {
      setIsLoadingContent(false);
    }
  };

  const handleCopyContent = () => {
    navigator.clipboard.writeText(previewContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (isLoadingRepo) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48 rounded-lg" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid grid-cols-4 gap-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !repository) {
    return (
      <div className="p-12 text-center rounded-2xl bg-[#151E30] border border-[#1E293B] space-y-4">
        <AlertCircle className="h-10 w-10 text-red-400 mx-auto" />
        <h2 className="text-lg font-bold text-[#F8FAFC]">Repository Not Found</h2>
        <p className="text-xs text-[#94A3B8]">{error || 'This repository does not exist or you do not have permission to view it.'}</p>
        <Link to="/repositories">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Repositories
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/repositories"
          className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all repositories
        </Link>
      </div>

      {/* Main Header Card */}
      <div className="p-6 rounded-2xl bg-[#151E30] border border-[#1E293B] space-y-6 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="h-10 w-10 rounded-xl bg-[#0E1422] border border-[#1E293B] flex items-center justify-center text-indigo-400">
                <FolderGit2 className="h-5 w-5" />
              </div>
              <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">{repository.name}</h1>
              <Badge
                variant={
                  repository.status === 'indexed'
                    ? 'success'
                    : repository.status === 'indexing'
                    ? 'warning'
                    : repository.status === 'failed'
                    ? 'danger'
                    : 'default'
                }
              >
                {repository.status}
              </Badge>
            </div>
            <p className="text-xs text-[#94A3B8] max-w-2xl leading-relaxed">
              {repository.description || 'No description provided.'}
            </p>
            <div className="flex items-center gap-4 text-xs text-[#94A3B8] pt-1">
              <span className="flex items-center gap-1">
                <GitBranch className="h-3.5 w-3.5 text-slate-500" />
                {repository.defaultBranch || 'main'}
              </span>
              <span>•</span>
              <span>{repository.primaryLanguage}</span>
              <span>•</span>
              <a
                href={repository.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300"
              >
                GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Action Hub */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to={`/chat?repo=${repository.id || repository._id}`}>
              <Button variant="primary" size="sm">
                <BotMessageSquare className="h-4 w-4 mr-1.5" />
                Codebase Chat
              </Button>
            </Link>
            <Link to={`/review?repo=${repository.id || repository._id}`}>
              <Button variant="secondary" size="sm">
                <ShieldCheck className="h-4 w-4 mr-1.5" />
                Code Review
              </Button>
            </Link>
            <Link to={`/docs?repo=${repository.id || repository._id}`}>
              <Button variant="secondary" size="sm">
                <FileText className="h-4 w-4 mr-1.5" />
                Docs
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReindex}
              isLoading={isReindexing}
              title="Trigger re-indexing of source code"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              Re-Index
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              title="Delete repository"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <span className="text-xs text-[#94A3B8]">Total Files Ingested</span>
          <p className="text-2xl font-bold text-[#F8FAFC] mt-2">{stats?.totalFiles ?? repository.totalFiles ?? 0}</p>
          <span className="text-[11px] text-[#94A3B8]">Supported source files</span>
        </Card>

        <Card>
          <span className="text-xs text-[#94A3B8]">Code Chunks</span>
          <p className="text-2xl font-bold text-[#F8FAFC] mt-2">{stats?.totalChunks ?? repository.totalChunks ?? 0}</p>
          <span className="text-[11px] text-[#94A3B8]">Vector embeddings</span>
        </Card>

        <Card>
          <span className="text-xs text-[#94A3B8]">Primary Language</span>
          <p className="text-2xl font-bold text-[#F8FAFC] mt-2">{repository.primaryLanguage || 'Unknown'}</p>
          <span className="text-[11px] text-[#94A3B8]">Repository core tech</span>
        </Card>

        <Card>
          <span className="text-xs text-[#94A3B8]">Last Indexed</span>
          <p className="text-sm font-semibold text-[#F8FAFC] mt-3 truncate">
            {repository.lastIndexedAt
              ? new Date(repository.lastIndexedAt).toLocaleDateString()
              : 'Not yet indexed'}
          </p>
          <span className="text-[11px] text-[#94A3B8]">Index synchronization</span>
        </Card>
      </div>

      {/* Language Breakdown */}
      {stats?.languages && stats.languages.length > 0 && (
        <Card className="space-y-4">
          <CardHeader>
            <CardTitle>Language Distribution</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {stats.languages.map((lang) => (
              <div
                key={lang.language}
                onClick={() => setSelectedLanguage(selectedLanguage === lang.language ? '' : lang.language)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedLanguage === lang.language
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                    : 'bg-[#0E1422] border-[#1E293B] hover:border-slate-700 text-[#94A3B8]'
                }`}
              >
                <div className="text-xs font-semibold text-[#F8FAFC] truncate">{lang.language}</div>
                <div className="flex items-center justify-between text-[11px] mt-1">
                  <span>{lang.files} files</span>
                  <span>{(lang.sizeBytes / 1024).toFixed(0)} KB</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* File Tree Explorer */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Repository Files</CardTitle>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Filtered source code eligible for AST parsing and semantic vector embedding
            </p>
          </div>

          {/* Search files form */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-xs w-full">
            <Search className="h-3.5 w-3.5 absolute left-3 top-3 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search file path..."
              value={fileSearch}
              onChange={(e) => setFileSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0E1422] border border-[#1E293B] text-xs text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </form>
        </div>

        {/* Files Table */}
        {isLoadingFiles ? (
          <div className="space-y-2 py-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : files.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-[#1E293B]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1422] border-b border-[#1E293B] text-[#94A3B8] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">File Path</th>
                  <th className="py-2.5 px-4">Language</th>
                  <th className="py-2.5 px-4">Size</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B] font-mono">
                {files.map((file) => (
                  <tr key={file._id || file.id} className="hover:bg-[#1A253C] transition-colors">
                    <td className="py-3 px-4 flex items-center gap-2 text-slate-200">
                      <FileCode2 className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                      <span className="truncate">{file.path}</span>
                    </td>
                    <td className="py-3 px-4 font-sans text-[#94A3B8]">
                      <Badge size="sm">{file.language}</Badge>
                    </td>
                    <td className="py-3 px-4 font-sans text-[#94A3B8]">
                      {(file.size / 1024).toFixed(1)} KB
                    </td>
                    <td className="py-3 px-4 text-right font-sans">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenFileContent(file)}
                        className="text-xs gap-1"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-[#94A3B8]">
            No files found matching the search criteria.
          </div>
        )}

        {/* File Pagination */}
        {filesPagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#94A3B8]">
              Page {filesPagination.page} of {filesPagination.totalPages} ({filesPagination.total} files)
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={filesPagination.page <= 1}
                onClick={() => fetchFiles(filesPagination.page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={filesPagination.page >= filesPagination.totalPages}
                onClick={() => fetchFiles(filesPagination.page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* File Content Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 bg-[#0E1422] border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
                <Code2 className="h-4 w-4 text-indigo-400 flex-shrink-0" />
                <span className="text-[#F8FAFC] font-semibold truncate">{previewFile.path}</span>
                <Badge size="sm">{previewFile.language}</Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyContent}
                  disabled={isLoadingContent}
                  className="text-xs"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400 mr-1" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="p-1 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 overflow-auto flex-1 bg-[#0B1020] font-mono text-xs text-slate-300 leading-relaxed">
              {isLoadingContent ? (
                <div className="space-y-2 py-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ) : (
                <pre className="whitespace-pre overflow-x-auto">{previewContent}</pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
