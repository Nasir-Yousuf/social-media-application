import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Search,
  Send,
  Code2,
  Smile,
  Trash2,
  RefreshCw,
  Check,
  CheckCheck,
  WifiOff,
  X,
  User as UserIcon,
  PenSquare,
  Users,
  Sparkles,
  Copy,
  Reply,
  CornerUpLeft,
  Phone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCall } from '../context/CallContext';
import socketService from '../services/socket';
import api from '../api/client';
import { Conversation, ChatMessage, User } from '../types';
import AiSettingsModal from '../components/chat/AiSettingsModal';
import Avatar from '../components/common/Avatar';
import {
  WhatsAppReactionPicker,
  WhatsAppReactionsBadge,
  WhatsAppReactionsModal,
} from '../components/chat/WhatsAppReactions';

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '🚀', '💻', '💡', '🎉', '🧠', '✨', '🎯', '💯'];
const CODE_LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'rust', label: 'Rust' },
  { value: 'cpp', label: 'C++' },
  { value: 'html', label: 'HTML/CSS' },
  { value: 'sql', label: 'SQL' },
];

export const MessagesView: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { startCall, openNewCallModal } = useCall() as any;
  const [searchParams] = useSearchParams();
  const userParam = searchParams.get('user');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingConvs, setLoadingConvs] = useState<boolean>(true);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);

  // New Chat Modal state
  const [showNewChatModal, setShowNewChatModal] = useState<boolean>(false);
  const [directoryMembers, setDirectoryMembers] = useState<User[]>([]);
  const [memberSearch, setMemberSearch] = useState<string>('');
  const [loadingMembers, setLoadingMembers] = useState<boolean>(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterUnreadOnly, setFilterUnreadOnly] = useState<boolean>(false);

  // Composer state
  const [inputText, setInputText] = useState<string>('');
  const [showCodeEditor, setShowCodeEditor] = useState<boolean>(false);
  const [codeSnippet, setCodeSnippet] = useState<string>('');
  const [codeLang, setCodeLang] = useState<string>('javascript');
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [isPartnerTyping, setIsPartnerTyping] = useState<boolean>(false);
  const [replyingTo, setReplyingTo] = useState<{ messageId: string; text: string; senderName: string; hasCode: boolean } | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [reactionPickerMsgId, setReactionPickerMsgId] = useState<string | null>(null);
  const [reactionModalData, setReactionModalData] = useState<{
    isOpen: boolean;
    reactions: any[];
    messageId: string | null;
  }>({ isOpen: false, reactions: [], messageId: null });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeConvIdRef = useRef<string | null>(null);
  activeConvIdRef.current = activeConversation?._id || null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Fetch Conversations
  const fetchConversations = useCallback(async (silent = false) => {
    if (!silent) setLoadingConvs(true);
    try {
      const res = await api.get('/messages/conversations');
      if (res.data?.conversations) {
        setConversations(res.data.conversations);
        if (!activeConvIdRef.current && res.data.conversations.length > 0 && !userParam) {
          selectConversation(res.data.conversations[0]);
        }
      }
    } catch {
      // Handled gracefully
    } finally {
      if (!silent) setLoadingConvs(false);
    }
  }, [userParam]);

  // 2. Fetch Messages for active conversation
  const selectConversation = async (conv: Conversation) => {
    setActiveConversation(conv);
    setLoadingMessages(true);
    socketService.emit('chat:join', { conversationId: conv._id });
    try {
      const res = await api.get(`/messages/conversations/${conv._id}`);
      if (res.data?.messages) {
        setMessages(res.data.messages);
      }
      // Zero local unread count
      setConversations((prev) =>
        prev.map((c) => (c._id === conv._id ? { ...c, unreadCount: 0 } : c))
      );
    } catch {
      // Handled gracefully
    } finally {
      setLoadingMessages(false);
      setTimeout(scrollToBottom, 50);
    }
  };

  // 3. Fetch directory members for New Chat modal
  const fetchDirectoryMembers = async () => {
    setLoadingMembers(true);
    try {
      const res = await api.get('/users/directory');
      const list = res.data?.users || res.data?.members || [];
      // Filter out self
      const others = list.filter((u: any) => u._id !== currentUser?._id && u.username !== currentUser?.username);
      setDirectoryMembers(others);
    } catch {
      // Handled gracefully
    } finally {
      setLoadingMembers(false);
    }
  };

  // 4. Start chat with a specific user
  const handleStartDirectChat = async (user: User) => {
    try {
      const res = await api.post('/messages/conversations', {
        recipientId: user._id,
        recipientUsername: user.username,
      });
      const conv = res.data?.conversation;
      if (conv) {
        setShowNewChatModal(false);
        setActiveConversation(conv);
        selectConversation(conv);
        fetchConversations(true);
      }
    } catch (err: any) {
      alert(`Could not start conversation: ${err.response?.data?.message || err.message}`);
    }
  };

  // 5. Initial load & Deep link ?user=username handling
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!userParam) return;
    const startFromParam = async () => {
      try {
        const res = await api.post('/messages/conversations', {
          recipientUsername: userParam,
        });
        const conv = res.data?.conversation;
        if (conv) {
          setActiveConversation(conv);
          selectConversation(conv);
          fetchConversations(true);
        }
      } catch (err: any) {
        console.warn('Could not auto-start chat with userParam:', err.message);
      }
    };
    startFromParam();
  }, [userParam]);

  // 6. Polling active conversation every 3.5s for real-time sync
  useEffect(() => {
    if (!activeConversation?._id) return;

    const interval = setInterval(() => {
      if (document.hidden) return;
      if (activeConvIdRef.current) {
        api.get(`/messages/conversations/${activeConvIdRef.current}`)
          .then((res) => {
            if (res.data?.messages) {
              setMessages(res.data.messages);
            }
          })
          .catch(() => {});
        fetchConversations(true);
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [activeConversation?._id, fetchConversations]);

  // 7. Socket real-time message stream listener
  useEffect(() => {
    const unsubMessage = socketService.on('chat:message', (data: any) => {
      const newMsg = data?.message || data;
      if (!newMsg || !newMsg._id) return;

      const targetConvId = (data.conversationId || newMsg.conversation?._id || newMsg.conversation)?.toString();
      if (targetConvId === activeConvIdRef.current) {
        setMessages((prev) => {
          // 1. If message already exists by Mongo _id, update that single item
          const existingById = prev.findIndex((m) => m._id === newMsg._id);
          if (existingById !== -1) {
            return prev.map((m, idx) => (idx === existingById ? { ...m, ...newMsg, status: 'sent' } : m));
          }

          // 2. If there is a matching sending optimistic message, reconcile it
          const optimisticIndex = prev.findIndex((m) => {
            if (newMsg.tempId && m.tempId === newMsg.tempId) return true;
            if (m.status === 'sending') {
              const mText = m.text || m.content || '';
              const nText = newMsg.text || newMsg.content || '';
              const mSender = typeof m.sender === 'object' ? m.sender?._id : m.sender;
              const nSender = typeof newMsg.sender === 'object' ? newMsg.sender?._id : newMsg.sender;
              return mText === nText && String(mSender) === String(nSender);
            }
            return false;
          });

          if (optimisticIndex !== -1) {
            return prev.map((m, idx) => (idx === optimisticIndex ? { ...newMsg, status: 'sent' } : m));
          }

          // 3. New incoming message, append safely
          return [...prev, { ...newMsg, status: 'sent' }];
        });
        setTimeout(scrollToBottom, 50);
      }
      fetchConversations(true);
    });

    const handleReaction = (data: any) => {
      if (data?.messageId) {
        setMessages((prev) =>
          prev.map((m) => (m._id === data.messageId ? { ...m, reactions: data.reactions || [] } : m))
        );
      }
    };

    const handleDelete = (data: any) => {
      const targetConvId = data?.conversationId?.toString();
      if (!targetConvId || targetConvId === activeConvIdRef.current) {
        if (data.messageId === '__ALL__' || data.messageId === '__CONVERSATION_DELETED__') {
          setMessages([]);
        } else if (data.messageId) {
          setMessages((prev) => prev.filter((m) => m._id !== data.messageId));
        }
      }
      fetchConversations(true);
    };

    const unsubReaction = socketService.on('chat:reaction', handleReaction);
    const unsubReactionAlt = socketService.on('chat:message_reacted', handleReaction);
    const unsubDelete = socketService.on('chat:delete', handleDelete);
    const unsubDeleteAlt = socketService.on('chat:message_deleted', handleDelete);

    const unsubTyping = socketService.on('chat:typing', (data: any) => {
      if (data?.conversationId === activeConvIdRef.current) {
        setIsPartnerTyping(Boolean(data.isTyping));
        if (data.isTyping) {
          setTimeout(scrollToBottom, 50);
        }
      }
    });

    return () => {
      unsubMessage();
      unsubReaction();
      unsubReactionAlt();
      unsubDelete();
      unsubDeleteAlt();
      unsubTyping();
    };
  }, [fetchConversations]);

  // 8. Send Message Handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || (!inputText.trim() && !codeSnippet.trim()) || sending) return;

    const trimmedText = inputText.trim();
    const tempId = `temp-${Date.now()}`;
    const replyToPayload =
      replyingTo && (replyingTo.text || replyingTo.hasCode)
        ? {
            messageId: replyingTo.messageId,
            text: replyingTo.text ? replyingTo.text.slice(0, 500) : '',
            senderName: replyingTo.senderName || '',
            hasCode: Boolean(replyingTo.hasCode),
          }
        : undefined;

    const payload: any = {
      conversationId: activeConversation._id,
      recipientId: activeConversation.otherUser?._id,
      text: trimmedText,
      content: trimmedText,
      tempId,
      replyTo: replyToPayload,
    };

    if (showCodeEditor && codeSnippet.trim()) {
      payload.codeSnippet = {
        code: codeSnippet.trim(),
        language: codeLang,
      };
    }

    const optimisticMsg: ChatMessage = {
      _id: tempId,
      tempId,
      conversation: activeConversation._id,
      sender: {
        _id: currentUser?._id || 'self',
        name: currentUser?.name || 'Me',
        username: currentUser?.username || 'me',
        avatarUrl: currentUser?.avatarUrl,
      },
      text: trimmedText,
      content: trimmedText,
      codeSnippet: payload.codeSnippet,
      replyTo: replyToPayload,
      createdAt: new Date().toISOString(),
      status: 'sending',
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText('');
    setCodeSnippet('');
    setShowCodeEditor(false);
    setShowEmojiPicker(false);
    setReplyingTo(null);
    setTimeout(scrollToBottom, 30);

    setSending(true);
    try {
      const res = await api.post('/messages/send', payload);
      const returnedMsg = res.data?.message || res.data?.data;
      if (returnedMsg && returnedMsg._id) {
        setMessages((prev) => {
          // If already reconciled via socket, ensure no leftover temp bubble
          const alreadyExists = prev.some((m) => m._id === returnedMsg._id);
          if (alreadyExists) {
            return prev.filter((m) => m.tempId !== tempId);
          }
          return prev.map((m) => (m.tempId === tempId ? { ...returnedMsg, status: 'sent' } : m));
        });
        fetchConversations(true);
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.tempId === tempId ? { ...m, status: 'failed' } : m))
      );
    } finally {
      setSending(false);
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    if (!msg) return;
    let contentToCopy = '';
    const mainText = msg.text || msg.content || '';
    if (mainText && msg.codeSnippet?.code) {
      contentToCopy = `${mainText}\n\n\`\`\`${msg.codeSnippet.language || ''}\n${msg.codeSnippet.code}\n\`\`\``;
    } else if (mainText) {
      contentToCopy = mainText;
    } else if (msg.codeSnippet?.code) {
      contentToCopy = msg.codeSnippet.code;
    }
    if (!contentToCopy) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(contentToCopy);
      } else {
        throw new Error('fallback');
      }
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = contentToCopy;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      textArea.remove();
    }

    setCopiedMsgId(msg._id);
    setTimeout(() => {
      setCopiedMsgId((curr) => (curr === msg._id ? null : curr));
    }, 2000);
  };

  const handleStartReply = (msg: ChatMessage) => {
    if (!msg) return;
    const isMe =
      msg.sender?._id === currentUser?._id ||
      (typeof msg.sender === 'string' && msg.sender === currentUser?._id);
    const senderName = isMe
      ? 'You'
      : (typeof msg.sender === 'object' && msg.sender?.name)
      ? msg.sender.name
      : (activeConversation?.otherUser?.name || 'Classmate');

    const replyText = msg.text || msg.content || (msg.codeSnippet?.code ? 'Shared a code snippet' : '');

    setReplyingTo({
      messageId: msg._id,
      text: replyText,
      senderName,
      hasCode: Boolean(msg.codeSnippet?.code),
    });
  };

  const scrollToMessage = (msgId?: string) => {
    if (!msgId) return;
    const el = document.getElementById(`desktop-msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('ring-2', 'ring-sky-500', 'bg-sky-950/40', 'transition-all', 'duration-300');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-sky-500', 'bg-sky-950/40');
      }, 1500);
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    if (!messageId || !emoji) return;
    const targetMsg = messages.find((m) => m._id === messageId);
    if (!targetMsg) return;

    const currentReactions = Array.isArray(targetMsg.reactions) ? targetMsg.reactions : [];
    const myExistingReaction = currentReactions.find((r: any) => {
      const uId = r.user?._id || r.user;
      return String(uId) === String(currentUser?._id);
    });

    let optimisticReactions: any[];
    if (myExistingReaction && myExistingReaction.emoji === emoji) {
      // Toggle off / remove
      optimisticReactions = currentReactions.filter((r: any) => {
        const uId = r.user?._id || r.user;
        return String(uId) !== String(currentUser?._id);
      });
    } else if (myExistingReaction) {
      // Switch emoji
      optimisticReactions = currentReactions.map((r: any) => {
        const uId = r.user?._id || r.user;
        if (String(uId) === String(currentUser?._id)) {
          return { ...r, emoji, createdAt: new Date().toISOString() };
        }
        return r;
      });
    } else {
      // Add new reaction
      optimisticReactions = [
        ...currentReactions,
        {
          _id: `temp-${Date.now()}`,
          user: {
            _id: currentUser?._id,
            name: currentUser?.name,
            username: currentUser?.username,
            avatarUrl: currentUser?.avatarUrl,
          },
          emoji,
          createdAt: new Date().toISOString(),
        },
      ];
    }

    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, reactions: optimisticReactions } : m))
    );

    try {
      const res = await api.post(`/messages/${messageId}/react`, { emoji });
      if (res.data?.reactions) {
        setMessages((prev) =>
          prev.map((m) => (m._id === messageId ? { ...m, reactions: res.data.reactions } : m))
        );
      }
    } catch {
      if (activeConversation?._id) {
        api.get(`/messages/conversations/${activeConversation._id}`)
          .then((r) => { if (r.data?.messages) setMessages(r.data.messages); })
          .catch(() => {});
      }
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!window.confirm('Delete this message permanently? It will be removed for everyone in this conversation.')) {
      return;
    }
    setMessages((prev) => prev.filter((m) => m._id !== messageId));
    try {
      await api.delete(`/messages/${messageId}`);
      fetchConversations(true);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete message');
      if (activeConversation?._id) {
        api.get(`/messages/conversations/${activeConversation._id}`)
          .then((r) => { if (r.data?.messages) setMessages(r.data.messages); })
          .catch(() => {});
      }
    }
  };

  const handleClearConversation = async () => {
    if (!activeConversation?._id) return;
    if (!window.confirm('Clear all messages in this conversation? All chat history will be erased permanently.')) {
      return;
    }
    try {
      await api.delete(`/messages/conversations/${activeConversation._id}/messages`);
      setMessages([]);
      fetchConversations(true);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to clear messages');
    }
  };

  const handleDeleteConversation = async () => {
    if (!activeConversation?._id) return;
    if (!window.confirm('Delete this entire conversation? All messages and conversation records will be permanently erased.')) {
      return;
    }
    const convId = activeConversation._id;
    try {
      await api.delete(`/messages/conversations/${convId}`);
      setActiveConversation(null);
      setMessages([]);
      fetchConversations(true);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete conversation');
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const nameMatch =
      c.otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.otherUser?.username.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterUnreadOnly) {
      return nameMatch && (c.unreadCount || 0) > 0;
    }
    return nameMatch;
  });

  const filteredMembers = directoryMembers.filter(
    (m) =>
      m.name?.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.username?.toLowerCase().includes(memberSearch.toLowerCase())
  );

  return (
    <div className="h-full flex overflow-hidden bg-neutral-50 dark:bg-black">
      {/* Sidebar: Conversations List */}
      <div className="w-80 border-r border-neutral-200 dark:border-neutral-800/80 bg-white dark:bg-[#0e1117] flex flex-col shrink-0">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-sky-500" />
              Messages
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openNewCallModal('direct')}
                className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-emerald-500/15 text-emerald-500 transition cursor-pointer"
                title="Voice Call, Group Call or Live Spaces"
              >
                <Phone className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  fetchDirectoryMembers();
                  setShowNewChatModal(true);
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-600 dark:text-sky-400 border border-sky-500/30 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                title="Start new conversation with course member"
              >
                <PenSquare className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
              <button
                onClick={() => fetchConversations()}
                className="p-1 text-neutral-400 hover:text-sky-500 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
                title="Refresh conversations"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-neutral-100 dark:bg-[#16181c] border border-neutral-200 dark:border-neutral-800/80 rounded-xl pl-9 pr-3 py-1.5 text-xs text-neutral-900 dark:text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Unread toggle filter */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterUnreadOnly(false)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                !filterUnreadOnly
                  ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300 font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/50'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterUnreadOnly(true)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                filterUnreadOnly
                  ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300 font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/50'
              }`}
            >
              Unread Only
            </button>
          </div>
        </div>

        {/* Conversation Items */}
        <div className="flex-1 overflow-y-auto divide-y divide-neutral-200/70 dark:divide-neutral-800/40">
          {loadingConvs ? (
            <div className="p-8 text-center text-xs text-neutral-500">
              Loading conversations...
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-neutral-500 space-y-3">
              <p>No active conversations found.</p>
              <button
                onClick={() => {
                  fetchDirectoryMembers();
                  setShowNewChatModal(true);
                }}
                className="px-3.5 py-1.5 bg-sky-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Start Chat with a Member
              </button>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = activeConversation?._id === conv._id;
              return (
                <div
                  key={conv._id}
                  onClick={() => selectConversation(conv)}
                  className={`p-3.5 flex items-center gap-3 cursor-pointer transition select-none ${
                    isActive
                      ? 'bg-sky-500/10 border-l-2 border-sky-500'
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800/40'
                  }`}
                >
                  <Avatar
                    src={conv.otherUser?.avatarUrl}
                    name={conv.otherUser?.name || 'User'}
                    size="md"
                    showRoleBadge={false}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-200 truncate flex items-center gap-1.5">
                        <span>{conv.otherUser?.name || 'Classmate'}</span>
                        {(conv.otherUser?.username === 'ai' || conv.otherUser?.isAi) && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded-full font-black bg-sky-500/10 text-sky-500 border border-sky-500/20 flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5 text-sky-500" />
                            <span>AI</span>
                          </span>
                        )}
                      </p>
                      {conv.lastMessage?.createdAt && (
                        <span className="text-[10px] text-neutral-500 font-mono">
                          {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {conv.lastMessage?.text || conv.lastMessage?.content || 'Started a conversation'}
                    </p>
                  </div>
                  {(conv.unreadCount || 0) > 0 && (
                    <span className="px-1.5 py-0.5 bg-sky-500 text-white text-[10px] font-bold rounded-full">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Conversation Stream */}
      {activeConversation ? (
        <div className="flex-1 flex flex-col h-full bg-neutral-50/70 dark:bg-black/40 min-w-0">
          {/* Header */}
          <div className="h-14 px-6 border-b border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between bg-white dark:bg-[#0e1117] shrink-0">
            <div className="flex items-center gap-3">
              <Avatar
                src={activeConversation.otherUser?.avatarUrl}
                name={activeConversation.otherUser?.name || 'Classmate'}
                size="sm"
                showRoleBadge={false}
              />
              <div>
                <h3 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                  {activeConversation.otherUser?.name || 'Classmate'}
                  {(activeConversation.otherUser?.username === 'ai' || activeConversation.otherUser?.isAi) ? (
                    <span className="text-[9px] bg-sky-500/10 text-sky-500 border border-sky-500/20 px-1.5 py-0.2 rounded-full font-bold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 text-sky-500" />
                      <span>{activeConversation.customAiSettings?.relationship || 'AI Companion'}</span>
                    </span>
                  ) : activeConversation.otherUser?.role === 'admin' ? (
                    <span className="text-[9px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1 py-0.2 rounded font-mono">
                      Staff
                    </span>
                  ) : null}
                </h3>
                <p className="text-[10px] text-neutral-500 font-mono">
                  @{activeConversation.otherUser?.username}
                  {(activeConversation.otherUser?.username === 'ai' || activeConversation.otherUser?.isAi) && (
                    <span className="ml-1.5 text-sky-500">· Always here for you</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!(activeConversation.otherUser?.username === 'ai' || activeConversation.otherUser?.isAi) && activeConversation.otherUser && (
                <>
                  <button
                    type="button"
                    onClick={() => startCall(activeConversation.otherUser)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    title={`Voice call @${activeConversation.otherUser?.username}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Call</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openNewCallModal('group')}
                    className="p-1.5 text-neutral-500 hover:text-sky-500 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
                    title="Start Group Voice Call"
                  >
                    <Users className="w-4 h-4" />
                  </button>
                </>
              )}
              {(activeConversation.otherUser?.username === 'ai' || activeConversation.otherUser?.isAi) && (
                <button
                  onClick={() => setShowAiModal(true)}
                  className="px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 border border-sky-500/30 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  title="Customize Name, Personality & Language"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                  <span>Customize AI</span>
                </button>
              )}
              <button
                onClick={() => selectConversation(activeConversation)}
                className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
                title="Refresh messages"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleClearConversation}
                className="p-1.5 text-neutral-400 hover:text-amber-500 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition cursor-pointer"
                title="Clear all messages in this conversation"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loadingMessages ? (
              <div className="h-full flex items-center justify-center text-xs text-neutral-500">
                Loading discussion history...
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-neutral-500 space-y-2">
                <MessageSquare className="w-8 h-8 text-neutral-700" />
                <p className="font-semibold text-neutral-300">Start of conversation</p>
                <p className="text-[11px] max-w-xs">
                  Send a message or code snippet to start collaborating with {activeConversation.otherUser?.name}.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe =
                  msg.sender?._id === currentUser?._id ||
                  (typeof msg.sender === 'string' && msg.sender === currentUser?._id) ||
                  msg.status === 'sending';
                const isOtherAi = Boolean(
                  activeConversation?.otherUser?.username === 'ai' ||
                  (activeConversation?.otherUser as any)?.isAi ||
                  activeConversation?.otherUser?.role === 'ai'
                );
                const canDelete = isMe || isOtherAi;
                return (
                  <div
                    key={msg._id || msg.tempId}
                    id={msg._id ? `desktop-msg-${msg._id}` : undefined}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1 group`}
                  >
                    <div
                      className={`relative max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                        isMe
                          ? 'bg-sky-600 text-white rounded-br-xs'
                          : 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-700/60 rounded-bl-xs'
                      }`}
                    >
                      {/* Quoted Reply Preview */}
                      {Boolean(msg.replyTo && (msg.replyTo.text || msg.replyTo.hasCode)) && (
                        <div
                          onClick={() => scrollToMessage(msg.replyTo?.messageId)}
                          className={`mb-2 p-2 rounded-lg border-l-2 text-xs cursor-pointer transition select-none ${
                            isMe
                              ? 'bg-sky-700/60 border-white text-white/90 hover:bg-sky-700/80'
                              : 'bg-neutral-900/80 border-sky-400 text-neutral-300 hover:bg-neutral-900'
                          }`}
                        >
                          <div className="flex items-center gap-1 font-semibold text-[11px] mb-0.5 text-sky-300">
                            <CornerUpLeft className="w-3 h-3" />
                            <span>{msg.replyTo.senderName || 'Reply'}</span>
                          </div>
                          <p className="line-clamp-2 text-[11px] opacity-80 break-words font-normal">
                            {msg.replyTo.hasCode && !msg.replyTo.text ? '💻 Code snippet' : msg.replyTo.text}
                          </p>
                        </div>
                      )}

                      {(msg.text || msg.content) && <p className="whitespace-pre-wrap">{msg.text || msg.content}</p>}

                      {/* Attached Code Snippet */}
                      {msg.codeSnippet && msg.codeSnippet.code && (
                        <div className="mt-2 rounded-xl bg-neutral-950 border border-neutral-700/80 overflow-hidden text-xs font-mono">
                          <div className="px-3 py-1 bg-neutral-900 border-b border-neutral-800 text-[10px] text-neutral-400 flex items-center justify-between">
                            <span>{msg.codeSnippet.language || 'code'}</span>
                          </div>
                          <pre className="p-3 text-neutral-200 overflow-x-auto max-h-48 text-xs">
                            <code>{msg.codeSnippet.code}</code>
                          </pre>
                        </div>
                      )}

                      {/* WhatsApp-style Overlapping Reaction Badge + Picker */}
                      {Array.isArray(msg.reactions) && msg.reactions.length > 0 && (
                        <WhatsAppReactionsBadge
                          reactions={msg.reactions}
                          currentUserId={currentUser?._id}
                          isMe={isMe}
                          onClick={() =>
                            setReactionModalData({
                              isOpen: true,
                              reactions: msg.reactions || [],
                              messageId: msg._id,
                            })
                          }
                        />
                      )}
                      {reactionPickerMsgId === msg._id && (
                        <WhatsAppReactionPicker
                          messageId={msg._id}
                          isMe={isMe}
                          currentUserReaction={
                            msg.reactions?.find((r: any) => {
                              const uId = r.user?._id || r.user;
                              return String(uId) === String(currentUser?._id);
                            })?.emoji
                          }
                          onReact={handleReact}
                          onClose={() => setReactionPickerMsgId(null)}
                        />
                      )}

                      {/* Message Meta */}
                      <div
                        className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                          isMe ? 'text-sky-200' : 'text-neutral-400'
                        }`}
                      >
                        <span>
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {isMe && (
                          <span>
                            {msg.status === 'sending' ? (
                              '•••'
                            ) : msg.status === 'failed' ? (
                              '⚠️ Failed'
                            ) : (
                              <CheckCheck className="w-3 h-3 inline" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Reactions & Actions Floating Toolbar */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition px-1 relative pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setReactionPickerMsgId((prev) => (prev === msg._id ? null : msg._id))
                        }
                        className="text-neutral-400 hover:text-sky-500 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition cursor-pointer"
                        title="Add reaction"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartReply(msg)}
                        className="text-neutral-400 hover:text-sky-500 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition cursor-pointer"
                        title="Reply to message"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(msg)}
                        className="text-neutral-400 hover:text-sky-500 p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-800 transition cursor-pointer"
                        title={copiedMsgId === msg._id ? "Copied!" : "Copy message"}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg._id)}
                          className="text-neutral-400 hover:text-rose-500 p-1 rounded hover:bg-rose-500/10 transition cursor-pointer ml-0.5"
                          title={isOtherAi && !isMe ? "Delete AI response" : "Delete message"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            {isPartnerTyping && (
              <div className="flex items-center gap-2 text-xs text-neutral-400 pl-2 py-1 animate-pulse">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                <span>{activeConversation.otherUser?.name || 'AI'} is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Composer Box */}
          <div className="p-4 border-t border-neutral-200 dark:border-neutral-800/80 bg-white dark:bg-[#0e1117] shrink-0 space-y-2">
            {/* Replying To Banner */}
            {replyingTo && (
              <div className="flex items-center justify-between p-2.5 bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 border-l-4 border-l-sky-500 rounded-xl text-xs">
                <div className="flex items-start gap-2 overflow-hidden">
                  <CornerUpLeft className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <div className="truncate">
                    <p className="font-semibold text-sky-600 dark:text-sky-300 text-[11px]">
                      Replying to {replyingTo.senderName}
                    </p>
                    <p className="text-neutral-500 dark:text-neutral-400 text-[11px] truncate">
                      {replyingTo.text}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  className="text-neutral-400 hover:text-neutral-800 dark:hover:text-white p-1 rounded-lg transition shrink-0 ml-2 cursor-pointer"
                  title="Cancel reply"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Code Snippet Editor Drawer */}
            {showCodeEditor && (
              <div className="p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-sky-500" />
                    Attach Code Snippet
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={codeLang}
                      onChange={(e) => setCodeLang(e.target.value)}
                      className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-800 dark:text-neutral-200 rounded-lg px-2 py-1"
                    >
                      {CODE_LANGUAGES.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setShowCodeEditor(false)}
                      className="text-neutral-400 hover:text-neutral-800 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="// Paste or write code snippet here..."
                  rows={4}
                  className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-2.5 font-mono text-xs text-neutral-900 dark:text-neutral-200 focus:outline-none focus:border-sky-500"
                />
              </div>
            )}

            {/* Quick Emoji Bar */}
            {showEmojiPicker && (
              <div className="p-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl flex items-center gap-1 flex-wrap">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setInputText((prev) => prev + emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="text-sm p-1.5 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg cursor-pointer transition hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCodeEditor((prev) => !prev)}
                className={`p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-sky-500/40 transition cursor-pointer ${
                  showCodeEditor ? 'bg-sky-500/20 text-sky-500' : 'text-neutral-500 dark:text-neutral-400 hover:text-sky-500'
                }`}
                title="Attach Code Snippet"
              >
                <Code2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
                className={`p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-sky-500/40 transition cursor-pointer ${
                  showEmojiPicker ? 'bg-sky-500/20 text-sky-500' : 'text-neutral-500 dark:text-neutral-400 hover:text-sky-500'
                }`}
                title="Quick Emojis"
              >
                <Smile className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a message... (Press Enter to send)"
                className="flex-1 bg-neutral-100 dark:bg-neutral-950/80 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-sky-500"
              />

              <button
                type="submit"
                disabled={(!inputText.trim() && !codeSnippet.trim()) || sending}
                className="p-2.5 bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white rounded-xl transition cursor-pointer"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-neutral-500 space-y-3">
          <MessageSquare className="w-12 h-12 text-neutral-300 dark:text-neutral-800" />
          <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">Select or Start a Conversation</h3>
          <p className="text-xs max-w-sm text-neutral-500 dark:text-neutral-400">
            Pick a conversation from the left sidebar or click below to message any enrolled course member.
          </p>
          <button
            onClick={() => {
              fetchDirectoryMembers();
              setShowNewChatModal(true);
            }}
            className="mt-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition cursor-pointer"
          >
            <PenSquare className="w-4 h-4" />
            <span>Start Chat with a Member</span>
          </button>
        </div>
      )}

      {/* New Chat Modal: Search real members from database */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#121519] border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-neutral-900/60">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-500" />
                Start Chat with Course Member
              </h3>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="text-neutral-400 hover:text-neutral-800 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/30">
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search students & instructors..."
                  className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-sky-500"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-neutral-800/40 p-2">
              {/* Featured AI card at top */}
              {!memberSearch && (
                <div
                  onClick={() => {
                    const aiUser = directoryMembers.find((m) => m.username === 'ai') || {
                      _id: 'ai',
                      username: 'ai',
                      name: 'Clearfeed AI',
                      role: 'ai',
                    };
                    handleStartDirectChat(aiUser as any);
                  }}
                  className="p-3 mb-2 rounded-xl bg-gradient-to-r from-sky-500/10 via-emerald-500/5 to-transparent border border-sky-500/20 hover:border-sky-500/40 flex items-center justify-between cursor-pointer transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                        Clearfeed AI Companion
                        <span className="text-[9px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1 rounded">24/7 Friend</span>
                      </h4>
                      <p className="text-[11px] text-neutral-400">Chat about life, personal thoughts, or coding issues</p>
                    </div>
                  </div>
                  <span className="text-xs text-sky-400 font-bold px-2.5 py-1 bg-sky-500/10 rounded-lg group-hover:bg-sky-500/20 transition-colors">Chat ✨</span>
                </div>
              )}
              {loadingMembers ? (
                <div className="p-8 text-center text-xs text-neutral-500">
                  Loading course roster from database...
                </div>
              ) : filteredMembers.length === 0 ? (
                <div className="p-8 text-center text-xs text-neutral-500">
                  No members matched your search.
                </div>
              ) : (
                filteredMembers.map((member) => (
                  <div
                    key={member._id}
                    onClick={() => handleStartDirectChat(member)}
                    className="p-3 flex items-center justify-between hover:bg-neutral-900/80 rounded-xl cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center font-bold text-xs">
                        {member.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-white flex items-center gap-1.5">
                          {member.name}
                          {member.role === 'admin' && (
                            <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 py-0.2 rounded font-mono">
                              Staff
                            </span>
                          )}
                        </h4>
                        <p className="text-[11px] text-neutral-400">@{member.username}</p>
                      </div>
                    </div>
                    <span className="text-xs text-sky-400 font-semibold px-2.5 py-1 bg-sky-500/10 rounded-lg hover:bg-sky-500/20">
                      Message
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Persona Customization Modal */}
      {activeConversation && (
        <AiSettingsModal
          isOpen={showAiModal}
          onClose={() => setShowAiModal(false)}
          conversationId={activeConversation._id}
          currentSettings={activeConversation.customAiSettings}
          onSaved={(newSettings) => {
            setActiveConversation((prev: any) => ({
              ...prev,
              customAiSettings: newSettings,
              otherUser: {
                ...prev.otherUser,
                name: newSettings.customName || prev.otherUser?.name,
              },
            }));
            setConversations((prev) =>
              prev.map((c) =>
                c._id === activeConversation._id
                  ? {
                      ...c,
                      customAiSettings: newSettings,
                      otherUser: c.otherUser
                        ? {
                            ...c.otherUser,
                            name: newSettings.customName || c.otherUser.name,
                          }
                        : undefined,
                    }
                  : c
              )
            );
          }}
        />
      )}

      {/* WhatsApp Reactions Detail Modal */}
      <WhatsAppReactionsModal
        isOpen={reactionModalData.isOpen}
        onClose={() => setReactionModalData({ isOpen: false, reactions: [], messageId: null })}
        reactions={reactionModalData.reactions}
        currentUserId={currentUser?._id}
        onRemoveReaction={() => {
          if (reactionModalData.messageId) {
            const myReaction = reactionModalData.reactions.find((r: any) => {
              const uId = r.user?._id || r.user;
              return String(uId) === String(currentUser?._id);
            });
            if (myReaction?.emoji) {
              handleReact(reactionModalData.messageId, myReaction.emoji);
            }
          }
        }}
      />
    </div>
  );
};

export default MessagesView;
