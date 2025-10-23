import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "./contexts/AuthContext";
import LandingPage from "./components/LandingPage";
import ReaderInterface from "./components/ReaderInterface";
import AuthModal from "./components/AuthModal";
import { ExtractedContent } from "./utils/contentExtractor";
import {
  addToReadingHistory,
  addToBookmarks,
  getSessionData,
} from "./utils/sessionStorage";
import {
  saveReadingHistory,
  saveBookmark,
  deleteBookmark,
  getBookmarks,
} from "./firebase/firestore";

function App() {
  const [currentContent, setCurrentContent] = useState<ExtractedContent | null>(
    null
  );
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [bookmarks, setBookmarks] = useState<
    Array<{ id: string; title: string; url?: string; content: string }>
  >([]);
  const { user, isGuest, isLoading } = useAuth();

  const loadBookmarks = useCallback(async () => {
    if (user && !isGuest) {
      try {
        const userBookmarks = await getBookmarks(user.uid);
        setBookmarks(userBookmarks);
      } catch (error) {
        console.error("Error loading bookmarks:", error);
      }
    } else {
      // Load from session storage for guests
      const sessionData = getSessionData();
      setBookmarks(sessionData.bookmarks);
    }
  }, [user, isGuest]);

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const handleContentExtracted = async (content: ExtractedContent) => {
    setCurrentContent(content);

    // Save to reading history
    if (user && !isGuest) {
      try {
        await saveReadingHistory({
          title: content.title,
          url: content.url,
          content: content.content,
          userId: user.uid,
        });
      } catch (error) {
        console.error("Error saving reading history:", error);
      }
    } else {
      addToReadingHistory({
        title: content.title,
        url: content.url,
        content: content.content,
      });
    }
  };

  const handleBack = () => {
    setCurrentContent(null);
  };

  const handleBookmark = async () => {
    if (!currentContent) return;

    const bookmarkData = {
      title: currentContent.title,
      url: currentContent.url,
      content: currentContent.content,
    };

    if (user && !isGuest) {
      try {
        await saveBookmark({
          ...bookmarkData,
          userId: user.uid,
        });
        await loadBookmarks();
      } catch (error) {
        console.error("Error saving bookmark:", error);
      }
    } else {
      addToBookmarks(bookmarkData);
      await loadBookmarks();
    }
  };

  const isCurrentContentBookmarked = () => {
    if (!currentContent) return false;
    return bookmarks.some(
      (bookmark) =>
        bookmark.title === currentContent.title &&
        bookmark.content === currentContent.content
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading Speakit...</p>
        </div>
      </div>
    );
  }

  if (currentContent) {
    return (
      <ReaderInterface
        content={currentContent}
        onBack={handleBack}
        onBookmark={handleBookmark}
        isBookmarked={isCurrentContentBookmarked()}
      />
    );
  }

  return (
    <>
      <LandingPage onContentExtracted={handleContentExtracted} />

      {/* Auth Button */}
      <div className="fixed top-4 right-4 z-40">
        {user ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">
              {isGuest ? "Guest" : user.email}
            </span>
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              Account
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            Sign In
          </button>
        )}
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
}

export default App;
