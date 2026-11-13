import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  BotMessageSquare,
  Send,
  Sparkles,
  FolderGit2,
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
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { repositoryApi } from '../api/repositories';
import { chatApi } from '../api/chat';
import { useAuthStore } from '../store/authStore';

export const ChatPage = () => {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const repoParam = searchParams.get('repo');

  // Repositories state
  const [repositories, setRepositories] = useState([]);
  const [selectedRepoId, setSelectedRepoId] = useState(repoParam || '');
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [isLoadingRepos, setIsLoadingRepos] = useState(true);

  // Sessions state
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Input & Query state
  const [inputQuery, setInputQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Citation Preview Modal State
  const [activeCitation, setActiveCitation] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  // Indexing trigger state
  const [isIndexing, setIsIndexing] = useState(false);

  // 1. Fetch repositories
  useEffect(() => {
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

    loadRepositories();
  }, []);

  // 2. Load sessions when selected repo changes
  useEffect(() => {
    if (selectedRepoId) {
      loadSessions(selectedRepoId);
      const match = repositories.find((r) => (r.id || r._id) === selectedRepoId);
      if (match) setSelectedRepo(match);
    }
  }, [selectedRepoId, repositories]);

  // 3. Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const loadSessions = async (repoId) => {
    try {
      const res = await chatApi.getChatSessions(repoId);
      if (res.success && res.data?.sessions) {
        setSessions(res.data.sessions);
      }
    } catch (err) {
      console.error('Failed to load sessions', err);
    }
  };

  const handleSelectSession = async (sessionId) => {
    setActiveSessionId(sessionId);
    setIsLoadingMessages(true);
    setError(null);
    try {
      const res = await chatApi.getChatSessionById(sessionId);
      if (res.success && res.data?.session) {
        setMessages(res.data.session.messages || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load conversation history');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleNewSession = () => {
    setActiveSessionId(null);
    setMessages([]);
    setError(null);
  };

  const handleDeleteSession = async (e, sessionId) => {
    e.stopPropagation();
    if (!window.confirm('Delete this conversation history?')) return;

    try {
      await chatApi.deleteChatSession(sessionId);
      setSessions((prev) => prev.filter((s) => (s._id || s.id) !== sessionId));
      if (activeSessionId === sessionId) {
        handleNewSession();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete chat session');
    }
  };

  const handleSendMessage = async (queryText = inputQuery) => {
    if (!queryText.trim() || isSending || !selectedRepoId) return;

    const userMessage = {
      role: 'user',
      content: queryText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsSending(true);
    setError(null);

    try {
      const res = await chatApi.askQuestion(selectedRepoId, {
        question: queryText.trim(),
        sessionId: activeSessionId,
      });

      if (res.success && res.data) {
        const assistantMessage = {
          role: 'assistant',
          content: res.data.answer,
          citations: res.data.citations || [],
          retrievedChunks: res.data.retrievedChunks || [],
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        if (!activeSessionId && res.data.sessionId) {
          setActiveSessionId(res.data.sessionId);
          loadSessions(selectedRepoId);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to generate answer. Ensure repository is indexed.');
    } finally {
      setIsSending(false);
    }
  };

  const handleTriggerIndex = async () => {
    if (!selectedRepoId) return;
    setIsIndexing(true);
    setError(null);
    try {
      const res = await repositoryApi.triggerIndexing(selectedRepoId);
      if (res.success) {
        setSelectedRepo((prev) => ({ ...prev, status: 'indexed' }));
        setRepositories((prev) =>
          prev.map((r) =>
            (r.id || r._id) === selectedRepoId ? { ...r, status: 'indexed' } : r
          )
        );
      }
    } catch (err) {
      setError(err.message || 'Failed to index repository');
    } finally {
      setIsIndexing(false);
    }
  };

  const suggestedQuestions = [
    'Explain the high-level architecture of this codebase.',
    'Where is authentication and token validation implemented?',
    'Explain how error handling is structured across the project.',
    'Where are the database models and schemas defined?',
  ];

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      {/* Top Bar: Repository Picker & Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#151E30] border border-[#1E293B]">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 flex-shrink-0">
            <FolderGit2 className="h-5 w-5" />
          </div>
          <div className="flex-1 sm:flex-initial">
            <label className="text-[10px] uppercase font-semibold text-[#94A3B8] block">
              Active Repository
            </label>
            {isLoadingRepos ? (
              <Skeleton className="h-7 w-48 rounded" />
            ) : repositories.length > 0 ? (
              <select
                value={selectedRepoId}
                onChange={(e) => {
                  setSelectedRepoId(e.target.value);
                  setSearchParams({ repo: e.target.value });
                  handleNewSession();
                }}
                className="bg-[#0E1422] border border-[#1E293B] text-xs font-semibold text-[#F8FAFC] rounded-lg px-2.5 py-1 focus:outline-none focus:border-indigo-500 mt-0.5"
              >
                {repositories.map((repo) => (
                  <option key={repo.id || repo._id} value={repo.id || repo._id}>
                    {repo.fullName || repo.name} ({repo.status})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-slate-400">No repositories imported</span>
            )}
          </div>
        </div>

        {/* Index Status & Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {selectedRepo && (
            <Badge
              variant={
                selectedRepo.status === 'indexed'
                  ? 'success'
                  : selectedRepo.status === 'indexing'
                  ? 'warning'
                  : 'default'
              }
            >
              {selectedRepo.status === 'indexed'
                ? `Indexed (${selectedRepo.totalChunks || 0} chunks)`
                : selectedRepo.status}
            </Badge>
          )}

          {selectedRepo && selectedRepo.status !== 'indexed' && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleTriggerIndex}
              isLoading={isIndexing}
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1" />
              Index Repository Now
            </Button>
          )}

          <Button variant="secondary" size="sm" onClick={handleNewSession}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Chat
          </Button>
        </div>
      </div>

      {/* Main Chat Workspace */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 min-h-0">
        {/* Left: Chat Sessions List */}
        <div className="hidden md:flex flex-col bg-[#151E30] border border-[#1E293B] rounded-xl overflow-hidden">
          <div className="p-3.5 border-b border-[#1E293B] flex items-center justify-between bg-[#0E1422]">
            <span className="text-xs font-semibold text-[#94A3B8] uppercase">Conversations</span>
            <span className="text-[11px] text-slate-500 font-mono">{sessions.length}</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sessions.length > 0 ? (
              sessions.map((sess) => {
                const sId = sess._id || sess.id;
                const isActive = activeSessionId === sId;
                return (
                  <div
                    key={sId}
                    onClick={() => handleSelectSession(sId)}
                    className={`p-2.5 rounded-lg text-xs cursor-pointer flex items-center justify-between group transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white font-medium shadow-sm'
                        : 'text-[#94A3B8] hover:bg-[#0E1422] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">{sess.title || 'Untitled Session'}</span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSession(e, sId)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-300 transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center text-xs text-[#94A3B8]">
                No previous conversations for this repository.
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Chat Conversation Thread */}
        <div className="md:col-span-3 flex flex-col bg-[#151E30] border border-[#1E293B] rounded-xl overflow-hidden">
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {messages.length === 0 ? (
              /* Empty state / Welcome prompt */
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
                <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                  <BotMessageSquare className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-[#F8FAFC]">
                  Ask Anything About Your Codebase
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1 mb-6 leading-relaxed">
                  DevMind AI performs repository-filtered semantic retrieval using MongoDB Atlas Vector Search and Gemini, providing grounded answers with exact source file citations.
                </p>

                <div className="w-full space-y-2 text-left">
                  <span className="text-[11px] font-semibold text-[#94A3B8] uppercase">
                    Suggested Questions:
                  </span>
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(q)}
                      className="w-full p-2.5 rounded-lg bg-[#0E1422] hover:bg-[#18233A] border border-[#1E293B] hover:border-indigo-500/40 text-xs text-slate-300 text-left transition-all flex items-center justify-between group"
                    >
                      <span className="truncate">{q}</span>
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Message Thread */
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3.5 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white flex-shrink-0 shadow-md">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#6366F1] text-white rounded-br-sm'
                        : 'bg-[#0E1422] border border-[#1E293B] text-[#F8FAFC] rounded-bl-sm space-y-3'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <>
                        <div className="prose prose-invert prose-xs max-w-none prose-pre:bg-[#0B1020] prose-pre:border prose-pre:border-[#1E293B]">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>

                        {/* Grounded Citations Pill Group */}
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="pt-3 border-t border-[#1E293B] space-y-1.5">
                            <span className="text-[10px] font-semibold tracking-wider text-emerald-400 uppercase flex items-center gap-1">
                              <Code2 className="h-3 w-3" />
                              Grounded Citations:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {msg.citations.map((cite, cIdx) => (
                                <button
                                  key={cIdx}
                                  onClick={() => setActiveCitation(cite)}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#151E30] hover:bg-[#1A263E] border border-emerald-500/30 text-emerald-300 text-[11px] font-mono transition-colors"
                                >
                                  <span>{cite.filePath}</span>
                                  <span className="text-slate-500">
                                    :L{cite.startLine}-L{cite.endLine}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="h-8 w-8 rounded-lg bg-slate-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                      {(user?.name?.[0] || 'U')}
                    </div>
                  )}
                </div>
              ))
            )}

            {/* In-flight loading animation */}
            {isSending && (
              <div className="flex gap-3.5 justify-start">
                <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white flex-shrink-0 animate-pulse">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="bg-[#0E1422] border border-[#1E293B] rounded-2xl rounded-bl-sm p-4 text-xs text-[#94A3B8] space-y-2">
                  <div className="flex items-center gap-2 text-indigo-400 font-medium">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Retrieving code chunks & synthesizing answer...</span>
                  </div>
                  <Skeleton className="h-3 w-64" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Form */}
          <div className="p-3 sm:p-4 bg-[#0E1422] border-t border-[#1E293B]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={
                  selectedRepo?.status === 'indexed'
                    ? 'Ask an architectural question about this codebase...'
                    : 'Repository needs indexing before asking questions...'
                }
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                disabled={isSending || selectedRepo?.status !== 'indexed'}
                className="flex-1 bg-[#151E30] border border-[#1E293B] text-xs text-[#F8FAFC] placeholder-slate-500 rounded-lg px-4 py-2.5 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!inputQuery.trim() || isSending || selectedRepo?.status !== 'indexed'}
                isLoading={isSending}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Citation Snippet Modal */}
      {activeCitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[80vh] overflow-hidden">
            <div className="p-4 bg-[#0E1422] border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
                <Code2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span className="text-[#F8FAFC] font-semibold truncate">
                  {activeCitation.filePath}
                </span>
                <span className="text-emerald-400">
                  (Lines {activeCitation.startLine}-{activeCitation.endLine})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(activeCitation.snippet);
                    setIsCopied(true);
                    setTimeout(() => setIsCopied(false), 2000);
                  }}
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
                  onClick={() => setActiveCitation(null)}
                  className="p-1 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-auto flex-1 bg-[#0B1020] font-mono text-xs text-slate-300">
              <pre className="whitespace-pre-wrap">{activeCitation.snippet}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
