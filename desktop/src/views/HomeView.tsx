import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Radio,
  Users,
  RefreshCw,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMesh } from '../mesh/context/MeshContext';
import { useNotifications } from '../context/NotificationContext';
import api from '../api/client';
import { desktopDb } from '../services/desktopDb';
import PostComposer from '../components/posts/PostComposer';
import PostList from '../components/posts/PostList';
import LiveSpacesBar from '../components/spaces/LiveSpacesBar';
import Avatar from '../components/common/Avatar';
import { Conversation, User } from '../types';

interface HomeViewProps {
  onNavigate: (section: string) => void;
  onOpenConversation?: (convId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { peers: meshPeers } = useMesh();
  const { showToast } = useNotifications() as any;
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'all' | 'following'>('all');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [usingCachedOffline, setUsingCachedOffline] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  // Right sidebar data
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});
  const [recentMembers, setRecentMembers] = useState<User[]>([]);

  const fetchFeed = useCallback(
    async (isRefresh = false, pageNum = 1) => {
      if (isRefresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const res = await api.get(`/posts/feed?tab=${activeTab}&page=${pageNum}&limit=15`);
        const incoming = res.data?.posts || [];
        setPosts((prev) => (pageNum === 1 ? incoming : [...prev, ...incoming]));
        setHasMore(Boolean(res.data?.pagination?.hasMore));
        setPage(pageNum);
        setUsingCachedOffline(false);

        if (pageNum === 1 && incoming.length > 0) {
          desktopDb
            .cachePosts(
              incoming.map((p: any) => ({
                id: String(p._id),
                title: p.title || '',
                content: p.content || '',
                author: JSON.stringify(p.author || {}),
                likes_count: Number(p.likesCount || p.likes?.length || 0),
                comments_count: Number(p.commentsCount || 0),
                created_at: String(p.createdAt || new Date().toISOString()),
                updated_at: Date.now(),
              }))
            )
            .catch(() => {});
        }
      } catch (err) {
        console.warn('Failed to load live feed from database, trying SQLite cache:', err);
        if (pageNum === 1) {
          try {
            const cached = await desktopDb.getCachedPosts(25);
            if (cached.length > 0) {
              setPosts(
                cached.map((c) => {
                  let parsedAuthor: any = { name: 'Member', username: 'member' };
                  try {
                    parsedAuthor = JSON.parse(c.author);
                  } catch {}
                  return {
                    _id: c.id,
                    title: c.title,
                    content: c.content,
                    author: parsedAuthor,
                    likesCount: c.likes_count,
                    commentsCount: c.comments_count,
                    createdAt: c.created_at,
                  };
                })
              );
              setUsingCachedOffline(true);
            }
          } catch {}
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [activeTab]
  );

  const fetchSidebarData = useCallback(async () => {
    try {
      const token = localStorage.getItem('pulse518_token');
      const [trendsRes, suggestionsRes, usersRes, convsRes] = await Promise.all([
        api.get('/posts/trending-hashtags').catch(() => ({ data: { trends: [] } })),
        api.get('/users/suggestions').catch(() => ({ data: { suggestions: [] } })),
        api.get('/users/directory').catch(() => ({ data: { users: [] } })),
        token ? api.get('/messages/conversations').catch(() => ({ data: { conversations: [] } })) : Promise.resolve({ data: { conversations: [] } }),
      ]);

      setTrends((trendsRes.data?.trends || []).slice(0, 5));
      setSuggestions((suggestionsRes.data?.suggestions || []).slice(0, 4));
      const list = usersRes.data?.users || usersRes.data?.members || [];
      setRecentMembers(list.slice(0, 5));
      if (convsRes.data?.conversations) {
        setConversations(convsRes.data.conversations.slice(0, 4));
      }
    } catch {
      // Graceful offline fallback
    }
  }, []);

  useEffect(() => {
    fetchFeed(false, 1);
    fetchSidebarData();

    const handleNewPost = () => {
      fetchFeed(true, 1);
      fetchSidebarData();
    };
    const handleFollowUpdated = (e: any) => {
      const detail = e.detail;
      if (detail?.userId && typeof detail.isFollowing === 'boolean') {
        setFollowingMap((prev) => ({ ...prev, [detail.userId]: detail.isFollowing }));
      }
    };

    window.addEventListener('clearfeed:newPost', handleNewPost);
    window.addEventListener('pulse518:newPost', handleNewPost);
    window.addEventListener('clearfeed:followUpdated', handleFollowUpdated);
    return () => {
      window.removeEventListener('clearfeed:newPost', handleNewPost);
      window.removeEventListener('pulse518:newPost', handleNewPost);
      window.removeEventListener('clearfeed:followUpdated', handleFollowUpdated);
    };
  }, [fetchFeed, fetchSidebarData]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchFeed(false, page + 1);
    }
  };

  const handlePostCreated = (newPost: any) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  };

  const handlePostUpdated = (updatedPost: any) => {
    setPosts((prev) => prev.map((p) => (p._id === updatedPost._id ? updatedPost : p)));
  };

  const handleFollowToggle = async (userId: string, username: string) => {
    const isCurrentlyFollowing = !!followingMap[userId];
    const newStatus = !isCurrentlyFollowing;
    setFollowingMap((prev) => ({ ...prev, [userId]: newStatus }));

    try {
      if (newStatus) {
        const res = await api.post(`/users/${userId}/follow`);
        showToast(`Following @${username}`, 'success');
        window.dispatchEvent(
          new CustomEvent('clearfeed:followUpdated', {
            detail: { userId, username, isFollowing: true, followersCount: res.data?.followersCount },
          })
        );
      } else {
        const res = await api.delete(`/users/${userId}/follow`);
        showToast(`Unfollowed @${username}`, 'info');
        window.dispatchEvent(
          new CustomEvent('clearfeed:followUpdated', {
            detail: { userId, username, isFollowing: false, followersCount: res.data?.followersCount },
          })
        );
      }
    } catch {
      setFollowingMap((prev) => ({ ...prev, [userId]: isCurrentlyFollowing }));
      showToast('Could not update follow status', 'error');
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Feed Column */}
        <div className="lg:col-span-2 space-y-4 min-w-0">
          {/* Header with Tabs & Refresh */}
          <div className="sticky top-0 z-10 backdrop-blur-xl bg-white/90 dark:bg-black/85 border border-neutral-200 dark:border-neutral-800 rounded-2xl flex items-center justify-between p-1.5 shadow-xs">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                }`}
              >
                For you
              </button>
              <button
                onClick={() => setActiveTab('following')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                  activeTab === 'following'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                }`}
              >
                Following
              </button>
            </div>

            <div className="flex items-center gap-2 pr-2">
              {usingCachedOffline ? (
                <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <Database className="w-3 h-3" /> SQLite Cache
                </span>
              ) : (
                <span className="text-[11px] font-mono text-neutral-500 hidden sm:inline">
                  {posts.length > 0 ? `${posts.length} posts` : 'Connecting to DB...'}
                </span>
              )}
              <button
                onClick={() => fetchFeed(true, 1)}
                disabled={refreshing || loading}
                title="Refresh feed"
                className="p-2 text-neutral-500 dark:text-neutral-400 hover:text-sky-500 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-sky-500' : ''}`} />
              </button>
            </div>
          </div>

          {/* Guest Onboarding Banner */}
          {!user && (
            <div className="bg-gradient-to-r from-sky-500/10 via-emerald-500/10 to-transparent border border-sky-500/20 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-500 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100">Welcome to Clearfeed Desktop</p>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                    Viewing live database feed. Sign in to publish code, direct message, join voice spaces, or customize your AI companion.
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('auth')}
                className="px-3.5 py-1.5 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95 shrink-0"
              >
                Sign In / Join
              </button>
            </div>
          )}

          {/* PostComposer */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#121519] p-4 shadow-2xs">
            <PostComposer onPostCreated={handlePostCreated} compact={true} />
          </div>

          {/* Live Audio Spaces Bar */}
          <LiveSpacesBar />

          {/* Chronological Post List */}
          <div className="space-y-4">
            <PostList
              posts={posts}
              loading={loading}
              onPostDeleted={handlePostDeleted}
              onPostUpdated={handlePostUpdated}
              showChronologicalBadge={true}
              hasMore={hasMore}
              loadingMore={loadingMore}
              onLoadMore={handleLoadMore}
              emptyMessage={
                activeTab === 'following'
                  ? 'No posts from people you follow yet.'
                  : 'No posts in the database yet.'
              }
              emptyDescription={
                activeTab === 'following'
                  ? 'Follow members from Who to Follow or the Community directory.'
                  : 'Be the first to share code or start a discussion using the composer above!'
              }
            />
          </div>
        </div>

        {/* Right Desktop Sidebar Column */}
        <div className="space-y-4">
          {/* What's Happening (Trending Hashtags) */}
          <div className="bg-white dark:bg-[#121519] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-500" />
                What's Happening
              </h4>
              <button
                onClick={() => onNavigate('explore')}
                className="text-xs text-sky-500 hover:underline cursor-pointer font-semibold"
              >
                Explore
              </button>
            </div>
            {trends.length === 0 ? (
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Use <span className="text-sky-500 font-semibold">#hashtags</span> in posts to spark trending topics.
              </p>
            ) : (
              <div className="space-y-1.5">
                {trends.map((item, idx) => (
                  <button
                    key={item.hashtag || idx}
                    type="button"
                    onClick={() => navigate(`/search?q=${encodeURIComponent('#' + item.hashtag)}`)}
                    className="w-full text-left p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/60 transition flex items-center justify-between cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">
                        #{item.hashtag}
                      </p>
                      <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                        {item.postsCount} {item.postsCount === 1 ? 'post' : 'posts'}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Who to Follow */}
          {suggestions.length > 0 && (
            <div className="bg-white dark:bg-[#121519] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-neutral-900 dark:text-neutral-100 uppercase tracking-wider">
                  Who to Follow
                </h4>
                <button
                  onClick={() => onNavigate('members')}
                  className="text-xs text-sky-500 hover:underline cursor-pointer font-semibold"
                >
                  Show more
                </button>
              </div>
              <div className="space-y-2">
                {suggestions.map((u) => {
                  const isFollowing = !!followingMap[u._id];
                  return (
                    <div key={u._id} className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-neutral-100/70 dark:hover:bg-neutral-800/40 transition">
                      <div
                        onClick={() => navigate(`/profile/${u.username}`)}
                        className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                      >
                        <Avatar src={u.avatarUrl} name={u.name} size="sm" showRoleBadge={false} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate">{u.name}</p>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">@{u.username}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFollowToggle(u._id, u.username)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer shrink-0 ${
                          isFollowing
                            ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                            : 'bg-neutral-900 dark:bg-white text-white dark:text-black hover:opacity-90'
                        }`}
                      >
                        {isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Online Chats Card */}
          <div className="bg-white dark:bg-[#121519] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-500" />
                Recent Chats
              </h4>
              <button
                onClick={() => onNavigate('messages')}
                className="text-xs text-sky-500 hover:underline cursor-pointer font-semibold"
              >
                Open Chats
              </button>
            </div>

            {conversations.length === 0 ? (
              <div className="py-3 text-center text-xs text-neutral-500 space-y-2">
                <p>No active conversations yet.</p>
                <button
                  onClick={() => onNavigate('messages')}
                  className="px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Start a Chat
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                {conversations.map((conv) => (
                  <div
                    key={conv._id}
                    onClick={() => onNavigate('messages')}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/60 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Avatar
                        src={conv.otherUser?.avatarUrl}
                        name={conv.otherUser?.name || 'User'}
                        size="sm"
                        showRoleBadge={false}
                      />
                      <div className="truncate">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-200 truncate">
                          {conv.otherUser?.name || (conv as any).groupName || 'Chat'}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                          {conv.lastMessage?.content || 'Started a conversation'}
                        </p>
                      </div>
                    </div>
                    {(conv.unreadCount || 0) > 0 && (
                      <span className="px-1.5 py-0.5 bg-sky-500 text-white text-[10px] font-bold rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cohort Members */}
          <div className="bg-white dark:bg-[#121519] border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-neutral-900 dark:text-neutral-100 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                Community
              </h4>
              <button
                onClick={() => onNavigate('members')}
                className="text-xs text-sky-500 hover:underline cursor-pointer font-semibold"
              >
                Directory
              </button>
            </div>
            {recentMembers.length === 0 ? (
              <p className="text-xs text-neutral-500 text-center py-2">
                {loading ? 'Loading members...' : 'No members loaded.'}
              </p>
            ) : (
              <div className="space-y-1.5">
                {recentMembers.map((member) => (
                  <div
                    key={member._id}
                    onClick={() => onNavigate(`profile/${member.username}`)}
                    className="flex items-center justify-between p-1.5 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800/40 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Avatar src={member.avatarUrl} name={member.name} size="sm" showRoleBadge={false} />
                      <div className="truncate">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-200 truncate">{member.name}</p>
                        <p className="text-[10px] text-neutral-500 truncate">@{member.username}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-sky-500 shrink-0">View</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Clearfeed Bluetooth & LAN Mesh Card */}
          <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-4 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                <Radio className="w-4 h-4 animate-pulse" />
                Clearfeed Mesh (Bluetooth)
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-mono font-bold">
                {meshPeers.length} peers
              </span>
            </div>
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              Connect nearby. Communicate offline.
            </p>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Communicate with nearby phones and laptops over Bluetooth LE & local LAN even with Wi-Fi off.
            </p>
            <button
              onClick={() => onNavigate('mesh')}
              className="w-full mt-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              Open Bluetooth Mesh
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeView;
