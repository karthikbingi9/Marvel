import React, { useState } from 'react';
import { Menu, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import { useNexus } from '../context/NexusContext';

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
    label: 'Events',
    to: '/events',
    match: (r) => r.startsWith('/events'),
  },
  {
    label: 'Multiverse',
    to: '/multiverse',
    match: (r) => r.startsWith('/multiverse'),
  },
  {
    label: 'Artifacts',
    to: '/artifacts',
    match: (r) => r.startsWith('/artifacts'),
  },
  {
    label: 'Locations',
    to: '/locations',
    match: (r) => r.startsWith('/locations'),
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

export function Navbar() {
  const { route, navigate, colorMode, toggleColorMode, setIsSearchOpen } = useNexus();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (to: string) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <header className="fixed top-3 left-0 right-0 z-50 px-3 sm:px-5 pointer-events-none">
      <nav
        aria-label="MCU NEXUS Primary Navigation"
        className="pointer-events-auto mx-auto max-w-[1420px] liquid-glass-nav rounded-2xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2"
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
                    ? 'text-white dark:text-white font-semibold'
                    : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                      }
                    : undefined
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/interactive')}
            className={`hidden md:inline-flex items-center px-2.5 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap transition-colors ${
              route.startsWith('/interactive')
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-black'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            Hub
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
            <Sparkles className="w-3.5 h-3.5" style={{ color: route.startsWith('/nexus-ai') ? '#fff' : 'var(--accent-primary)' }} />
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
        <div className="pointer-events-auto xl:hidden mt-2 mx-auto max-w-[1420px] liquid-glass rounded-2xl p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = item.match(route);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.to)}
                  className={`px-3 py-2 rounded-xl text-left text-sm font-medium transition-colors ${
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
              onClick={() => handleNav('/directory')}
              className="px-3 py-2 rounded-xl text-left text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10"
            >
              Full Directory
            </button>
            <button
              type="button"
              onClick={() => handleNav('/interactive')}
              className="px-3 py-2 rounded-xl text-left text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10"
            >
              Interactive Hub
            </button>
            <button
              type="button"
              onClick={() => handleNav('/nexus-ai')}
              className="px-3 py-2 rounded-xl text-left text-sm font-semibold text-zinc-950 dark:text-white hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-1.5"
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
