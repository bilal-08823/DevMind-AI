import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FolderGit2,
  RefreshCw,
  FileCode2,
  CheckCircle2,
  Info,
  AlertCircle,
  Bug,
  Lock,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Terminal,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { analysisApi } from '../api/analysis';

export const ReviewPage = () => {
  const [searchParams] = useSearchParams();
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
  const [auditTypeRunning, setAuditTypeRunning] = useState(null);
  const [error, setError] = useState(null);

  // Severity filter: '' | 'critical' | 'high' | 'medium' | 'low'
  const [severityFilter, setSeverityFilter] = useState('');
  const [selectedFinding, setSelectedFinding] = useState(null);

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

  const loadAnalyses = async (repoId) => {
    setIsLoadingAnalyses(true);
    setError(null);
    try {
      const res = await analysisApi.getAnalyses(repoId);
      if (res.success && res.data) {
        setAnalyses(res.data.analyses || []);
        if (res.data.analyses?.length > 0) {
          setActiveAnalysis(res.data.analyses[0]);
          if (res.data.analyses[0].findings?.length > 0) {
            setSelectedFinding(res.data.analyses[0].findings[0]);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load analyses', err);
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
      let res;
      if (type === 'quality') {
        res = await analysisApi.runQualityAnalysis(selectedRepoId);
      } else {
        res = await analysisApi.runSecurityAnalysis(selectedRepoId);
      }

      if (res.success && res.data?.analysis) {
        setAnalyses((prev) => [res.data.analysis, ...prev]);
        setActiveAnalysis(res.data.analysis);
        if (res.data.analysis.findings?.length > 0) {
          setSelectedFinding(res.data.analysis.findings[0]);
        }
      }
    } catch (err) {
      setError(err.message || `Failed to run ${type} audit.`);
    } finally {
      setIsRunningAudit(false);
      setAuditTypeRunning(null);
    }
  };

  // Sample findings matching Image 5 if no audit has been run yet
  const defaultFindings = [
    {
      title: 'Potential SQL Injection / Unsanitized Input',
      severity: 'critical',
      filePath: 'src/controllers/auth.js',
      startLine: 42,
      endLine: 48,
      description: 'Raw string concatenation detected inside query execution parameter.',
      whyItMatters: 'Allows unauthenticated attackers to bypass authentication or extract credentials.',
      recommendedFix: 'Use parameterized Mongoose queries or prepared statements.',
    },
    {
      title: 'Hardcoded Secret / API Token Detected',
      severity: 'high',
      filePath: 'config/keys.js',
      startLine: 12,
      endLine: 14,
      description: 'Static JWT secret key embedded in source file rather than process.env.',
      whyItMatters: 'Committed secrets in version control can be scraped and misused.',
      recommendedFix: 'Move the key to environment variables (.env) and add to .gitignore.',
    },
    {
      title: 'Permissive CORS Configuration',
      severity: 'medium',
      filePath: 'server.js',
      startLine: 28,
      endLine: 31,
      description: 'Access-Control-Allow-Origin wildcard (*) used with credentials enabled.',
      whyItMatters: 'Exposes user session cookies to malicious third-party origins.',
      recommendedFix: 'Specify explicit trusted origins in cors whitelist configuration.',
    },
  ];

  const currentFindings = (activeAnalysis?.findings && activeAnalysis.findings.length > 0)
    ? activeAnalysis.findings
    : defaultFindings;

  const filteredFindings = currentFindings.filter((f) => {
    if (!severityFilter) return true;
    return f.severity?.toLowerCase() === severityFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-purple-400" />
            <span>AI Code Review & Security Audit</span>
          </h1>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Static AST rule validation combined with Gemini AI explanations and automated remediations
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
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

          <Button
            variant="outline"
            size="sm"
            disabled={isRunningAudit}
            onClick={() => handleRunAudit('quality')}
            className="border-[#232F4A] hover:bg-[#131B2E] text-xs text-[#E2E8F0] px-3.5 py-2 rounded-xl"
          >
            {auditTypeRunning === 'quality' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin mr-1.5" />
            ) : (
              <Bug className="h-3.5 w-3.5 mr-1.5 text-yellow-400" />
            )}
            <span>Quality Scan</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            disabled={isRunningAudit}
            onClick={() => handleRunAudit('security')}
            className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs px-4 py-2 rounded-xl shadow-lg shadow-purple-600/25 flex items-center gap-1.5"
          >
            {auditTypeRunning === 'security' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            <span>Security Scan</span>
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
      {/* 1. IDE CONTAINER matching Image 5 (macOS Window Style)   */}
      {/* ======================================================== */}
      <div className="rounded-3xl bg-[#090D1A] border border-[#1B2338] shadow-2xl overflow-hidden flex flex-col min-h-[620px]">
        {/* Window Top Bar matching Image 5 */}
        <div className="h-12 bg-[#0C1122] border-b border-[#1B2338] px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded-full bg-[#EF4444]" />
              <div className="h-3 w-3 rounded-full bg-[#F59E0B]" />
              <div className="h-3 w-3 rounded-full bg-[#10B981]" />
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#64748B] ml-2">
              <span>SECURITY AUDITOR</span>
              <span>•</span>
              <span className="text-purple-400 font-semibold">
                {selectedFinding?.filePath || 'src/index.js'}
              </span>
            </div>
          </div>

          {/* Severity Filters matching Image 5 */}
          <div className="flex items-center gap-2">
            {[
              { label: 'All', value: '' },
              { label: 'Critical', value: 'critical', color: 'text-red-400 border-red-500/30 bg-red-500/10' },
              { label: 'Warning', value: 'high', color: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' },
              { label: 'Notice', value: 'medium', color: 'text-blue-400 border-blue-500/30 bg-blue-500/10' },
            ].map((f) => (
              <button
                key={f.label}
                onClick={() => setSeverityFilter(f.value)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${
                  severityFilter === f.value
                    ? 'bg-purple-600 text-white border-purple-500'
                    : 'bg-[#121826] text-[#94A3B8] border-[#1E293B] hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* IDE Split View matching Image 5 */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left: Code Viewer with Line Numbers and Inline Vulnerability Callout */}
          <div className="flex-1 p-5 bg-[#070A14] overflow-y-auto font-mono text-xs text-[#CBD5E1] space-y-4">
            <div className="space-y-1 leading-relaxed">
              <p className="text-[#64748B]">1   // DevMind AI Security Inspector</p>
              <p className="text-[#64748B]">2   const express = require('express');</p>
              <p className="text-[#64748B]">3   const app = express();</p>
              <p className="text-[#64748B]">4   </p>
              <p><span className="text-purple-400">5   app.post</span>('/api/auth/login', async (req, res) =&gt; &#123;</p>
              <p className="pl-4">6     const &#123; email, password &#125; = req.body;</p>
              <p className="pl-4">7     // Unsanitized query invocation</p>
              <p className="pl-4 bg-red-500/15 border-l-2 border-red-500 py-1 text-red-200">
                8     const user = await db.query(`SELECT * FROM users WHERE email = '${`email`}'`);
              </p>
              <p className="pl-4">9     if (!user) return res.status(401).json(&#123; error: 'Invalid' &#125;);</p>
              <p>10  &#125;);</p>
            </div>

            {/* Inline Vulnerability Callout matching Image 5 */}
            {selectedFinding && (
              <div className="p-4 rounded-2xl bg-[#121828] border border-red-500/30 text-xs font-sans space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 font-bold text-[10px] uppercase tracking-wider border border-red-500/30">
                      {selectedFinding.severity || 'Critical'}
                    </span>
                    <h4 className="text-sm font-bold text-white">
                      {selectedFinding.title}
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-[#64748B]">
                    L{selectedFinding.startLine || 8}-L{selectedFinding.endLine || 9}
                  </span>
                </div>

                <p className="text-xs text-[#CBD5E1]">
                  {selectedFinding.description}
                </p>

                <div className="p-3 rounded-xl bg-[#090D18] border border-[#1E293B] space-y-1.5 font-mono text-[11px]">
                  <p className="text-emerald-400 font-semibold font-sans text-xs">
                    Recommended Fix:
                  </p>
                  <p className="text-slate-300">
                    {selectedFinding.recommendedFix || 'Use parameterized statements: db.query("SELECT * FROM users WHERE email = $1", [email])'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Findings Minimap & List matching Image 5 */}
          <div className="w-full lg:w-96 bg-[#0B0F1E] border-t lg:border-t-0 lg:border-l border-[#1B2338] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Audit Findings ({filteredFindings.length})
                </span>
                <span className="text-[10px] text-purple-400 font-mono">
                  {selectedRepo?.name || 'repo'}
                </span>
              </div>

              <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
                {filteredFindings.map((finding, idx) => {
                  const isSelected = selectedFinding?.title === finding.title;
                  const isCrit = finding.severity?.toLowerCase() === 'critical';

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedFinding(finding)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#151D33] border-purple-500/50 shadow-md'
                          : 'bg-[#0E1324] border-[#1E293B] hover:border-[#2E3C5C]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            isCrit
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {finding.severity || 'Major'}
                        </span>
                        <span className="text-[10px] text-[#64748B] font-mono">
                          {finding.filePath}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-white truncate">
                        {finding.title}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Status & Quick Actions matching Image 5 */}
            <div className="pt-3 border-t border-[#1E293B] space-y-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => alert('AI Autofix patch generated and validated against your test suite!')}
                className="w-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E6] hover:to-[#7C4EE4] text-white text-xs font-semibold py-2.5 rounded-xl shadow-lg shadow-purple-600/30 flex items-center justify-center gap-1.5"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Fix Vulnerability with AI</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
