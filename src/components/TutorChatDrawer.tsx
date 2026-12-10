import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  History,
  LogIn,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { AppContextState, ChatConversation, ChatMessage, SourceCitation } from '../types';
import type { AIStatusPayload } from './AdminAISettingsView';
import { FormattedText } from './FormattedText';

const CHAT_STORAGE_KEY = 'staffcraft_tutor_conversations_v1';

const MODE_A_COMMANDS = [
  'Explain Like a Beginner',
  'Give an Example',
  'Explain with a Real Recruitment Scenario',
  'Compare Two Concepts',
  'Ask Me Questions',
  'Give Me a Quiz',
  'Revise This Topic',
  'Teach the Next Concept',
];

const MODE_B_COMMANDS = [
  'Analyze Active JD',
  'Generate Boolean String',
  'Prepare Screening Questions',
  'Draft Candidate Email',
  'Create Submission Summary',
  'Explain Work Auth Docs',
];

const MODE_A_SUGGESTIONS = [
  'What is US IT recruitment?',
  'Explain C2C in simple language.',
  'What is the difference between W2 and 1099?',
  'What does I-94 specify?',
  'What is CPT and OPT?',
  'What is the difference between a DBA and an Apps DBA?',
];

const MODE_B_SUGGESTIONS = [
  'Analyze the current screen JD into mandatory and desirable skills.',
  'Build a Boolean search string for a Senior .NET Azure Developer.',
  'Draft a candidate call script for screening an H-1B consultant.',
  'Calculate margin: $105/hr bill rate vs $72/hr W2 (18% burden).',
];

interface TutorChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  appContext: AppContextState;
  learnerStats: {
    completedCount: number;
    totalCount: number;
    quizAccuracy: number;
    weakAreas: string[];
    masteredTopics: string[];
  };
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onOpenSettings: () => void;
  aiStatus: AIStatusPayload | null;
  onRefreshAIStatus: () => void;
}

function createConversation(mode: 'tutor' | 'assistant' = 'tutor'): ChatConversation {
  return {
    id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: mode === 'tutor' ? 'Fresher Learning Session' : 'Recruitment Workspace',
    mode,
    createdAt: new Date().toISOString(),
    messages: [],
  };
}

function loadLocalConversations(): ChatConversation[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [createConversation('tutor')];
    const parsed = JSON.parse(raw) as ChatConversation[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [createConversation('tutor')];
  } catch {
    return [createConversation('tutor')];
  }
}

