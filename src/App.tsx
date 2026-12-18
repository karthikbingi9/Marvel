import React, { Component, Suspense, lazy } from 'react';
import { NexusProvider, useNexus } from './context/NexusContext';
import { Navbar } from './components/Navbar';
import { SearchCommandPalette } from './components/SearchCommandPalette';
import { Footer } from './components/Footer';
import { CursorGlassTracker } from './components/CursorGlassTracker';
import { OfflineIndicator } from './components/OfflineIndicator';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const DirectoryPage = lazy(() =>
  import('./pages/DirectoryPage').then((m) => ({ default: m.DirectoryPage }))
);
const ProductionDetailPage = lazy(() =>
  import('./pages/ProductionDetailPage').then((m) => ({
    default: m.ProductionDetailPage,
  }))
);
const TimelinePage = lazy(() =>
  import('./pages/TimelinePage').then((m) => ({ default: m.TimelinePage }))
);
const EventsPage = lazy(() =>
  import('./pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const CharactersPage = lazy(() =>
  import('./pages/CharactersPage').then((m) => ({ default: m.CharactersPage }))
);
const MultiversePage = lazy(() =>
  import('./pages/MultiversePage').then((m) => ({ default: m.MultiversePage }))
);
const ArtifactsPage = lazy(() =>
  import('./pages/ArtifactsPage').then((m) => ({ default: m.ArtifactsPage }))
);
const LocationsPage = lazy(() =>
  import('./pages/LocationsPage').then((m) => ({ default: m.LocationsPage }))
);
const WatchGuidePage = lazy(() =>
  import('./pages/WatchGuidePage').then((m) => ({ default: m.WatchGuidePage }))
);
const UpcomingPage = lazy(() =>
  import('./pages/UpcomingPage').then((m) => ({ default: m.UpcomingPage }))
);
const InteractiveHubPage = lazy(() =>
  import('./pages/InteractiveHubPage').then((m) => ({
    default: m.InteractiveHubPage,
  }))
);
const NexusAiPage = lazy(() =>
  import('./pages/NexusAiPage').then((m) => ({ default: m.NexusAiPage }))
);
const NexusExplorerPage = lazy(() =>
  import('./pages/NexusExplorerPage').then((m) => ({ default: m.NexusExplorerPage }))
);
const MysteriesPage = lazy(() =>
  import('./pages/MysteriesPage').then((m) => ({ default: m.MysteriesPage }))
);
const PostCreditsPage = lazy(() =>
  import('./pages/PostCreditsPage').then((m) => ({ default: m.PostCreditsPage }))
);
const ComicsComparisonPage = lazy(() =>
  import('./pages/ComicsComparisonPage').then((m) => ({ default: m.ComicsComparisonPage }))
);
const UserLibraryPage = lazy(() =>
  import('./pages/UserLibraryPage').then((m) => ({ default: m.UserLibraryPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

class RouteErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-6 pt-32 pb-20 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl text-zinc-950 dark:text-white">
            Encyclopedia View Error
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {this.state.message || 'An unexpected rendering issue occurred.'}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.href = '/';
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Return to MCU NEXUS Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageLoadingFallback() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center pt-20">
      <div className="text-xs font-mono-data uppercase tracking-widest text-zinc-500">
        Loading Encyclopedia Archive...
      </div>
    </div>
  );
}

function NexusRouter() {
  const { route, navigate } = useNexus();
  const pathname = route.split('?')[0].split('#')[0] || '/';

  const renderPage = () => {
    if (pathname === '/') return <HomePage />;
    if (pathname === '/directory') return <DirectoryPage />;
    if (pathname.startsWith('/productions/')) {
      const slug = decodeURIComponent(pathname.replace('/productions/', '').replace(/\/$/, ''));
      return <ProductionDetailPage slug={slug} />;
    }
    if (pathname === '/timeline') return <TimelinePage />;
    if (pathname === '/events') return <EventsPage />;
    if (pathname.startsWith('/events/')) {
      const slug = decodeURIComponent(pathname.replace('/events/', '').replace(/\/$/, ''));
      return <EventsPage selectedSlug={slug} />;
    }
    if (pathname === '/characters') return <CharactersPage />;
    if (pathname.startsWith('/characters/')) {
      const slug = decodeURIComponent(pathname.replace('/characters/', '').replace(/\/$/, ''));
      return <CharactersPage slug={slug} />;
    }
    if (pathname === '/multiverse') return <MultiversePage />;
    if (pathname === '/explorer') return <NexusExplorerPage />;
    if (pathname === '/mysteries') return <MysteriesPage />;
    if (pathname === '/post-credits') return <PostCreditsPage />;
    if (pathname === '/comics-vs-mcu') return <ComicsComparisonPage />;
    if (pathname === '/library') return <UserLibraryPage />;
    if (pathname === '/admin') return <AdminPage />;
    if (pathname === '/artifacts') return <ArtifactsPage />;
    if (pathname.startsWith('/artifacts/')) {
      const slug = decodeURIComponent(pathname.replace('/artifacts/', '').replace(/\/$/, ''));
      return <ArtifactsPage slug={slug} />;
    }
    if (pathname === '/locations') return <LocationsPage />;
    if (pathname.startsWith('/locations/')) {
      const slug = decodeURIComponent(pathname.replace('/locations/', '').replace(/\/$/, ''));
      return <LocationsPage slug={slug} />;
    }
    if (pathname === '/watch-guide') return <WatchGuidePage />;
    if (pathname === '/upcoming') return <UpcomingPage />;
    if (pathname === '/interactive') return <InteractiveHubPage />;
    if (pathname === '/nexus-ai') return <NexusAiPage />;

    return (
      <div className="mx-auto max-w-xl px-6 pt-32 pb-20 text-center space-y-4">
        <h1 className="font-display font-bold text-3xl text-zinc-950 dark:text-white">
          Archive Sector Not Found
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          The requested path &ldquo;{pathname}&rdquo; is not mapped in MCU NEXUS.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        >
          Return Home
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black text-zinc-950 dark:text-white transition-colors duration-300">
      <CursorGlassTracker />
      <Navbar />
      <SearchCommandPalette />
      <OfflineIndicator />
      <main className="flex-1">
        <RouteErrorBoundary>
          <Suspense fallback={<PageLoadingFallback />}>{renderPage()}</Suspense>
        </RouteErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <NexusProvider>
      <NexusRouter />
    </NexusProvider>
  );
}
