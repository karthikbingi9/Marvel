import React from 'react';
import { useNexus } from '../context/NexusContext';
import {
  PRODUCTIONS,
  CHARACTERS,
  TIMELINE_EVENTS,
  MULTIVERSE_NODES,
  MCU_MYSTERIES,
} from '../data/index';

export function Footer() {
  const { navigate } = useNexus();

  return (
    <footer className="mt-24 border-t border-zinc-200 dark:border-white/10 bg-white dark:bg-black">
      <div className="mx-auto max-w-[1420px] px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-zinc-200 dark:border-white/10">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs text-white"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                }}
              >
                MN
              </span>
              <span className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                MCU NEXUS
              </span>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md leading-relaxed">
              Interactive digital encyclopedia indexing the Marvel Cinematic Universe across Phases 1–6,
              historical eras, branching timelines, characters, mysteries, artifacts, and verified multiverse lore.
            </p>
            <div className="text-xs font-mono-data text-zinc-500">
              {PRODUCTIONS.length} Productions · {CHARACTERS.length} Characters · {TIMELINE_EVENTS.length} Events ·{' '}
              {MULTIVERSE_NODES.length} Realities · {MCU_MYSTERIES.length} Mysteries
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
              Encyclopedia
            </h4>
            <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              <li>
                <button type="button" onClick={() => navigate('/directory')} className="hover:underline">
                  Movies & Series Directory
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/timeline')} className="hover:underline">
                  Interactive Timeline
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/characters')} className="hover:underline">
                  Character Profiles & Family Trees
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/mysteries')} className="hover:underline">
                  MCU Mysteries Dossier
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/post-credits')} className="hover:underline">
                  Post-Credit Scene Library
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/comics-vs-mcu')} className="hover:underline">
                  Comics vs. MCU Archive
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-3">
              Explore & Tools
            </h4>
            <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
              <li>
                <button type="button" onClick={() => navigate('/explorer')} className="hover:underline">
                  Nexus Explorer (2D Graph)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/multiverse')} className="hover:underline">
                  3D Multiverse Explorer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/artifacts')} className="hover:underline">
                  Infinity Stones & Tech Evolution
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/watch-guide')} className="hover:underline">
                  Watch Order & Episode Guides
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/library')} className="hover:underline">
                  My Library, Spoilers & Backups
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/admin')} className="hover:underline">
                  Database Coverage & Admin
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-500">
          <p>
            Unofficial Fan Project Disclaimer: MCU NEXUS is an independent, non-commercial fan encyclopedia
            and is not affiliated with, endorsed by, or sponsored by Marvel Studios or The Walt Disney Company.
          </p>
          <span className="font-mono-data whitespace-nowrap">
            Archive Verified Dec 2026
          </span>
        </div>
      </div>
    </footer>
  );
}
