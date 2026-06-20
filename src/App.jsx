import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Stories from "./components/Stories";
import Feed from "./components/Feed";
import VoiceControlPanel from "./components/VoiceControlPanel";
import AuthPage from "./components/AuthPage";
import CreateContentModal from "./components/CreateContentModal";
import ErrorBoundary from "./components/ErrorBoundary";
import { FeedSkeleton, PageSkeleton, StoriesSkeleton } from "./components/SkeletonLoaders";
import { AccessibilityProvider, useA11y } from "./context/AccessibilityContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { MessagesProvider } from "./context/MessagesContext";
import { postsArr, storiesArr } from "./data/data";

const SearchPage = lazy(() => import("./components/SearchPage"));
const ReelsPage = lazy(() => import("./components/ReelsPage"));
const ProfilePage = lazy(() => import("./components/ProfilePage"));
const MessagesPage = lazy(() => import("./components/MessagesPage"));

function MainContent() {
  const { highContrast, textSize, announce } = useA11y();
  const { currentUser } = useAuth();
  const [activePage, setActivePage] = useState("Home");
  const [posts, setPosts] = useState(postsArr);
  const [stories, setStories] = useState(storiesArr);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const mainRef = useRef(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 450);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    announce(`${activePage} page loaded. Voice Assist is active.`);
    mainRef.current?.focus({ preventScroll: true });
  }, [activePage, announce]);

  useEffect(() => {
    const handleOpenCreate = () => setIsCreateOpen(true);
    const handleRefresh = () => {
      setIsLoading(true);
      window.setTimeout(() => {
        setIsLoading(false);
        announce("Feed refreshed.");
      }, 500);
    };
    const handleKeyDown = (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      const key = event.key.toLowerCase();
      const keyMap = {
        h: "Home",
        e: "Search",
        r: "Reels",
        p: "Profile",
        m: "Messages",
      };

      if (keyMap[key]) {
        event.preventDefault();
        setActivePage(keyMap[key]);
      }

      if (key === "c") {
        event.preventDefault();
        setIsCreateOpen(true);
      }
    };

    window.addEventListener("openCreateContent", handleOpenCreate);
    window.addEventListener("refreshFeed", handleRefresh);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("openCreateContent", handleOpenCreate);
      window.removeEventListener("refreshFeed", handleRefresh);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [announce]);

  const handleCreatePost = ({ caption, imageUrl, altText, hashtags }) => {
    const nextPost = {
      id: Date.now(),
      user: currentUser?.name || "You",
      imageUrl,
      altText,
      caption,
      hashtags,
      comments: [],
    };

    setPosts((currentPosts) => [nextPost, ...currentPosts]);
    setActivePage("Home");
    announce("Your post was added to the top of the feed.");
  };

  const handleCreateStory = ({ description, imageUrl }) => {
    const nextStory = {
      id: Date.now(),
      user: currentUser?.name || "You",
      description,
      imageUrl,
    };

    setStories((currentStories) => [nextStory, ...currentStories]);
    announce("Your story was added.");
  };

  if (!currentUser) {
    return <AuthPage />;
  }

  const renderPage = () => {
    if (isLoading && activePage === "Home") {
      return (
        <>
          <StoriesSkeleton />
          <FeedSkeleton />
        </>
      );
    }

    switch (activePage) {
      case "Search":
        return <SearchPage posts={posts} />;
      case "Reels":
        return <ReelsPage posts={posts} />;
      case "Profile":
        return <ProfilePage posts={posts} />;
      case "Messages":
        return <MessagesPage />;
      case "Shop":
        return <SearchPage posts={posts} />;
      default:
        return (
          <>
            <Stories stories={stories} onAddStory={() => setIsCreateOpen(true)} />
            <Feed posts={posts} />
          </>
        );
    }
  };

  return (
    <div
      className={`app-shell flex min-h-screen justify-center transition-all ${
        highContrast ? "bg-black" : "bg-zinc-50"
      }`}
    >
      <div
        style={{ fontSize: `${textSize}%` }}
        className={`app-frame w-full min-h-screen flex flex-col shadow-2xl relative
          ${highContrast ? "bg-black border-x-2 border-white" : "bg-white border-x border-zinc-200"}
        `}
      >
        <div className="shrink-0 bg-zinc-900 text-white text-center py-2 text-sm font-medium flex items-center justify-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          Voice Assist Active
        </div>

        <Header activePage={activePage} onNavigate={setActivePage} onCreate={() => setIsCreateOpen(true)} />

        <main
          ref={mainRef}
          tabIndex={-1}
          data-page-container="true"
          className="min-h-0 flex-1 basis-0 overflow-y-auto overscroll-contain scroll-smooth focus:outline-none"
          aria-label={`${activePage} content`}
        >
          <Suspense fallback={<PageSkeleton />}>
            {renderPage()}
          </Suspense>
        </main>

        <VoiceControlPanel activePage={activePage} onNavigate={setActivePage} />
        <Footer activePage={activePage} onNavigate={setActivePage} />
        <CreateContentModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreatePost={handleCreatePost}
          onCreateStory={handleCreateStory}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AccessibilityProvider>
        <AuthProvider>
          <MessagesProvider>
            <MainContent />
          </MessagesProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}
