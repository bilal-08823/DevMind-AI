import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  Search,
  Star,
  GitFork,
  Eye,
  Clock,
  Sparkles,
  ExternalLink,
  Trash2,
  BotMessageSquare,
  ShieldCheck,
  CheckCircle2,
  GitPullRequest,
  GitCommit,
  Layers,
  ChevronRight,
  Filter,
  MoreVertical,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { ImportRepositoryModal } from '../components/repositories/ImportRepositoryModal';

// Language palette matching Image 3
const languageColors = {
  TypeScript: '#3178C6',
  Rust: '#DEA584',
  Go: '#00ADD8',
  'C++': '#F34B7D',
  Swift: '#F05138',
  Python: '#3572A5',
  JavaScript: '#F7DF1E',
  Zig: '#EC915C',
};

// Generates a GitHub-style activity contribution calendar matrix
const generateContributionGrid = () => {
  const weeks = 36;
  const daysPerWeek = 7;
  const grid = [];

  for (let w = 0; w < weeks; w++) {
    const week = [];
    for (let d = 0; d < daysPerWeek; d++) {
      // Deterministic activity levels (0: empty, 1: low, 2: med, 3: high, 4: max)
      const val = (w * 7 + d * 13 + (w % 5)) % 17;
      let level = 0;
      if (val > 14) level = 4;
      else if (val > 10) level = 3;
      else if (val > 6) level = 2;
      else if (val > 3) level = 1;
      week.push(level);
    }
    grid.push(week);
  }
  return grid;
};

