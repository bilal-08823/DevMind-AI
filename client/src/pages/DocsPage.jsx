import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  FileCode2,
  FileText,
  Download,
  Copy,
  Check,
  RefreshCw,
  FolderGit2,
  AlertCircle,
  Eye,
  Code2,
  Globe,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { documentationApi } from '../api/documentation';

export const DocsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const repoParam = searchParams.get('repo');

  const [repositories, setRepositories] = useState([]);
  const [selectedRepoId, setSelectedRepoId] = useState(repoParam || '');
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [isLoadingRepos, setIsLoadingRepos] = useState(true);

  // Docs state
  const [docs, setDocs] = useState([]);
  const [activeDocType, setActiveDocType] = useState('readme'); // 'readme' | 'api'
  const [activeDoc, setActiveDoc] = useState(null);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingType, setGeneratingType] = useState(null);
  const [viewMode, setViewMode] = useState('preview'); // 'preview' | 'raw'
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRepositories();
  }, []);

  useEffect(() => {
    if (selectedRepoId) {
      loadDocumentation(selectedRepoId);
      const match = repositories.find((r) => (r.id || r._id) === selectedRepoId);
      if (match) setSelectedRepo(match);
    }
  }, [selectedRepoId, repositories]);

  useEffect(() => {
    const match = docs.find((d) => d.type === activeDocType);
    setActiveDoc(match || null);
  }, [activeDocType, docs]);

  const loadRepositories = async () => {
    setIsLoadingRepos(true);
    try {
      const res = await repositoryApi.getRepositories({ limit: 100 });
      if (res.success && res.data?.repositories) {
        const repos = res.data.repositories;
        setRepositories(repos);

        if (!selectedRepoId && repos.length > 0) {
          const first = repos[0];
          const firstId = first.id || first._id;
          setSelectedRepoId(firstId);
          setSelectedRepo(first);
          setSearchParams({ repo: firstId });
        } else if (selectedRepoId) {
          const match = repos.find((r) => (r.id || r._id) === selectedRepoId);
          if (match) setSelectedRepo(match);
        }
      }
    } catch (err) {
      console.error('Failed to load repositories', err);
    } finally {
      setIsLoadingRepos(false);
    }
  };

  const loadDocumentation = async (repoId) => {
    setIsLoadingDocs(true);
    setError(null);
    try {
      const res = await documentationApi.getDocumentation(repoId);
      if (res.success && res.data?.documentation) {
        setDocs(res.data.documentation);
      }
    } catch (err) {
      setError(err.message || 'Failed to load documentation');
    } finally {
      setIsLoadingDocs(false);
    }
  };

  const handleGenerate = async (type) => {
    if (!selectedRepoId) return;
    setIsGenerating(true);
    setGeneratingType(type);
    setError(null);

    try {
      const res =
        type === 'readme'
          ? await documentationApi.generateReadme(selectedRepoId)
          : await documentationApi.generateApi(selectedRepoId);

      if (res.success && res.data?.documentation) {
        setDocs((prev) => {
          const filtered = prev.filter((d) => d.type !== type);
          return [res.data.documentation, ...filtered];
        });
        setActiveDocType(type);
      }
    } catch (err) {
      setError(err.message || `Failed to generate ${type} documentation`);
    } finally {
      setIsGenerating(false);
      setGeneratingType(null);
    }
  };

  const handleCopy = () => {
    if (!activeDoc?.content) return;
    navigator.clipboard.writeText(activeDoc.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!activeDoc?.content || !selectedRepo) return;
    const filename = `${selectedRepo.name}-${activeDoc.type}.md`;
    const blob = new Blob([activeDoc.content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#151E30] border border-[#1E293B]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
            <FileCode2 className="h-5 w-5" />
          </div>
          <div>
            <label className="text-[10px] uppercase font-semibold text-[#94A3B8] block">
              Documentation Target
            </label>
            {isLoadingRepos ? (
              <Skeleton className="h-7 w-48 rounded" />
            ) : repositories.length > 0 ? (
              <select
                value={selectedRepoId}
                onChange={(e) => {
                  setSelectedRepoId(e.target.value);
                  setSearchParams({ repo: e.target.value });
                }}
                className="bg-[#0E1422] border border-[#1E293B] text-xs font-semibold text-[#F8FAFC] rounded-lg px-2.5 py-1 focus:outline-none focus:border-indigo-500 mt-0.5"
              >
                {repositories.map((repo) => (
                  <option key={repo.id || repo._id} value={repo.id || repo._id}>
                    {repo.fullName || repo.name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-slate-400">No repositories available</span>
            )}
          </div>
        </div>

        {/* Generate Actions */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleGenerate('readme')}
            isLoading={isGenerating && generatingType === 'readme'}
            disabled={isGenerating || !selectedRepoId}
          >
            <FileText className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
            Generate README.md
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleGenerate('api')}
            isLoading={isGenerating && generatingType === 'api'}
            disabled={isGenerating || !selectedRepoId}
            className="shadow-md shadow-indigo-500/20"
          >
            <Globe className="h-3.5 w-3.5 mr-1.5 text-purple-400" />
            Generate API Docs
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Documentation Viewer */}
      {isLoadingDocs ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : activeDoc ? (
        <div className="space-y-4">
          {/* Document Controls Bar */}
          <div className="p-4 rounded-xl bg-[#151E30] border border-[#1E293B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {/* Type Switcher Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-[#0E1422] border border-[#1E293B] rounded-lg">
              <button
                onClick={() => setActiveDocType('readme')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  activeDocType === 'readme'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                README.md
              </button>
              <button
                onClick={() => setActiveDocType('api')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  activeDocType === 'api'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                API Reference
              </button>
            </div>

            {/* Right: View mode and Export buttons */}
            <div className="flex items-center gap-2">
              <div className="flex items-center p-0.5 bg-[#0E1422] border border-[#1E293B] rounded-lg mr-2">
                <button
                  onClick={() => setViewMode('preview')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                    viewMode === 'preview'
                      ? 'bg-slate-700 text-white'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
                <button
                  onClick={() => setViewMode('raw')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                    viewMode === 'raw'
                      ? 'bg-slate-700 text-white'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <Code2 className="h-3 w-3" />
                  Raw Markdown
                </button>
              </div>

              <Button variant="secondary" size="sm" onClick={handleCopy}>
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

              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-3.5 w-3.5 mr-1" />
                Download .md
              </Button>
            </div>
          </div>

          {/* Document Content Box */}
          <Card className="p-6 sm:p-8 overflow-x-auto min-h-[500px]">
            {viewMode === 'preview' ? (
              <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-[#0B1020] prose-pre:border prose-pre:border-[#1E293B] prose-headings:text-[#F8FAFC] prose-a:text-indigo-400">
                <ReactMarkdown>{activeDoc.content}</ReactMarkdown>
              </div>
            ) : (
              <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap select-all bg-[#0B1020] p-4 rounded-xl border border-[#1E293B]">
                {activeDoc.content}
              </pre>
            )}
          </Card>
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-[#151E30] border border-dashed border-[#1E293B] space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto">
            <FileCode2 className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">No Documentation Generated Yet</h3>
            <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1">
              Analyze this repository to generate production-ready README files and comprehensive API endpoint references.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleGenerate('readme')}
              isLoading={isGenerating}
            >
              <FileText className="h-4 w-4 mr-1.5 text-indigo-400" />
              Generate README.md
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleGenerate('api')}
              isLoading={isGenerating}
            >
              <Globe className="h-4 w-4 mr-1.5 text-purple-400" />
              Generate API Docs
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
