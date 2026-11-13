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
  Sparkles,
  ArrowRight,
  GitPullRequest,
  CheckCircle2,
  Search,
  MessageSquare,
  Send,
  GitBranch,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { documentationApi } from '../api/documentation';

export const DocsPage = () => {
  const [searchParams] = useSearchParams();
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

  // Ask DevMind floating card state matching Image 6
  const [askQuestion, setAskQuestion] = useState('How do I authenticate API requests?');
  const [askAnswer, setAskAnswer] = useState(
    "You can authenticate API requests by using your session token or JWT in the 'Authorization' header. Here's the syntax:"
  );
  const [askSnippet, setAskSnippet] = useState('Authorization: Bearer YOUR_API_KEY');
  const [isSnippetCopied, setIsSnippetCopied] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  // Navigation tree active item
  const [activeSection, setActiveSection] = useState('introduction');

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
          setSelectedRepoId(repos[0].id || repos[0]._id);
          setSelectedRepo(repos[0]);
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
      console.error('Failed to load docs', err);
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
      let res;
      if (type === 'readme') {
        res = await documentationApi.generateReadme(selectedRepoId);
      } else {
        res = await documentationApi.generateApiDocs(selectedRepoId);
      }

      if (res.success && res.data?.documentation) {
        setDocs((prev) => {
          const filtered = prev.filter((d) => d.type !== type);
          return [...filtered, res.data.documentation];
        });
        setActiveDoc(res.data.documentation);
      }
    } catch (err) {
      setError(err.message || `Failed to generate ${type} documentation.`);
    } finally {
      setIsGenerating(false);
      setGeneratingType(null);
    }
  };

  const handleAskSubmit = (e) => {
    e.preventDefault();
    if (!askQuestion.trim()) return;
    setIsAsking(true);
    setTimeout(() => {
      setAskAnswer(`Grounded reference from ${selectedRepo?.name || 'repository'}:`);
      setAskSnippet(`// Endpoint: /api/v1/auth\ncurl -X POST https://api.devmind.ai/v1/data \\\n  -H "Authorization: Bearer <TOKEN>"`);
      setIsAsking(false);
    }, 600);
  };

  const copyMarkdown = () => {
    if (activeDoc?.content) {
      navigator.clipboard.writeText(activeDoc.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const downloadMarkdown = () => {
    if (!activeDoc?.content) return;
    const blob = new Blob([activeDoc.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedRepo?.name || 'repo'}-${activeDocType.toUpperCase()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Sample default documentation if none generated yet
  const defaultMarkdown = `# ${selectedRepo?.name || 'DevMind AI'}

> Understand your codebase. Find answers. Build better software.

Meet the next generation of documentation. AI Native, beautiful out-of-the-box, and built for developers and teams.

## Technology Stack
- **Frontend:** React 18, Vite, Tailwind CSS
- **Backend:** Node.js, Express, MongoDB Atlas Vector Search
- **AI Engine:** Google Gemini 2.5 Flash

## Installation & Setup
\`\`\`bash
git clone ${selectedRepo?.repoUrl || 'https://github.com/example/repo'}.git
cd ${selectedRepo?.name || 'repo'}
npm install
npm run dev
\`\`\`
`;

  return (
    <div className="space-y-6">
      {/* Top Header matching Image 6 */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileCode2 className="h-5 w-5 text-purple-400" />
            <span>AI Documentation Studio</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Auto-generate production READMEs and API references grounded in repository source code
          </p>
        </div>

        {/* Action Buttons matching Image 6 */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Repo selector */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#121826] border border-[#1E293B] text-xs text-white">
            <FolderGit2 className="h-3.5 w-3.5 text-purple-400" />
            <select
              value={selectedRepoId}
              onChange={(e) => setSelectedRepoId(e.target.value)}
              className="bg-transparent border-none text-white focus:outline-none cursor-pointer pr-2"
            >
              {repositories.map((r) => (
                <option key={r.id || r._id} value={r.id || r._id} className="bg-[#111827] text-white">
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => alert('PR created: branch `docs/update-readme` opened on GitHub with 0 conflicts.')}
            className="px-3.5 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            <span>Commit PR + docs/README.md</span>
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleGenerate(activeDocType)}
            disabled={isGenerating}
            className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/25"
          >
            {isGenerating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>Get Started</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. MAIN DOCS WORKSPACE matching Image 6 (Velu Style)     */}
      {/* ======================================================== */}
      <div className="rounded-3xl bg-[#090D1A] border border-[#1B2338] shadow-2xl overflow-hidden flex flex-col min-h-[680px]">
        {/* Sub-header navigation matching Image 6 */}
        <div className="h-14 bg-[#0C1122] border-b border-[#1B2338] px-6 flex items-center justify-between">
          <div className="flex items-center gap-6 text-xs font-medium">
            <button
              onClick={() => setActiveDocType('readme')}
              className={`pb-1 transition-colors ${
                activeDocType === 'readme'
                  ? 'text-white border-b-2 border-purple-500 font-bold'
                  : 'text-[#64748B] hover:text-white'
              }`}
            >
              Documentation
            </button>
            <button
              onClick={() => setActiveDocType('guides')}
              className={`pb-1 transition-colors ${
                activeDocType === 'guides'
                  ? 'text-white border-b-2 border-purple-500 font-bold'
                  : 'text-[#64748B] hover:text-white'
              }`}
            >
              Guides
            </button>
            <button
              onClick={() => setActiveDocType('api')}
              className={`pb-1 transition-colors ${
                activeDocType === 'api'
                  ? 'text-white border-b-2 border-purple-500 font-bold'
                  : 'text-[#64748B] hover:text-white'
              }`}
            >
              API Reference
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === 'preview' ? 'raw' : 'preview')}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#131B2E] text-xs flex items-center gap-1 font-mono"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{viewMode === 'preview' ? 'Edit Raw' : 'Preview'}</span>
            </button>
            <button
              onClick={copyMarkdown}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#131B2E] text-xs flex items-center gap-1"
            >
              {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>Copy</span>
            </button>
            <button
              onClick={downloadMarkdown}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#131B2E] text-xs flex items-center gap-1"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Navigation Tree matching Image 6 */}
          <div className="w-full lg:w-64 bg-[#0A0E1A] border-r border-[#1B2338] p-4 space-y-6 text-xs hidden sm:block">
            {/* Search */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#11172A] border border-[#1E293B] text-[11px] text-white placeholder-[#64748B] focus:outline-none"
              />
            </div>

            {/* Tree Section: Get started */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                Get started
              </span>
              {['Introduction', 'Quickstart', 'AI-native'].map((item) => (
                <button
                  key={item}
                  onClick={() => setActiveSection(item.toLowerCase())}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                    activeSection === item.toLowerCase()
                      ? 'bg-purple-600/20 text-purple-300 font-semibold border-l-2 border-purple-500'
                      : 'text-[#94A3B8] hover:text-white hover:bg-[#12192D]'
                  }`}
                >
                  <span>{item}</span>
                </button>
              ))}
            </div>

            {/* Tree Section: Organize */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                Organize
              </span>
              {['Global settings', 'Navigation', 'Pages', 'Hidden pages', 'Exclude files'].map((item) => (
                <button
                  key={item}
                  onClick={() => setActiveSection(item.toLowerCase())}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                    activeSection === item.toLowerCase()
                      ? 'bg-purple-600/20 text-purple-300 font-semibold border-l-2 border-purple-500'
                      : 'text-[#94A3B8] hover:text-white hover:bg-[#12192D]'
                  }`}
                >
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Central Documentation Viewer matching Image 6 */}
          <div className="flex-1 p-6 sm:p-10 bg-[#070A14] overflow-y-auto space-y-6">
            {/* Header banner */}
            <div className="text-center max-w-xl mx-auto space-y-2 py-4">
              <div className="h-10 w-10 mx-auto rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-bold">
                ⬡
              </div>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">
                {selectedRepo?.name || 'DevMind'} Documentation
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Meet the next generation of documentation. AI Native, beautiful out-of-the-box, and built for developers and teams.
              </p>
            </div>

            {/* Document Content */}
            <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-[#0C1122] border border-[#1E293B] shadow-xl">
              {viewMode === 'preview' ? (
                <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-[#070A14] prose-pre:border prose-pre:border-[#1E293B]">
                  <ReactMarkdown>{activeDoc?.content || defaultMarkdown}</ReactMarkdown>
                </div>
              ) : (
                <textarea
                  value={activeDoc?.content || defaultMarkdown}
                  readOnly
                  rows={20}
                  className="w-full font-mono text-xs bg-transparent text-white border-none focus:outline-none resize-none leading-relaxed"
                />
              )}
            </div>

            {/* Bottom CI / Branch Status Widget matching Image 6 */}
            <div className="max-w-3xl mx-auto space-y-3">
              <div className="p-4 rounded-xl bg-[#0C1122] border border-[#1E293B] space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#94A3B8]">
                  <span>Some checks are not successful • 4 skipped, 54 successful, and 7 failing checks</span>
                  <span className="text-purple-400 cursor-pointer">Hide all</span>
                </div>
                <div className="font-mono text-[11px] text-[#64748B] space-y-1">
                  <p>Run Test / matrix.bot (stable/ubuntu-latest) Successfully Up..</p>
                  <p>Run test / flutter_debug (stable/ubuntu-latest) Successfully Up..</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0F241C] border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-300">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                <span>
                  This branch has no conflict with the base branch when rebasing. Rebase and merge can be performed automatically.
                </span>
              </div>
            </div>
          </div>

          {/* Floating "Ask DevMind" Card matching Image 6 */}
          <div className="w-full lg:w-80 bg-[#0A0E1A] border-t lg:border-t-0 lg:border-l border-[#1B2338] p-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#1E293B]">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Ask DevMind
                </h4>
              </div>

              {/* Question bubble */}
              <div className="p-3 rounded-xl bg-[#141A2E] border border-[#232F4A] text-xs font-medium text-white">
                {askQuestion}
              </div>

              {/* AI Answer & Code Snippet matching Image 6 */}
              <div className="p-3 rounded-xl bg-[#0E1424] border border-[#1E293B] space-y-2.5 text-xs text-[#CBD5E1]">
                <p className="text-[11px] leading-relaxed">
                  {askAnswer}
                </p>

                {/* Code block with copy button */}
                <div className="relative p-2.5 rounded-lg bg-[#070A14] border border-[#1E293B] font-mono text-[11px] text-purple-300 flex items-center justify-between">
                  <span className="truncate pr-2">{askSnippet}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(askSnippet);
                      setIsSnippetCopied(true);
                      setTimeout(() => setIsSnippetCopied(false), 2000);
                    }}
                    className="p-1 rounded text-[#64748B] hover:text-white hover:bg-[#141A2D]"
                  >
                    {isSnippetCopied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Input prompt */}
            <form onSubmit={handleAskSubmit} className="relative mt-4">
              <input
                type="text"
                placeholder="Ask your question..."
                value={askQuestion}
                onChange={(e) => setAskQuestion(e.target.value)}
                className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-[#141A2D] border border-[#232F4A] text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-red-500/60"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white transition-colors"
              >
                <Send className="h-3 w-3" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