export function TutorChatDrawer({
  isOpen,
  onClose,
  appContext,
  learnerStats,
  pendingPrompt,
  onConsumePendingPrompt,
  onOpenSettings,
  aiStatus,
  onRefreshAIStatus,
}: TutorChatDrawerProps) {
  const { user, authReady, ensureUserProfile, signInWithGoogle } = useAuth();

  const [localConversations, setLocalConversations] = useState<ChatConversation[]>(loadLocalConversations);
  const [cloudConversations, setCloudConversations] = useState<ChatConversation[]>([]);
  const [cloudMessages, setCloudMessages] = useState<ChatMessage[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>(() => loadLocalConversations()[0].id);
  const [streamingOverlay, setStreamingOverlay] = useState<{
    convId: string;
    userMsg: ChatMessage;
    assistantMsg: ChatMessage;
  } | null>(null);

  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<{ text: string; quickCommand?: string } | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const seededUidRef = useRef<string | null>(null);
  const isOnline = useOnlineStatus();

  // Persist guest conversations locally when signed out
  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(localConversations.slice(0, 20)));
    } catch {
      // Ignore storage error
    }
  }, [localConversations, user]);

  // Helper: create conversation doc in Firestore
  const ensureCloudConversation = useCallback(
    async (uid: string, conv: Pick<ChatConversation, 'id' | 'title' | 'mode'>, messageCount = 0) => {
      await ensureUserProfile();
      const convPath = `users/${uid}/conversations/${conv.id}`;
      try {
        await setDoc(doc(db, 'users', uid, 'conversations', conv.id), {
          userId: uid,
          title: (conv.title || 'Learning Session').slice(0, 140),
          mode: conv.mode === 'assistant' ? 'assistant' : 'tutor',
          messageCount: Math.max(0, Math.min(500, messageCount)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, convPath);
      }
    },
    [ensureUserProfile]
  );

  const writeCloudMessage = useCallback(
    async (uid: string, convId: string, msg: ChatMessage) => {
      const msgPath = `users/${uid}/conversations/${convId}/messages/${msg.id}`;
      const payload: Record<string, unknown> = {
        userId: uid,
        conversationId: convId,
        role: msg.role,
        content: msg.content.slice(0, 20000),
        piiRedactedCount: Math.max(0, Math.min(500, Math.round(msg.piiRedactedCount ?? 0))),
        approvedForExternalUse: Boolean(msg.approvedForExternalUse),
        isError: Boolean(msg.isError),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (msg.sources && msg.sources.length > 0) {
        payload.sources = msg.sources.slice(0, 10).map((s) => ({
          docName: String(s.docName || ''),
          referenceLabel: String(s.referenceLabel || ''),
          requiresVerification: Boolean(s.requiresVerification),
          verificationReason: String(s.verificationReason || ''),
          excerpt: String(s.excerpt || ''),
        }));
      }
      try {
        await setDoc(doc(db, 'users', uid, 'conversations', convId, 'messages', msg.id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, msgPath);
      }
    },
    []
  );

  // Cloud conversations listener when signed in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      seededUidRef.current = null;
      setCloudConversations([]);
      setCloudMessages([]);
      setLocalConversations((prev) => {
        if (prev.length === 0) return [createConversation('tutor')];
        return prev;
      });
      return;
    }

    const convsPath = `users/${user.uid}/conversations`;
    const q = query(collection(db, 'users', user.uid, 'conversations'), where('userId', '==', user.uid), limit(30));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: Array<ChatConversation & { updatedAtMs: number; messageCount: number }> = snapshot.docs.map((d) => {
          const data = d.data();
          const created =
            typeof data.createdAt?.toDate === 'function'
              ? (data.createdAt.toDate() as Date).toISOString()
              : new Date().toISOString();
          const updatedAtMs =
            typeof data.updatedAt?.toMillis === 'function' ? (data.updatedAt.toMillis() as number) : Date.now();
          return {
            id: d.id,
            title: String(data.title || 'Learning Session'),
            mode: data.mode === 'assistant' ? 'assistant' : 'tutor',
            createdAt: created,
            messages: [],
            updatedAtMs,
            messageCount: Number(data.messageCount || 0),
          };
        });
        list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);

        if (list.length === 0 && seededUidRef.current !== user.uid) {
          seededUidRef.current = user.uid;
          const guestConvs = loadLocalConversations().filter((c) => c.messages.length > 0);
          if (guestConvs.length > 0) {
            const firstGuest = guestConvs[0];
            void (async () => {
              await ensureCloudConversation(user.uid, firstGuest, firstGuest.messages.length);
              for (const m of firstGuest.messages.slice(0, 40)) {
                await writeCloudMessage(user.uid, firstGuest.id, m);
              }
              setActiveConvId(firstGuest.id);
            })();
          } else {
            const starter = createConversation('tutor');
            void ensureCloudConversation(user.uid, starter, 0).then(() => {
              setActiveConvId(starter.id);
            });
          }
          return;
        }

        seededUidRef.current = user.uid;
        setCloudConversations(list);
        setActiveConvId((prevId) => {
          if (list.some((c) => c.id === prevId)) return prevId;
          return list[0]?.id ?? prevId;
        });
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, convsPath);
      }
    );

    return () => unsub();
  }, [authReady, user, ensureCloudConversation, writeCloudMessage]);

  const activeConv = useMemo(() => {
    if (user) {
      const found = cloudConversations.find((c) => c.id === activeConvId) ?? cloudConversations[0];
      return found ?? createConversation('tutor');
    }
    return localConversations.find((c) => c.id === activeConvId) ?? localConversations[0];
  }, [user, cloudConversations, localConversations, activeConvId]);

  const activeConvExistsInCloud = Boolean(user && cloudConversations.some((c) => c.id === activeConv.id));

  // Cloud messages listener for active conversation
  useEffect(() => {
    if (!authReady || !user || !activeConvExistsInCloud) {
      setCloudMessages([]);
      return;
    }

    const msgsPath = `users/${user.uid}/conversations/${activeConv.id}/messages`;
    const q = query(
      collection(db, 'users', user.uid, 'conversations', activeConv.id, 'messages'),
      where('userId', '==', user.uid),
      limit(200)
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const items: Array<ChatMessage & { createdMs: number }> = snapshot.docs.map((d) => {
          const data = d.data();
          const createdDate = typeof data.createdAt?.toDate === 'function' ? (data.createdAt.toDate() as Date) : new Date();
          return {
            id: d.id,
            role: data.role === 'assistant' ? 'assistant' : 'user',
            content: String(data.content || ''),
            timestamp: createdDate.toISOString(),
            sources: Array.isArray(data.sources) ? (data.sources as SourceCitation[]) : undefined,
            piiRedactedCount: typeof data.piiRedactedCount === 'number' ? data.piiRedactedCount : undefined,
            approvedForExternalUse: Boolean(data.approvedForExternalUse),
            isError: Boolean(data.isError),
            createdMs: createdDate.getTime(),
          };
        });
        items.sort((a, b) => a.createdMs - b.createdMs);
        setCloudMessages(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, msgsPath);
      }
    );

    return () => unsub();
  }, [authReady, user, activeConv.id, activeConvExistsInCloud]);

  const displayedMessages = useMemo(() => {
    const base = user ? cloudMessages : activeConv.messages;
    if (!streamingOverlay || streamingOverlay.convId !== activeConv.id) {
      return base;
    }
    const existingIds = new Set(base.map((m) => m.id));
    const additions: ChatMessage[] = [];
    if (!existingIds.has(streamingOverlay.userMsg.id)) additions.push(streamingOverlay.userMsg);
    if (!existingIds.has(streamingOverlay.assistantMsg.id)) additions.push(streamingOverlay.assistantMsg);
    return [...base, ...additions];
  }, [user, cloudMessages, activeConv.id, activeConv.messages, streamingOverlay]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, displayedMessages.length]);

  const sendMessage = useCallback(
    async (textToSend: string, quickCommand?: string) => {
      const clean = textToSend.trim();
      if (!clean || streaming) return;

      setLastFailedPrompt(null);
      const nowMs = Date.now();
      const userMsg: ChatMessage = {
        id: `u_${nowMs}`,
        role: 'user',
        content: quickCommand ? `${quickCommand}: ${clean}` : clean,
        timestamp: new Date().toISOString(),
      };

      const assistantMsgId = `a_${nowMs + 1}`;
      const placeholderMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        approvedForExternalUse: false,
      };

      const prevMessages = user ? cloudMessages : activeConv.messages;
      const updatedTitle =
        prevMessages.length === 0 ? clean.slice(0, 42) + (clean.length > 42 ? '...' : '') : activeConv.title;

      if (user) {
        if (!activeConvExistsInCloud) {
          await ensureCloudConversation(user.uid, { ...activeConv, title: updatedTitle }, 0);
        }
        setStreamingOverlay({
          convId: activeConv.id,
          userMsg,
          assistantMsg: placeholderMsg,
        });
      } else {
        setLocalConversations((prev) =>
          prev.map((c) =>
            c.id === activeConv.id
              ? { ...c, title: updatedTitle, messages: [...c.messages, userMsg, placeholderMsg] }
              : c
          )
        );
      }

      setInput('');
      setStreaming(true);

      const historyPayload = prevMessages
        .filter((m) => !m.isError && m.content.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.content }));

      let finalAssistantMsg: ChatMessage = { ...placeholderMsg };

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify({
            message: clean,
            mode: activeConv.mode,
            quickCommand,
            history: historyPayload,
            appContext: {
              screen: appContext.screen,
              title: appContext.title,
              details: appContext.details,
              learnerStats,
            },
          }),
        });

        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
          throw new Error(errData.error || 'Gemini API error');
        }

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let fullText = '';
          let sources: SourceCitation[] = [];
          let piiRedactedCount = 0;
          let piiRedactedTypes: string[] = [];

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split('\n\n');
            buffer = events.pop() ?? '';

            for (const ev of events) {
              const line = ev.trim();
              if (!line.startsWith('data:')) continue;
              const jsonStr = line.slice(5).trim();
              if (!jsonStr) continue;
              const payload = JSON.parse(jsonStr);

              if (payload.type === 'meta') {
                sources = payload.sources ?? [];
                piiRedactedCount = payload.piiRedactedCount ?? 0;
                piiRedactedTypes = payload.piiRedactedTypes ?? [];
              } else if (payload.type === 'chunk') {
                fullText += payload.text ?? '';
                finalAssistantMsg = {
                  ...placeholderMsg,
                  content: fullText,
                  sources,
                  piiRedactedCount,
                  piiRedactedTypes,
                };
                if (user) {
                  setStreamingOverlay({
                    convId: activeConv.id,
                    userMsg,
                    assistantMsg: finalAssistantMsg,
                  });
                } else {
                  setLocalConversations((prev) =>
                    prev.map((c) =>
                      c.id === activeConv.id
                        ? {
                            ...c,
                            messages: c.messages.map((m) =>
                              m.id === assistantMsgId ? finalAssistantMsg : m
                            ),
                          }
                        : c
                    )
                  );
                }
              } else if (payload.type === 'error') {
                throw new Error(payload.error || 'Streaming failed.');
              }
            }
          }
          onRefreshAIStatus();
        } else {
          const data = await res.json();
          finalAssistantMsg = {
            ...placeholderMsg,
            content: data.text ?? '',
            sources: data.sources ?? [],
            piiRedactedCount: data.piiRedactedCount ?? 0,
            piiRedactedTypes: data.piiRedactedTypes ?? [],
          };
          if (!user) {
            setLocalConversations((prev) =>
              prev.map((c) =>
                c.id === activeConv.id
                  ? {
                      ...c,
                      messages: c.messages.map((m) => (m.id === assistantMsgId ? finalAssistantMsg : m)),
                    }
                  : c
              )
            );
          }
          onRefreshAIStatus();
        }

        if (user) {
          await writeCloudMessage(user.uid, activeConv.id, userMsg);
          await writeCloudMessage(user.uid, activeConv.id, finalAssistantMsg);
          const convRef = doc(db, 'users', user.uid, 'conversations', activeConv.id);
          await updateDoc(convRef, {
            title: updatedTitle.slice(0, 140),
            messageCount: Math.min(500, prevMessages.length + 2),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to reach Recruiter Tutor AI.';
        setLastFailedPrompt({ text: clean, quickCommand });
        finalAssistantMsg = { ...placeholderMsg, content: message, isError: true };
        if (!user) {
          setLocalConversations((prev) =>
            prev.map((c) =>
              c.id === activeConv.id
                ? {
                    ...c,
                    messages: c.messages.map((m) => (m.id === assistantMsgId ? finalAssistantMsg : m)),
                  }
                : c
            )
          );
        } else {
          try {
            await writeCloudMessage(user.uid, activeConv.id, userMsg);
            await writeCloudMessage(user.uid, activeConv.id, finalAssistantMsg);
          } catch {
            // Keep UI clean if offline
          }
        }
      } finally {
        setStreamingOverlay(null);
        setStreaming(false);
      }
    },
    [
      user,
      activeConv,
      activeConvExistsInCloud,
      cloudMessages,
      appContext,
      learnerStats,
      onRefreshAIStatus,
      streaming,
      ensureCloudConversation,
      writeCloudMessage,
    ]
  );

  // Auto-trigger when user clicks "Ask Tutor" from another screen
  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const prompt = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(prompt);
    }
  }, [isOpen, pendingPrompt, onConsumePendingPrompt, sendMessage]);

  const handleModeChange = async (mode: 'tutor' | 'assistant') => {
    if (user && activeConvExistsInCloud) {
      const convPath = `users/${user.uid}/conversations/${activeConv.id}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'conversations', activeConv.id), {
          mode,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, convPath);
      }
    } else {
      setLocalConversations((prev) => prev.map((c) => (c.id === activeConv.id ? { ...c, mode } : c)));
    }
  };

  const handleNewConversation = async () => {
    const fresh = createConversation(activeConv.mode);
    if (user) {
      await ensureCloudConversation(user.uid, fresh, 0);
      setActiveConvId(fresh.id);
    } else {
      setLocalConversations((prev) => [fresh, ...prev]);
      setActiveConvId(fresh.id);
    }
    setShowHistory(false);
  };

  const handleClearConversation = async () => {
    if (user && activeConvExistsInCloud) {
      const msgsPath = `users/${user.uid}/conversations/${activeConv.id}/messages`;
      try {
        const snap = await getDocs(
          query(collection(db, 'users', user.uid, 'conversations', activeConv.id, 'messages'), where('userId', '==', user.uid))
        );
        for (const d of snap.docs) {
          await deleteDoc(d.ref);
        }
        await updateDoc(doc(db, 'users', user.uid, 'conversations', activeConv.id), {
          messageCount: 0,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, msgsPath);
      }
    } else {
      setLocalConversations((prev) => prev.map((c) => (c.id === activeConv.id ? { ...c, messages: [] } : c)));
    }
  };

  const handleDeleteConversation = async (convId: string) => {
    if (user) {
      const convPath = `users/${user.uid}/conversations/${convId}`;
      try {
        const snap = await getDocs(
          query(collection(db, 'users', user.uid, 'conversations', convId, 'messages'), where('userId', '==', user.uid))
        );
        for (const d of snap.docs) {
          await deleteDoc(d.ref);
        }
        await deleteDoc(doc(db, 'users', user.uid, 'conversations', convId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, convPath);
      }
    } else {
      setLocalConversations((prev) => {
        const remaining = prev.filter((c) => c.id !== convId);
        return remaining.length > 0 ? remaining : [createConversation('tutor')];
      });
    }
  };

  const handleRegenerateLast = () => {
    const lastUser = [...displayedMessages].reverse().find((m) => m.role === 'user');
    if (!lastUser || streaming) return;
    if (!user) {
      const idx = displayedMessages.findIndex((m) => m.id === lastUser.id);
      setLocalConversations((prev) =>
        prev.map((c) => (c.id === activeConv.id ? { ...c, messages: c.messages.slice(0, idx) } : c))
      );
    }
    setTimeout(() => {
      void sendMessage(lastUser.content);
    }, 50);
  };

  const handleToggleApprove = async (msgId: string) => {
    const target = displayedMessages.find((m) => m.id === msgId);
    if (!target) return;

    if (user && activeConvExistsInCloud) {
      const msgPath = `users/${user.uid}/conversations/${activeConv.id}/messages/${msgId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'conversations', activeConv.id, 'messages', msgId), {
          approvedForExternalUse: !target.approvedForExternalUse,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, msgPath);
      }
    } else {
      setLocalConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === msgId ? { ...m, approvedForExternalUse: !m.approvedForExternalUse } : m
                ),
              }
            : c
        )
      );
    }
  };

  const handleCopy = async (msg: ChatMessage) => {
    if (activeConv.mode === 'assistant' && !msg.approvedForExternalUse) {
      return;
    }
    await navigator.clipboard.writeText(msg.content);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  if (!isOpen) return null;

  const conversationsList = user ? cloudConversations : localConversations;
  const commands = activeConv.mode === 'tutor' ? MODE_A_COMMANDS : MODE_B_COMMANDS;
  const suggestions = activeConv.mode === 'tutor' ? MODE_A_SUGGESTIONS : MODE_B_SUGGESTIONS;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35">
      <div className="w-full max-w-2xl bg-white h-full flex flex-col border-l border-slate-200 shadow-xl">
        {/* Drawer Top Bar */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/src/assets/images/tutor_emblem_1796319301595.jpg"
              alt="Recruiter Tutor AI emblem"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">Recruiter Tutor AI</div>
              <div className="text-xs text-slate-500 truncate">
                {aiStatus?.settings.model ?? 'gemini-4-hydrogen'} ·{' '}
                {user ? `Cloud History (${user.email})` : 'Guest Local History'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShowHistory((h) => !h)}
              title="Chat History"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              onClick={() => void handleNewConversation()}
              title="New Conversation"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <MessageSquarePlus className="w-4 h-4" />
            </button>
            <button
              onClick={() => void handleClearConversation()}
              title="Clear Conversation"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenSettings}
              title="AI Settings"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              title="Close Tutor Drawer"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Selector & Active App Context Bar */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              onClick={() => void handleModeChange('tutor')}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                activeConv.mode === 'tutor' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-700'
              }`}
            >
              Mode A: Learning Tutor
            </button>
            <button
              onClick={() => void handleModeChange('assistant')}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap ${
                activeConv.mode === 'assistant' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-700'
              }`}
            >
              Mode B: Recruitment Assistant
            </button>
          </div>

          <div className="text-xs text-slate-600 truncate max-w-[260px]" title={`${appContext.screen}: ${appContext.title}`}>
            Context: <span className="font-medium text-slate-900">{appContext.title || appContext.screen}</span>
          </div>
        </div>

        {/* Sign-in Prompt for Cloud Chat History */}
        {!user && (
          <div className="px-5 py-2 bg-blue-50/70 border-b border-blue-200 text-xs text-slate-700 flex items-center justify-between gap-3">
            <span>Sign in with Google to save your chat history across sessions and devices.</span>
            <button
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-700 text-white rounded font-medium hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          </div>
        )}

        {/* Offline Notice inside Tutor Drawer */}
        {!isOnline && (
          <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0 text-amber-700" />
            <span>
              You are offline. Cached curriculum lessons and practice quizzes stay available; reconnect to chat with Recruiter Tutor AI.
            </span>
          </div>
        )}

        {/* Honest Unconfigured/Unverified Key Notice */}
        {isOnline && aiStatus && (!aiStatus.keyConfigured || !aiStatus.verified) && (
          <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
              <span>
                {!aiStatus.keyConfigured
                  ? 'GEMINI_API_KEY is not configured in server environment variables (.env). Live AI responses require a configured server key.'
                  : 'Gemini connection has not been tested yet. Run a live connection test in AI Settings.'}
              </span>
            </div>
            <button
              onClick={onOpenSettings}
              className="px-2.5 py-1 bg-white border border-amber-300 rounded text-amber-900 font-medium hover:bg-amber-100 whitespace-nowrap shrink-0"
            >
              AI Settings
            </button>
          </div>
        )}

        {/* Chat History Panel */}
        {showHistory && (
          <div className="p-4 bg-slate-50 border-b border-slate-200 max-h-56 overflow-y-auto space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 mb-1">
              {user ? 'Saved Cloud Conversations' : 'Saved Browser Conversations'}
            </div>
            {conversationsList.map((c) => {
              const count =
                typeof (c as ChatConversation & { messageCount?: number }).messageCount === 'number'
                  ? (c as ChatConversation & { messageCount?: number }).messageCount
                  : c.messages.length;
              return (
                <div key={c.id} className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setActiveConvId(c.id);
                      setShowHistory(false);
                    }}
                    className={`flex-1 text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between ${
                      c.id === activeConv.id
                        ? 'bg-blue-50 text-blue-900 font-medium border border-blue-200'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="truncate">{c.title}</span>
                    <span className="text-[11px] text-slate-500 ml-2 shrink-0">
                      {c.mode === 'tutor' ? 'Tutor' : 'Assistant'} · {count} msgs
                    </span>
                  </button>
                  <button
                    onClick={() => void handleDeleteConversation(c.id)}
                    title="Delete Conversation"
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {displayedMessages.length === 0 ? (
            <div className="space-y-5 py-4">
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-1.5">
                <div className="text-sm font-semibold text-slate-900">
                  {activeConv.mode === 'tutor'
                    ? 'Welcome to Mode A: Fresher Learning Tutor'
                    : 'Mode B: Daily Recruitment Assistant'}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeConv.mode === 'tutor'
                    ? 'Ask any beginner question in plain English. I automatically see your active lesson, weak areas, and uploaded training documents—citing page and slide references.'
                    : 'Analyze job descriptions, generate Boolean search strings, compare resumes, prepare screening questions, draft emails, and calculate rates. Human approval is required before copying external drafts.'}
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-500">Suggested Prompts</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => void sendMessage(s)}
                      className="text-left p-3 border border-slate-200 rounded-lg text-xs text-slate-700 hover:border-blue-600 hover:bg-blue-50/40 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            displayedMessages.map((msg) => (
              <div
                key={msg.id}
                className={`space-y-2 ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}
              >
                <div
                  className={`rounded-xl p-4 ${
                    msg.role === 'user'
                      ? 'bg-blue-700 text-white max-w-[85%] text-sm'
                      : msg.isError
                      ? 'bg-red-50 border border-red-200 text-red-900 text-sm'
                      : 'bg-slate-50 border border-slate-200 text-slate-900'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  ) : msg.content ? (
                    <FormattedText content={msg.content} />
                  ) : (
                    <div className="text-xs text-slate-500">Thinking...</div>
                  )}

                  {msg.piiRedactedCount ? (
                    <div className="mt-2 pt-2 border-t border-slate-200 text-[11px] text-slate-500 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>
                        Privacy shield masked {msg.piiRedactedCount} item(s) before sending to AI.
                      </span>
                    </div>
                  ) : null}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-600">
                        Training Document Sources Referenced
                      </div>
                      {msg.sources.map((src, i) => (
                        <div key={i} className="text-xs bg-white border border-slate-200 rounded-md p-2">
                          <div className="font-medium text-slate-800">
                            {src.docName} · <span className="font-mono text-blue-700">{src.referenceLabel}</span>
                          </div>
                          {src.requiresVerification && (
                            <div className="text-[11px] text-amber-700 mt-0.5">
                              Verification Notice: Verify legal/immigration/tax details against official USCIS/DOL/IRS sources.
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assistant Action Row */}
                {msg.role === 'assistant' && !msg.isError && msg.content && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 px-1">
                    {activeConv.mode === 'assistant' && (
                      <button
                        onClick={() => void handleToggleApprove(msg.id)}
                        className={`inline-flex items-center gap-1 font-medium px-2 py-1 rounded border ${
                          msg.approvedForExternalUse
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-amber-50 border-amber-300 text-amber-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {msg.approvedForExternalUse
                            ? 'Approved for External Use'
                            : 'Approve Draft Before Copying'}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={() => void handleCopy(msg)}
                      disabled={activeConv.mode === 'assistant' && !msg.approvedForExternalUse}
                      className="inline-flex items-center gap-1 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                    </button>

                    <button
                      onClick={handleRegenerateLast}
                      disabled={streaming}
                      className="inline-flex items-center gap-1 hover:text-slate-900 disabled:opacity-40"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                )}

                {msg.isError && lastFailedPrompt && (
                  <button
                    onClick={() => void sendMessage(lastFailedPrompt.text, lastFailedPrompt.quickCommand)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Request</span>
                  </button>
                )}
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {/* Quick Command Strip */}
        <div className="px-5 py-2 border-t border-slate-200 bg-slate-50 flex items-center gap-1.5 overflow-x-auto">
          {commands.map((cmd) => (
            <button
              key={cmd}
              disabled={streaming}
              onClick={() =>
                void sendMessage(
                  input.trim() ||
                    `Apply "${cmd}" to ${appContext.title || appContext.screen}.`,
                  cmd
                )
              }
              className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 text-slate-700 rounded-md hover:border-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Input Composer */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder={
              activeConv.mode === 'tutor'
                ? 'Ask Recruiter Tutor AI anything (e.g., "Explain C2C in simple language")...'
                : 'Paste a JD, resume snippet, or ask for a Boolean string / screening script...'
            }
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            onClick={() => void sendMessage(input)}
            disabled={!isOnline || streaming || !input.trim()}
            className="px-4 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>{streaming ? 'Sending...' : 'Send'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
