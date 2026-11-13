import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Sparkles,
  Plus,
  Trash2,
  FileCode2,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Code2,
  Copy,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  FolderGit2,
  Terminal,
  Clock,
  Layers,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { BrandLogo } from '../components/ui/BrandLogo';
import { repositoryApi } from '../api/repositories';
import { chatApi } from '../api/chat';
import { useAuthStore } from '../store/authStore';

export const ChatPage = () => {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const repoParam = searchParams.get('repo');
  const initialQuery = searchParams.get('q');

  // Repositories
  const [repositories, setRepositories] = useState([]);
  const [selectedRepoId, setSelectedRepoId] = useState(repoParam || '');
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [isLoadingRepos, setIsLoadingRepos] = useState(true);

  // Sessions
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Input & Query
  const [inputQuery, setInputQuery] = useState(initialQuery || '');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [expandedCitations, setExpandedCitations] = useState({});
  const messagesEndRef = useRef(null);

  // Citation modal
  const [activeCitation, setActiveCitation] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  // 1. Load repositories
  useEffect(() => {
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
          } else if (selectedRepoId) {
            const found = repos.find((r) => (r.id || r._id) === selectedRepoId);
            if (found) setSelectedRepo(found);
          }
        }
      } catch (err) {
        console.error('Failed to load repositories', err);
      } finally {
        setIsLoadingRepos(false);
      }
    };
    loadRepositories();
  }, [selectedRepoId]);

  // 2. Load sessions
  useEffect(() => {
    loadSessions();
  }, [selectedRepoId]);

  const loadSessions = async () => {
    try {
      const res = await chatApi.getSessions();
      if (res.success && res.data?.sessions) {
        setSessions(res.data.sessions);
      }
    } catch (err) {
      console.error('Failed to load chat sessions', err);
    }
  };

  // Scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleStartNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setError(null);
    setInputQuery('');
  };

  const handleSelectSession = async (session) => {
    setActiveSessionId(session.id || session._id);
    setIsLoadingMessages(true);
    setError(null);
    try {
      const res = await chatApi.getSessionById(session.id || session._id);
      if (res.success && res.data?.session) {
        setMessages(res.data.session.messages || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load conversation messages');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleDeleteSession = async (sessionId, e) => {
    e.stopPropagation();
    try {
      await chatApi.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => (s.id || s._id) !== sessionId));
      if (activeSessionId === sessionId) {
        handleStartNewChat();
      }
    } catch (err) {
      console.error('Failed to delete session', err);
    }
  };

  const handleSendMessage = async (customPrompt) => {
    const questionText = customPrompt || inputQuery;
    if (!questionText.trim()) return;

    if (!selectedRepoId) {
      setError('Please select an imported repository to ask questions.');
      return;
    }

    const userMessage = { role: 'user', content: questionText.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsSending(true);
    setError(null);

    try {
      const res = await chatApi.sendMessage(selectedRepoId, {
        question: questionText.trim(),
        sessionId: activeSessionId || undefined,
      });

      if (res.success && res.data) {
        const assistantMessage = {
          role: 'assistant',
          content: res.data.answer,
          citations: res.data.citations || [],
        };
        setMessages((prev) => [...prev, assistantMessage]);

        if (res.data.sessionId && !activeSessionId) {
          setActiveSessionId(res.data.sessionId);
          loadSessions();
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to generate answer. Ensure repository is indexed.');
    } finally {
      setIsSending(false);
    }
  };

  const toggleCitationDrawer = (msgIndex) => {
    setExpandedCitations((prev) => ({
      ...prev,
      [msgIndex]: !prev[msgIndex],
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col rounded-3xl bg-[#090D1A] border border-[#1B2338] shadow-2xl overflow-hidden">
      {/* ======================================================== */}
      {/* 1. TOP HEADER matching Image 4 (Cody Chat)               */}
      {/* ======================================================== */}
      <div className="h-16 bg-[#0C1122] border-b border-[#1B2338] px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>DevMind Chat</span>
              <span className="text-[10px] text-purple-400 font-mono bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
                v2.5 Flash RAG
              </span>
            </h2>
            <p className="text-[11px] text-[#64748B] hidden sm:block">
              Answers code questions and writes code for you by leveraging your entire codebase and the code graph.
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleStartNewChat}
          className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl shadow-md shadow-purple-600/30 flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New chat</span>
        </Button>
      </div>

      {/* ======================================================== */}
      {/* 2. CHAT CONTAINER: Sessions Sidebar + Message Thread     */}
      {/* ======================================================== */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sessions Sidebar matching Image 4 */}
        <div className="w-64 bg-[#0A0E1A] border-r border-[#1B2338] flex flex-col hidden md:flex">
          <div className="p-4 border-b border-[#1B2338] flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Chats
            </span>
            <span className="text-[10px] text-[#64748B] font-mono">
              {sessions.length} sessions
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#64748B]">
                No previous chat sessions yet.
              </div>
            ) : (
              sessions.map((sess) => {
                const isActive = activeSessionId === (sess.id || sess._id);
                return (
                  <div
                    key={sess.id || sess._id}
                    onClick={() => handleSelectSession(sess)}
                    className={`p-3 rounded-xl cursor-pointer transition-all flex items-start justify-between group ${
                      isActive
                        ? 'bg-[#141C30] border border-purple-500/30 text-white shadow-md'
                        : 'text-[#94A3B8] hover:bg-[#101626] hover:text-white'
                    }`}
                  >
                    <div className="min-w-0 pr-2 space-y-1">
                      <p className="text-xs font-semibold truncate">
                        {sess.title || 'Codebase exploration'}
                      </p>
                      <p className="text-[10px] text-[#64748B] flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        <span>recently</span>
                      </p>
                    </div>

                    <button
                      onClick={(e) => handleDeleteSession(sess.id || sess._id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-[#64748B] hover:text-red-400 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Main Chat Thread matching Image 4 */}
        <div className="flex-1 flex flex-col bg-[#070A14] overflow-hidden">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {messages.length === 0 ? (
              /* Empty State matching Image 4 */
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
                <div className="mb-4">
                  <BrandLogo className="h-16 w-16 shadow-xl shadow-purple-500/20 border-purple-500/40" />
                </div>
                <h3 className="text-lg font-bold text-white">
                  Ask anything about your codebase
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1.5 mb-6 leading-relaxed">
                  DevMind AI performs repository-filtered semantic retrieval using MongoDB Atlas Vector Search and Gemini, providing grounded answers with exact source file citations.
                </p>

                <div className="w-full space-y-2 text-left">
                  <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                    Suggested Questions:
                  </span>
                  {[
                    'Are there any tests in this codebase?',
                    'Explain the project architecture and main components.',
                    'Where is authentication and JWT validation implemented?',
                    'Identify potential performance bottlenecks or security gaps.',
                  ].map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(q)}
                      className="w-full p-3 rounded-xl bg-[#0F1528] hover:bg-[#161F38] border border-[#1E293B] hover:border-purple-500/40 text-xs text-slate-200 text-left transition-all flex items-center justify-between group"
                    >
                      <span className="truncate">{q}</span>
                      <Sparkles className="h-3.5 w-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Message Thread matching Image 4 */
              messages.map((msg, idx) => {
                const isAssistant = msg.role === 'assistant';
                const isDrawerOpen = expandedCitations[idx];
                const citations = msg.citations || [];

                return (
                  <div key={idx} className="space-y-3">
                    {/* User Question */}
                    {!isAssistant && (
                      <div className="p-4 rounded-2xl bg-[#0F1528] border border-[#1E293B] text-sm text-white font-medium max-w-3xl">
                        {msg.content}
                      </div>
                    )}

                    {/* Assistant Response with "Read X files" drawer matching Image 4 */}
                    {isAssistant && (
                      <div className="space-y-3 max-w-4xl">
                        {/* Collapsible Citation Drawer matching Image 4 ("Read 10 files ▾") */}
                        {citations.length > 0 && (
                          <div className="rounded-xl bg-[#0C1122] border border-[#1E293B] overflow-hidden">
                            <button
                              onClick={() => toggleCitationDrawer(idx)}
                              className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white hover:bg-[#131B30] transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <FileCode2 className="h-3.5 w-3.5 text-purple-400" />
                                <span>Read {citations.length} files</span>
                              </div>
                              {isDrawerOpen ? (
                                <ChevronUp className="h-4 w-4 text-[#64748B]" />
                              ) : (
                                <ChevronDown className="h-4 w-4 text-[#64748B]" />
                              )}
                            </button>

                            {/* Expanded list of read source files */}
                            {isDrawerOpen && (
                              <div className="p-3 border-t border-[#1E293B] bg-[#080C18] space-y-2">
                                <p className="text-[10px] text-[#64748B]">
                                  Grounded code chunks retrieved from MongoDB Atlas Vector Search:
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {citations.map((cite, cIdx) => (
                                    <button
                                      key={cIdx}
                                      onClick={() => setActiveCitation(cite)}
                                      className="p-2 rounded-lg bg-[#11172A] hover:bg-[#18223D] border border-[#232F4A] text-left text-xs text-purple-300 font-mono transition-colors flex items-center justify-between"
                                    >
                                      <span className="truncate">{cite.filePath}</span>
                                      <span className="text-[10px] text-[#64748B] ml-2 flex-shrink-0">
                                        L{cite.startLine}-L{cite.endLine}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Grounded Assistant Answer */}
                        <div className="p-5 rounded-2xl bg-[#0C1122] border border-[#1E293B] text-xs text-[#E2E8F0] leading-relaxed space-y-3 shadow-md">
                          <div className="prose prose-invert prose-xs max-w-none prose-pre:bg-[#070A14] prose-pre:border prose-pre:border-[#1E293B]">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* In-flight loading animation */}
            {isSending && (
              <div className="space-y-2 max-w-2xl">
                <div className="p-4 rounded-xl bg-[#0C1122] border border-[#1E293B] flex items-center gap-3 text-xs text-purple-400">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Synthesizing grounded answer using Gemini 2.5 Flash & code graph...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ======================================================== */}
          {/* 3. BOTTOM FLOATING PROMPT INPUT matching Image 4         */}
          {/* ======================================================== */}
          <div className="p-4 bg-[#090D1A] border-t border-[#1B2338]">
            <div className="max-w-4xl mx-auto rounded-2xl bg-[#11182C] border border-[#232F4A] focus-within:border-purple-500/60 p-2 shadow-2xl transition-all">
              {/* Repository Selector Chip inside input */}
              <div className="flex items-center gap-2 px-2 pb-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#19223D] border border-[#2B3B60] text-[11px] text-[#CBD5E1] font-mono">
                  <FolderGit2 className="h-3 w-3 text-purple-400" />
                  <select
                    value={selectedRepoId}
                    onChange={(e) => {
                      setSelectedRepoId(e.target.value);
                      const found = repositories.find((r) => (r.id || r._id) === e.target.value);
                      if (found) setSelectedRepo(found);
                    }}
                    className="bg-transparent border-none text-[#CBD5E1] focus:outline-none cursor-pointer pr-2"
                  >
                    {repositories.map((r) => (
                      <option key={r.id || r._id} value={r.id || r._id} className="bg-[#111827] text-white">
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Textarea & Send button matching Image 4 */}
              <div className="flex items-center gap-2 px-2">
                <input
                  type="text"
                  placeholder="Ask anything about your codebase..."
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  className="flex-1 bg-transparent border-none text-xs text-white placeholder-[#64748B] focus:outline-none py-1"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputQuery.trim() || isSending}
                  className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white shadow-md shadow-purple-600/30 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Citation Inspector Modal */}
      {activeCitation && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0C1122] border border-[#1E293B] rounded-2xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="h-14 px-6 border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode2 className="h-4 w-4 text-purple-400" />
                <span className="text-xs font-mono font-bold text-white">
                  {activeCitation.filePath}
                </span>
                <span className="text-[10px] text-purple-400 font-mono bg-purple-500/10 px-2 py-0.5 rounded">
                  L{activeCitation.startLine}-L{activeCitation.endLine}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => copyToClipboard(activeCitation.snippet || activeCitation.content)}
                  className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#151E30]"
                >
                  {isCopied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setActiveCitation(null)}
                  className="p-1.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-[#151E30]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="p-4 overflow-y-auto font-mono text-xs bg-[#070A14] text-slate-200">
              <pre className="whitespace-pre-wrap leading-relaxed">
                {activeCitation.snippet || activeCitation.content}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
