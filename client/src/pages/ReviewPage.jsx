import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FolderGit2,
  Play,
  RefreshCw,
  FileCode2,
  CheckCircle2,
  Info,
  AlertCircle,
  Bug,
  Lock,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { analysisApi } from '../api/analysis';

export const ReviewPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const repoParam = searchParams.get('repo');

  const [repositories, setRepositories] = useState([]);
  const [selectedRepoId, setSelectedRepoId] = useState(repoParam || '');
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [isLoadingRepos, setIsLoadingRepos] = useState(true);

  // Analysis state
  const [analyses, setAnalyses] = useState([]);
  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [isLoadingAnalyses, setIsLoadingAnalyses] = useState(false);
  const [isRunningAudit, setIsRunningAudit] = useState(false);
  const [auditTypeRunning, setAuditTypeRunning] = useState(null); // 'quality' | 'security'
  const [error, setError] = useState(null);

  // Findings filter
  const [severityFilter, setSeverityFilter] = useState('');

  useEffect(() => {
    loadRepositories();
  }, []);

  useEffect(() => {
    if (selectedRepoId) {
      loadAnalyses(selectedRepoId);
      const match = repositories.find((r) => (r.id || r._id) === selectedRepoId);
      if (match) setSelectedRepo(match);
    }
  }, [selectedRepoId, repositories]);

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

  const loadAnalyses = async (repoId) => {
    setIsLoadingAnalyses(true);
    setError(null);
    try {
      const res = await analysisApi.getAnalyses(repoId);
      if (res.success && res.data?.analyses) {
        setAnalyses(res.data.analyses);
        if (res.data.analyses.length > 0) {
          setActiveAnalysis(res.data.analyses[0]);
        } else {
          setActiveAnalysis(null);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load analyses');
    } finally {
      setIsLoadingAnalyses(false);
    }
  };

  const handleRunAudit = async (type) => {
    if (!selectedRepoId) return;
    setIsRunningAudit(true);
    setAuditTypeRunning(type);
    setError(null);

    try {
      const res =
        type === 'quality'
          ? await analysisApi.runQuality(selectedRepoId)
          : await analysisApi.runSecurity(selectedRepoId);

      if (res.success && res.data?.analysis) {
        setAnalyses((prev) => [res.data.analysis, ...prev]);
        setActiveAnalysis(res.data.analysis);
      }
    } catch (err) {
      setError(err.message || `Failed to run ${type} analysis`);
    } finally {
      setIsRunningAudit(false);
      setAuditTypeRunning(null);
    }
  };

  const filteredFindings = (activeAnalysis?.findings || []).filter(
    (f) => !severityFilter || f.severity === severityFilter
  );

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 60) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-red-400 border-red-500/30 bg-red-500/10';
  };

  return (
    <div className="space-y-6">
      {/* Header & Repository Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#151E30] border border-[#1E293B]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <label className="text-[10px] uppercase font-semibold text-[#94A3B8] block">
              Auditing Repository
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

        {/* Audit Triggers */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleRunAudit('quality')}
            isLoading={isRunningAudit && auditTypeRunning === 'quality'}
            disabled={isRunningAudit || !selectedRepoId}
          >
            <Bug className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
            Run Quality Audit
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleRunAudit('security')}
            isLoading={isRunningAudit && auditTypeRunning === 'security'}
            disabled={isRunningAudit || !selectedRepoId}
            className="shadow-md shadow-indigo-500/20"
          >
            <Lock className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
            Run Security Audit
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Review Dashboard */}
      {isLoadingAnalyses ? (
        <div className="space-y-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : activeAnalysis ? (
        <div className="space-y-6">
          {/* Analysis Overview Card */}
          <div className="p-6 rounded-2xl bg-[#151E30] border border-[#1E293B] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-3">
                <Badge
                  variant={activeAnalysis.type === 'security' ? 'danger' : 'primary'}
                  size="md"
                >
                  {activeAnalysis.type === 'security' ? 'Security Audit' : 'Code Quality Audit'}
                </Badge>
                <span className="text-xs text-[#94A3B8]">
                  {new Date(activeAnalysis.createdAt).toLocaleString()}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#F8FAFC]">Executive Summary</h2>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{activeAnalysis.summary}</p>
            </div>

            {/* Score Ring */}
            <div className="flex flex-col items-center justify-center p-4 rounded-xl border bg-[#0E1422] min-w-[130px]">
              <span className="text-[10px] font-semibold text-[#94A3B8] uppercase">
                Health Score
              </span>
              <span className={`text-4xl font-extrabold my-1 ${getScoreColor(activeAnalysis.score).split(' ')[0]}`}>
                {activeAnalysis.score}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">out of 100</span>
            </div>
          </div>

          {/* Historical Runs Tabs */}
          {analyses.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs text-[#94A3B8] font-semibold uppercase pr-2">History:</span>
              {analyses.map((a) => (
                <button
                  key={a._id || a.id}
                  onClick={() => setActiveAnalysis(a)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                    (activeAnalysis._id || activeAnalysis.id) === (a._id || a.id)
                      ? 'bg-indigo-600 text-white font-medium'
                      : 'bg-[#151E30] border border-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {a.type} ({a.score}pts) - {new Date(a.createdAt).toLocaleDateString()}
                </button>
              ))}
            </div>
          )}

          {/* Findings Filter Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-sm font-bold text-[#F8FAFC]">
              Findings ({filteredFindings.length})
            </h3>

            <div className="flex items-center gap-1 p-1 bg-[#151E30] border border-[#1E293B] rounded-lg">
              {['', 'critical', 'high', 'medium', 'low', 'info'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2.5 py-1 rounded text-xs font-medium capitalize transition-colors ${
                    severityFilter === sev
                      ? 'bg-indigo-600 text-white'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {sev || 'All'}
                </button>
              ))}
            </div>
          </div>

          {/* Findings List */}
          <div className="space-y-4">
            {filteredFindings.length > 0 ? (
              filteredFindings.map((finding, idx) => {
                const sevVariant =
                  finding.severity === 'critical'
                    ? 'danger'
                    : finding.severity === 'high'
                    ? 'danger'
                    : finding.severity === 'medium'
                    ? 'warning'
                    : 'default';

                return (
                  <Card key={idx} className="space-y-3.5">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Badge variant={sevVariant} size="sm" className="uppercase font-mono">
                          {finding.severity}
                        </Badge>
                        <h4 className="text-sm font-semibold text-[#F8FAFC] truncate">
                          {finding.title}
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-indigo-400">
                        {finding.filePath}:L{finding.startLine}-L{finding.endLine}
                      </span>
                    </div>

                    <p className="text-xs text-[#94A3B8] leading-relaxed">{finding.description}</p>

                    {/* Why it matters */}
                    {finding.whyItMatters && (
                      <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-xs text-amber-300 space-y-1">
                        <span className="font-semibold block text-[11px] uppercase tracking-wider">
                          Why It Matters:
                        </span>
                        <p className="text-slate-300">{finding.whyItMatters}</p>
                      </div>
                    )}

                    {/* Recommended Fix */}
                    {finding.recommendedFix && (
                      <div className="p-3 rounded-lg bg-[#0E1422] border border-[#1E293B] text-xs text-slate-300 space-y-1 font-mono">
                        <span className="font-sans font-semibold block text-[11px] text-emerald-400 uppercase tracking-wider">
                          Recommended Remediation:
                        </span>
                        <p className="text-slate-400 whitespace-pre-wrap">{finding.recommendedFix}</p>
                      </div>
                    )}
                  </Card>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-[#94A3B8] bg-[#151E30] rounded-xl border border-[#1E293B]">
                No findings match the selected severity filter.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 text-center rounded-2xl bg-[#151E30] border border-dashed border-[#1E293B] space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">No Code Audits Run Yet</h3>
            <p className="text-xs text-[#94A3B8] max-w-sm mx-auto mt-1">
              Run an automated Code Quality or Security Vulnerability analysis on your indexed repository files.
            </p>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleRunAudit('quality')}
              isLoading={isRunningAudit}
            >
              <Bug className="h-4 w-4 mr-1.5 text-indigo-400" />
              Run Quality Audit
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleRunAudit('security')}
              isLoading={isRunningAudit}
            >
              <Lock className="h-4 w-4 mr-1.5 text-emerald-400" />
              Run Security Audit
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