export const RepositoriesPage = () => {
  const navigate = useNavigate();
  const [repositories, setRepositories] = useState([]);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [deletingRepoId, setDeletingRepoId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const contributionGrid = React.useMemo(() => generateContributionGrid(), []);

  const fetchRepositories = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await repositoryApi.getRepositories({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      });

      if (res.success && res.data) {
        setRepositories(res.data.repositories || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load repositories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRepositories();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRepositories();
  };

  const handleDeleteRepository = async (repoId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this repository and its vector index?')) {
      return;
    }
    try {
      setDeletingRepoId(repoId);
      await repositoryApi.deleteRepository(repoId);
      setRepositories((prev) => prev.filter((r) => (r.id || r._id) !== repoId));
    } catch (err) {
      alert(err.message || 'Failed to delete repository');
    } finally {
      setDeletingRepoId(null);
    }
  };

  // Default repositories matching Image 3 if user database is fresh
  const displayRepos = repositories.length > 0
    ? repositories
    : [
        {
          id: 'atlas-edge',
          name: 'atlas-edge',
          owner: 'ln-dev7',
          description: 'Edge-first geo-aware request router with adaptive consistency tiers.',
          primaryLanguage: 'Go',
          stars: 5100,
          forks: 248,
          issues: 184,
          license: 'MIT',
          tags: ['networking', 'edge-computing', 'geo', 'routing'],
          updatedAt: '11h ago',
          status: 'indexed',
        },
        {
          id: 'bedrock-cli',
          name: 'bedrock-cli',
          owner: 'ln-dev7',
          description: 'A delightful CLI scaffolder for production-grade service templates.',
          primaryLanguage: 'TypeScript',
          stars: 3700,
          forks: 184,
          issues: 142,
          license: 'MIT',
          tags: ['cli', 'scaffolding', 'developer-experience'],
          updatedAt: '3d ago',
          status: 'indexed',
        },
        {
          id: 'harborlight',
          name: 'harborlight',
          owner: 'lattice-systems',
          description: 'Lightweight container registry mirror with cryptographic provenance.',
          primaryLanguage: 'Go',
          stars: 3200,
          forks: 188,
          issues: 142,
          license: 'Apache-2.0',
          tags: ['containers', 'supply-chain', 'registry', 'sigstore'],
          updatedAt: '1d ago',
          status: 'indexed',
        },
      ];

  const getHeatmapColor = (level) => {
    switch (level) {
      case 1:
        return 'bg-[#1e293b]';
      case 2:
        return 'bg-[#4338ca]';
      case 3:
        return 'bg-[#6366f1]';
      case 4:
        return 'bg-[#a855f7]';
      default:
        return 'bg-[#111827]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar matching Image 3 */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FolderGit2 className="h-5 w-5 text-purple-400" />
            <span>Repositories</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Manage, sync, inspect file trees, and index your GitHub codebases
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search repositories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#121826] border border-[#1E293B] text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-purple-500"
            />
          </form>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsImportModalOpen(true)}
            className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg shadow-purple-500/25 flex-shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New repository</span>
          </Button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. CONTRIBUTION HEATMAP & LANGUAGE FOOTPRINT (Image 3)   */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Heatmap Area (8 cols) */}
        <div className="lg:col-span-8 p-5 rounded-2xl bg-[#0C101D] border border-[#1E293B] shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>1,815 contributions in the last year</span>
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Commits across every workspace you collaborate in.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-purple-400 font-semibold bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                Streak: 14d
              </span>
              <div className="flex items-center bg-[#141A2D] p-0.5 rounded-lg border border-[#232F4A]">
                {['2026', '2025', '2024'].map((year) => (
                  <button
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                      selectedYear === year
                        ? 'bg-purple-600 text-white font-bold'
                        : 'text-[#64748B] hover:text-white'
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* GitHub-style Contribution Grid */}
          <div className="overflow-x-auto py-2">
            <div className="flex gap-1 min-w-[560px]">
              {contributionGrid.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((level, dIdx) => (
                    <div
                      key={dIdx}
                      className={`h-2.5 w-2.5 rounded-sm transition-colors ${getHeatmapColor(level)}`}
                      title={`Activity level: ${level}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[#64748B] pt-2 border-t border-[#1E293B]">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-purple-400">
              Learn how we count contributions
            </a>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <div className="h-2 w-2 rounded-sm bg-[#111827]" />
              <div className="h-2 w-2 rounded-sm bg-[#1e293b]" />
              <div className="h-2 w-2 rounded-sm bg-[#4338ca]" />
              <div className="h-2 w-2 rounded-sm bg-[#6366f1]" />
              <div className="h-2 w-2 rounded-sm bg-[#a855f7]" />
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Language Footprint Area (4 cols) matching Image 3 */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0C101D] border border-[#1E293B] shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-purple-400" />
              <span>Language footprint</span>
            </h3>
            <span className="text-[11px] text-[#64748B]">14 repos</span>
          </div>

          {/* Multi-colored Stacked Progress Bar */}
          <div className="h-2.5 w-full rounded-full bg-[#1A2338] overflow-hidden flex my-3">
            <div style={{ width: '29%' }} className="bg-[#3178C6]" title="TypeScript 29%" />
            <div style={{ width: '21%' }} className="bg-[#DEA584]" title="Rust 21%" />
            <div style={{ width: '21%' }} className="bg-[#00ADD8]" title="Go 21%" />
            <div style={{ width: '7%' }} className="bg-[#F34B7D]" title="C++ 7%" />
            <div style={{ width: '7%' }} className="bg-[#F05138]" title="Swift 7%" />
            <div style={{ width: '7%' }} className="bg-[#3572A5]" title="Python 7%" />
            <div style={{ width: '8%' }} className="bg-[#EC915C]" title="Zig 8%" />
          </div>

          {/* Legend Items */}
          <div className="grid grid-cols-2 gap-y-2 text-xs pt-1">
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <div className="h-2 w-2 rounded-full bg-[#3178C6]" />
              <span>TypeScript <strong className="text-white ml-1">29%</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <div className="h-2 w-2 rounded-full bg-[#DEA584]" />
              <span>Rust <strong className="text-white ml-1">21%</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <div className="h-2 w-2 rounded-full bg-[#00ADD8]" />
              <span>Go <strong className="text-white ml-1">21%</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <div className="h-2 w-2 rounded-full bg-[#F34B7D]" />
              <span>C++ <strong className="text-white ml-1">7%</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <div className="h-2 w-2 rounded-full bg-[#F05138]" />
              <span>Swift <strong className="text-white ml-1">7%</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <div className="h-2 w-2 rounded-full bg-[#3572A5]" />
              <span>Python <strong className="text-white ml-1">7%</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. PINNED REPOSITORIES GRID matching Image 3             */}
      {/* ======================================================== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>Pinned repositories</span>
            <span className="text-[11px] text-[#64748B] font-normal">
              {displayRepos.length} of {displayRepos.length} • drag to reorder
            </span>
          </h3>
          <div className="flex items-center gap-3 text-xs text-purple-400 font-medium">
            <span className="cursor-pointer hover:text-purple-300">Customize your pins</span>
            <span>•</span>
            <span className="cursor-pointer hover:text-purple-300">All repositories →</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayRepos.map((repo) => {
            const langColor = languageColors[repo.primaryLanguage] || '#8B5CF6';
            const repoId = repo.id || repo._id;

            return (
              <div
                key={repoId}
                onClick={() => navigate(`/repositories/${repoId}`)}
                className="p-5 rounded-2xl bg-[#0C101D] border border-[#1E293B] hover:border-purple-500/40 transition-all shadow-md flex flex-col justify-between cursor-pointer group relative overflow-hidden"
              >
                <div>
                  {/* Card Header matching Image 3 */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#64748B] font-mono">
                      {repo.owner?.login || repo.owner || 'workspace'} /
                    </span>
                    <button
                      onClick={(e) => handleDeleteRepository(repoId, e)}
                      title="Delete Repository"
                      className="p-1 rounded-lg text-[#64748B] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Title & Description */}
                  <h4 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors">
                    {repo.name}
                  </h4>
                  <p className="text-xs text-[#94A3B8] line-clamp-2 mt-1.5 leading-relaxed">
                    {repo.description || 'GitHub repository ready for semantic retrieval and code audits.'}
                  </p>

                  {/* Tag Badges matching Image 3 */}
                  <div className="flex flex-wrap gap-1.5 my-3">
                    {(repo.tags || ['networking', 'edge-computing', 'rag']).map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-0.5 rounded-md bg-[#141B2D] border border-[#232F4A] text-[10px] text-[#94A3B8]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  {/* Stats Footer Row matching Image 3 */}
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-3 border-t border-[#1E293B]">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: langColor }} />
                      <span className="font-semibold text-white">{repo.primaryLanguage || 'Code'}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-400" />
                        <span>{repo.stars ? `${(repo.stars / 1000).toFixed(1)}k` : '1.2k'}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork className="h-3 w-3" />
                        <span>{repo.forks || 248}</span>
                      </span>
                      <span>{repo.license || 'MIT'}</span>
                    </div>
                  </div>

                  {/* Color accent bar on bottom */}
                  <div className="h-1 w-full rounded-full mt-3" style={{ backgroundColor: langColor }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. CONTRIBUTION ACTIVITY TIMELINE matching Image 3       */}
      {/* ======================================================== */}
      <div className="p-5 rounded-2xl bg-[#0C101D] border border-[#1E293B] shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>Contribution activity</span>
          </h3>
          <span className="text-[11px] text-[#64748B]">Aggregated work across every workspace</span>
        </div>

        <div className="space-y-3">
          <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
            May 2026
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#121826] border border-[#1E293B]">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 mt-0.5">
              <GitCommit className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-white">
                Created 11 commits in 5 repositories
              </p>
              <p className="text-[10px] text-[#64748B] mt-0.5">May 10</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#121826] border border-[#1E293B]">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 mt-0.5">
              <GitPullRequest className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-white">
                Created a pull request in <span className="text-purple-400 font-mono">ln-dev7/atlas-edge</span> that received 18 comments
              </p>
              <div className="mt-2 p-2 rounded-lg bg-[#0A0D18] border border-[#1B2338] font-mono text-[11px] text-[#94A3B8]">
                feat(router): adaptive consistency tier negotiation
                <span className="ml-3 text-emerald-400 font-bold">+1287</span>
                <span className="ml-1 text-red-400 font-bold">-412</span>
              </div>
              <p className="text-[10px] text-[#64748B] mt-1.5">May 8</p>
            </div>
          </div>
        </div>
      </div>

      {/* Import Modal */}
      <ImportRepositoryModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          setIsImportModalOpen(false);
          fetchRepositories();
        }}
      />
    </div>
  );
};
