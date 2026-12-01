import React, { useState, useEffect } from 'react';
import {
  Home,
  MessageSquare,
  Radio,
  Users,
  Code2,
  Compass,
  Settings,
  ChevronLeft,
  ChevronRight,
  Wifi,
  WifiOff,
  Search,
  Bell,
  LogOut,
  GraduationCap,
  Keyboard,
  Play,
  Trophy,
  Bookmark,
  User as UserIcon,
  ShieldAlert,
  Newspaper,
  Phone,
  Palette,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useMesh } from '../../mesh/context/MeshContext';
import { useNotifications } from '../../context/NotificationContext';
import { useCall } from '../../context/CallContext';
import { ClearfeedLogo } from '../common/ClearfeedIcons';
import Avatar from '../common/Avatar';

interface DesktopLayoutProps {
  currentSection: string;
  onNavigate: (section: string) => void;
  children: React.ReactNode;
}

export const DesktopLayout: React.FC<DesktopLayoutProps> = ({
  currentSection,
  onNavigate,
  children,
}) => {
  const { user, backendConnected, logout, isAdmin } = useAuth();
  const { currentTheme, openThemeModal } = useTheme();
  const { transportState, peers: meshPeers } = useMesh();
  const { unreadCount, unreadMessagesCount } = useNotifications();
  const {
    spacesList,
    activeSpace,
    setIsSpacesModalOpen,
    openNewCallModal,
    activeGroupCall,
    setIsGroupCallModalOpen,
  } = useCall() as any;

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('pulse518_desktop_sidebar_collapsed') === 'true';
  });

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('pulse518_desktop_sidebar_collapsed', String(next));
      return next;
    });
  };

  // Global Keyboard Shortcuts & Tauri System Tray Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'M' || e.key === 'm')) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('clearfeed:toggle-mic-mute'));
      } else if ((e.ctrlKey || e.metaKey) && e.key === '1') {
        e.preventDefault();
        onNavigate('home');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '2') {
        e.preventDefault();
        onNavigate('code');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '3') {
        e.preventDefault();
        onNavigate('learn');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '4') {
        e.preventDefault();
        onNavigate('messages');
      } else if ((e.ctrlKey || e.metaKey) && e.key === '5') {
        e.preventDefault();
        onNavigate('mesh');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        onNavigate('mesh');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        onNavigate('learn');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') {
        e.preventDefault();
        onNavigate('typing');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        onNavigate('code-practice');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onNavigate('search');
      } else if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        onNavigate('settings');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Listen to tray events if running in Tauri
    let unlistenTauriNav: (() => void) | undefined;
    let unlistenTauriMute: (() => void) | undefined;

    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      import('@tauri-apps/api/event').then(({ listen }) => {
        listen<string>('desktop://navigate', (event) => {
          if (event.payload) onNavigate(event.payload);
        }).then((unlisten) => {
          unlistenTauriNav = unlisten;
        });

        listen('desktop://toggle-mute', () => {
          window.dispatchEvent(new CustomEvent('clearfeed:toggle-mic-mute'));
        }).then((unlisten) => {
          unlistenTauriMute = unlisten;
        });
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (unlistenTauriNav) unlistenTauriNav();
      if (unlistenTauriMute) unlistenTauriMute();
    };
  }, [onNavigate]);

  const handleOpenAudioHub = () => {
    if (activeGroupCall) {
      setIsGroupCallModalOpen(true);
    } else if (activeSpace) {
      setIsSpacesModalOpen(true);
    } else {
      openNewCallModal('direct');
    }
  };

  const navItems: Array<{
    id: string;
    label: string;
    icon: any;
    badge?: number;
    offline?: boolean;
    highlight?: boolean;
    shortcut?: string;
  }> = [
    { id: 'home', label: 'Home Feed', icon: Home, shortcut: 'Ctrl+1' },
    { id: 'explore', label: 'Explore Topics', icon: Compass },
    { id: 'typing', label: 'Typing Arena', icon: Keyboard, offline: true, shortcut: 'Ctrl+T' },
    { id: 'code-practice', label: 'Code Practice', icon: Play, offline: true, shortcut: 'Ctrl+P' },
    { id: 'learn', label: 'Learn & Academy', icon: GraduationCap, offline: true, shortcut: 'Ctrl+3' },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'code', label: 'Code Hub', icon: Code2, shortcut: 'Ctrl+2' },
    { id: 'digest', label: 'Weekly Digest', icon: Newspaper },
    { id: 'messages', label: 'Messages & AI', icon: MessageSquare, badge: unreadMessagesCount, shortcut: 'Ctrl+4' },
    { id: 'mesh', label: 'Bluetooth Mesh', icon: Radio, highlight: true, shortcut: 'Ctrl+M' },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
    { id: 'members', label: 'Community', icon: Users },
    { id: 'search', label: 'Search', icon: Search, shortcut: 'Ctrl+K' },
    { id: 'profile', label: 'My Profile', icon: UserIcon },
    { id: 'diagnostics', label: 'Diagnostics', icon: Activity },
    ...(isAdmin
      ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldAlert, highlight: true }]
      : []),
    { id: 'settings', label: 'Settings', icon: Settings, shortcut: 'Ctrl+,' },
  ];

  const isMeshConnected = transportState === 'CONNECTED_PEERS';
  const isMeshOff = transportState === 'BLUETOOTH_OFF' || transportState === 'UNSUPPORTED';

  return (
    <div className="h-screen w-screen flex flex-col bg-neutral-50 dark:bg-black text-neutral-900 dark:text-neutral-100 overflow-hidden font-sans transition-colors duration-200">
      {/* Top Native Desktop Title / Status Toolbar */}
      <header
        data-tauri-drag-region
        className="h-11 px-4 bg-white/95 dark:bg-[#0d1017]/95 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800/80 flex items-center justify-between gap-3 shrink-0 select-none z-30"
      >
        {/* Left: App Identity + Backend DB Connection Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition"
          >
            <ClearfeedLogo className="w-5 h-5 text-sky-500 shrink-0" />
            <span className="font-black text-xs tracking-wide text-neutral-900 dark:text-neutral-100">
              Clear<span className="text-sky-500">feed</span>
            </span>
            <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700/70">
              Desktop
            </span>
          </button>

          <span className="text-neutral-300 dark:text-neutral-700">|</span>

          <div className="flex items-center gap-1.5 text-[11px]">
            {backendConnected ? (
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <Wifi className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Database Synced</span>
                <span className="md:hidden">Online</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                <WifiOff className="w-3.5 h-3.5" />
                <span>Offline Mode</span>
              </span>
            )}
          </div>
        </div>

        {/* Center: Quick Command Search Trigger */}
        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="hidden md:flex items-center justify-between gap-6 px-3.5 py-1.5 rounded-xl bg-neutral-100/90 dark:bg-[#16181c] border border-neutral-200/80 dark:border-neutral-800 hover:border-sky-500/50 text-xs text-neutral-500 dark:text-neutral-400 w-72 lg:w-96 transition cursor-pointer"
          title="Search posts, code, and members (Ctrl+K)"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-neutral-400" />
            <span>Search posts, code, members...</span>
          </span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 text-neutral-500">
            Ctrl+K
          </kbd>
        </button>

        {/* Right: Audio Calls, Display Theme & Mesh Bluetooth Status */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleOpenAudioHub}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-sky-500/40 text-[11px] font-semibold text-neutral-700 dark:text-neutral-200 cursor-pointer transition"
            title="Voice Calls, Group Calls & Live Spaces"
          >
            <Phone className="w-3 h-3 text-sky-500" />
            <span className="hidden sm:inline">Calls & Spaces</span>
            {spacesList?.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-bold animate-pulse">
                LIVE {spacesList.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={openThemeModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-sky-500/40 text-[11px] font-semibold text-neutral-700 dark:text-neutral-200 cursor-pointer transition"
            title={`Display Theme: ${currentTheme.name}`}
          >
            <Palette className="w-3 h-3" style={{ color: currentTheme.accentColor }} />
            <span className="hidden lg:inline">{currentTheme.name}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mesh')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] cursor-pointer transition ${
              isMeshConnected
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                : isMeshOff
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                : 'bg-neutral-100 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 hover:border-emerald-500/40 text-neutral-700 dark:text-neutral-300'
            }`}
            title="Clearfeed Bluetooth & LAN Mesh (Ctrl+M)"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isMeshConnected
                  ? 'bg-emerald-500 animate-pulse'
                  : isMeshOff
                  ? 'bg-amber-500'
                  : 'bg-emerald-400 animate-pulse'
              }`}
            />
            <span className="font-semibold hidden sm:inline">Mesh</span>
            <span className="font-mono text-[10px] opacity-85">
              {meshPeers.length > 0 ? `${meshPeers.length} peers` : transportState}
            </span>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Desktop Navigation Sidebar */}
        <aside
          className={`${
            sidebarCollapsed ? 'w-[74px]' : 'w-64'
          } bg-white/90 dark:bg-[#0b0e14]/95 border-r border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between transition-all duration-200 shrink-0 select-none`}
        >
          {/* Top Nav List */}
          <div className="p-2.5 space-y-0.5 overflow-y-auto flex-1 sidebar-scroll">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              const hasBadge = typeof item.badge === 'number' && item.badge > 0;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  title={sidebarCollapsed ? `${item.label}${item.shortcut ? ` (${item.shortcut})` : ''}` : item.shortcut}
                  className={`group w-full flex items-center ${
                    sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3'
                  } py-2 rounded-xl text-[13.5px] font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                    isActive
                      ? item.highlight
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold ring-1 ring-emerald-500/30'
                        : 'bg-sky-50 dark:bg-neutral-800/90 text-sky-700 dark:text-white font-bold ring-1 ring-sky-500/20 dark:ring-white/10 shadow-2xs'
                      : item.highlight
                      ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                      : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  <div className="flex items-center min-w-0">
                    <div className="relative shrink-0">
                      <Icon
                        className={`w-[18px] h-[18px] transition-transform duration-150 group-hover:scale-105 ${
                          isActive
                            ? item.highlight
                              ? 'text-emerald-500 dark:text-emerald-400 stroke-[2.3]'
                              : 'text-sky-500 dark:text-sky-400 stroke-[2.3]'
                            : item.highlight
                            ? 'text-emerald-500 dark:text-emerald-400 stroke-[1.9]'
                            : 'text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-neutral-200 stroke-[1.8]'
                        }`}
                      />
                      {sidebarCollapsed && hasBadge && (
                        <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 text-[9px] font-black rounded-full bg-sky-500 text-white flex items-center justify-center animate-pulse shadow-sm">
                          {item.badge! > 9 ? '9+' : item.badge}
                        </span>
                      )}
                    </div>
                    {!sidebarCollapsed && (
                      <span className="ml-3 tracking-tight truncate">
                        {item.label}
                      </span>
                    )}
                  </div>

                  {!sidebarCollapsed && item.offline && !hasBadge && (
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                      OFFLINE
                    </span>
                  )}
                  {!sidebarCollapsed && hasBadge && (
                    <span className="ml-auto min-w-5 h-5 px-1.5 text-[10px] font-bold rounded-full bg-sky-500 text-white flex items-center justify-center shadow-sm">
                      {item.badge! > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom User Card & Collapse Toggle */}
          <div className="p-2.5 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-2 shrink-0">
            {user ? (
              <div
                className={`flex items-center justify-between ${
                  sidebarCollapsed ? 'justify-center p-1.5' : 'p-2'
                } rounded-xl bg-neutral-100/80 dark:bg-neutral-900/70 border border-neutral-200/70 dark:border-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-700 transition`}
              >
                <div
                  onClick={() => onNavigate('profile')}
                  className="flex items-center min-w-0 cursor-pointer flex-1 hover:opacity-90 group"
                  title={`View Profile (@${user.username})`}
                >
                  <Avatar
                    user={user}
                    src={user.avatarUrl}
                    name={user.name}
                    size={sidebarCollapsed ? 'sm' : 'md'}
                    showRoleBadge={false}
                  />
                  {!sidebarCollapsed && (
                    <div className="ml-2.5 min-w-0 flex-1">
                      <p className="text-xs font-bold text-neutral-900 dark:text-neutral-100 truncate group-hover:text-sky-500 transition-colors">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        @{user.username}
                      </p>
                    </div>
                  )}
                </div>
                {!sidebarCollapsed && (
                  <button
                    onClick={logout}
                    title="Sign Out"
                    className="p-1.5 hover:text-rose-500 text-neutral-400 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <div
                onClick={() => onNavigate('auth')}
                className={`flex items-center justify-center ${
                  sidebarCollapsed ? 'p-2' : 'px-3 py-2'
                } rounded-xl bg-sky-500/10 border border-sky-500/25 text-sky-600 dark:text-sky-400 text-xs font-bold cursor-pointer hover:bg-sky-500/20 transition`}
              >
                <span>{sidebarCollapsed ? 'In' : 'Sign In / Join'}</span>
              </div>
            )}

            <button
              onClick={toggleSidebar}
              className="w-full flex items-center justify-center py-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800/50 rounded-lg text-xs transition cursor-pointer"
              title={sidebarCollapsed ? 'Expand Sidebar (Ctrl+B)' : 'Collapse Sidebar (Ctrl+B)'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <div className="w-full flex items-center justify-between px-2">
                  <div className="flex items-center gap-1.5">
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-medium">Collapse Rail</span>
                  </div>
                  <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700/60">
                    Ctrl+B
                  </kbd>
                </div>
              )}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 bg-neutral-50 dark:bg-black overflow-hidden relative select-text">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DesktopLayout;
