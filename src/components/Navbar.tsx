import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Library,
  Menu,
  Moon,
  Search,
  Shield,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useNexus } from '../context/NexusContext';
import { PWAInstallButton } from './PWAInstallButton';

interface NavLinkItem {
  label: string;
  to: string;
  match: (route: string) => boolean;
}

const PRIMARY_NAV_ITEMS: NavLinkItem[] = [
  { label: 'Home', to: '/', match: (r) => r === '/' },
  {
    label: 'Movies',
    to: '/directory?type=movie',
    match: (r) => r.startsWith('/directory') && r.includes('type=movie'),
  },
  {
    label: 'Series',
    to: '/directory?type=series',
    match: (r) => r.startsWith('/directory') && r.includes('type=series'),
  },
  {
    label: 'Timeline',
    to: '/timeline',
    match: (r) => r.startsWith('/timeline'),
  },
  {
    label: 'Characters',
    to: '/characters',
    match: (r) => r.startsWith('/characters'),
  },
  {
    label: 'Multiverse',
    to: '/multiverse',
    match: (r) => r.startsWith('/multiverse'),
  },
  {
    label: 'Watch Guide',
    to: '/watch-guide',
    match: (r) => r.startsWith('/watch-guide'),
  },
  {
    label: 'Upcoming',
    to: '/upcoming',
    match: (r) => r.startsWith('/upcoming'),
  },
];

const ARCHIVE_MENU_ITEMS: NavLinkItem[] = [
  {
    label: 'Nexus Explorer (Graph)',
    to: '/explorer',
    match: (r) => r.startsWith('/explorer'),
  },
  {
    label: 'MCU Mysteries',
    to: '/mysteries',
    match: (r) => r.startsWith('/mysteries'),
  },
  {
    label: 'Post-Credit Scenes',
    to: '/post-credits',
    match: (r) => r.startsWith('/post-credits'),
  },
  {
    label: 'Comics vs. MCU',
    to: '/comics-vs-mcu',
    match: (r) => r.startsWith('/comics-vs-mcu'),
  },
  {
    label: 'Events & Causality',
    to: '/events',
    match: (r) => r.startsWith('/events'),
  },
  {
    label: 'Artifacts & Tech',
    to: '/artifacts',
    match: (r) => r.startsWith('/artifacts'),
  },
  {
    label: 'Locations & Orgs',
    to: '/locations',
    match: (r) => r.startsWith('/locations'),
  },
  {
    label: 'Interactive Hub',
    to: '/interactive',
    match: (r) => r.startsWith('/interactive'),
  },
  {
    label: 'Full Directory',
    to: '/directory',
    match: (r) => r === '/directory',
  },
  {
    label: 'Admin Audit Console',
    to: '/admin',
    match: (r) => r.startsWith('/admin'),
  },
];

export function Navbar() {
  const {
    route,
    navigate,
    colorMode,
    toggleColorMode,
    setIsSearchOpen,
    spoilerMode,
  } = useNexus();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const archiveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (archiveRef.current && !archiveRef.current.contains(e.target as Node)) {
        setArchiveOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleNav = (to: string) => {
    setMobileMenuOpen(false);
    setArchiveOpen(false);
    navigate(to);
  };

  const archiveActive = ARCHIVE_MENU_ITEMS.some((i) => i.match(route));

  return (
    <header className="fixed top-3 left-0 right-0 z-50 px-3 sm:px-5 pointer-events-none">
      <nav
        aria-label="MCU NEXUS Primary Navigation"
        className="pointer-events-auto mx-auto max-w-[1440px] liquid-glass-nav rounded-2xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2"
      >
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 shrink-0 group text-left"
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs tracking-tight text-white transition-transform duration-200 group-hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            }}
          >
            MN
          </span>
          <span className="font-display font-bold tracking-tight text-sm sm:text-[15px] text-zinc-950 dark:text-white whitespace-nowrap">
            MCU NEXUS
          </span>
        </button>

        {/* Desktop Single-Row Navigation */}
        <div className="hidden xl:flex items-center gap-0.5 min-w-0">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = item.match(route);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.to)}
                className={`px-2 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-white font-semibold'
                    : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                }`}
                style={active ? { backgroundColor: 'var(--accent-primary)' } : undefined}
              >
                {item.label}
              </button>
            );
          })}

          {/* Grouped Secondary Archive & Explorer Menu */}
          <div className="relative" ref={archiveRef}>
            <button
              type="button"
              aria-expanded={archiveOpen}
              onClick={() => setArchiveOpen((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors ${
                archiveActive
                  ? 'text-white font-semibold'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={archiveActive ? { backgroundColor: 'var(--accent-primary)' } : undefined}
            >
              <span>Discover</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {archiveOpen && (
              <div className="absolute left-0 mt-2 w-60 liquid-glass rounded-2xl p-2 bg-white/95 dark:bg-zinc-950/95 shadow-2xl space-y-0.5">
                {ARCHIVE_MENU_ITEMS.map((item) => {
                  const active = item.match(route);
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleNav(item.to)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        active
                          ? 'text-white font-semibold'
                          : 'text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                      style={active ? { backgroundColor: 'var(--accent-primary)' } : undefined}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton compact />

          <button
            type="button"
            onClick={() => handleNav('/library')}
            aria-label={`Open My Library & Spoiler Mode (${spoilerMode})`}
            title={`Library & Settings · Spoiler Mode: ${spoilerMode}`}
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-colors ${
              route.startsWith('/library')
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-black'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            <span>Library</span>
            <Shield
              className={`w-3 h-3 ${
                spoilerMode === 'all-spoilers' ? 'text-amber-500' : 'text-emerald-500'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => handleNav('/nexus-ai')}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors border ${
              route.startsWith('/nexus-ai')
                ? 'text-white border-transparent'
                : 'border-zinc-300/70 dark:border-white/15 text-zinc-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
            }`}
            style={
              route.startsWith('/nexus-ai')
                ? { backgroundColor: 'var(--accent-primary)' }
                : undefined
            }
          >
            <Sparkles
              className="w-3.5 h-3.5"
              style={{
                color: route.startsWith('/nexus-ai') ? '#fff' : 'var(--accent-primary)',
              }}
            />
            <span>NEXUS AI</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Open Universal Search"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 border border-zinc-300/60 dark:border-white/10 whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline font-mono-data text-[10px] text-zinc-500 dark:text-zinc-400">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            {colorMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Encyclopedia Navigation Menu"
            className="xl:hidden w-8 h-8 rounded-lg flex items-center justify-center text-zinc-800 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto xl:hidden mt-2 mx-auto max-w-[1440px] liquid-glass rounded-2xl p-4 bg-white/95 dark:bg-zinc-950/95 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[...PRIMARY_NAV_ITEMS, ...ARCHIVE_MENU_ITEMS].map((item) => {
              const active = item.match(route);
              return (
                <button
                  key={`${item.label}-${item.to}`}
                  type="button"
                  onClick={() => handleNav(item.to)}
                  className={`px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  style={active ? { backgroundColor: 'var(--accent-primary)' } : undefined}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('/library')}
              className="px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10"
            >
              My Library & Spoilers
            </button>
            <button
              type="button"
              onClick={() => handleNav('/nexus-ai')}
              className="px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <span>NEXUS AI</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
