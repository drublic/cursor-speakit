export interface SessionData {
  readingHistory: Array<{
    id: string;
    title: string;
    url?: string;
    content: string;
    timestamp: number;
  }>;
  bookmarks: Array<{
    id: string;
    title: string;
    url?: string;
    content: string;
    timestamp: number;
  }>;
}

const SESSION_KEY = "speakit_session_data";

export const getSessionData = (): SessionData => {
  try {
    const data = sessionStorage.getItem(SESSION_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading session data:", error);
  }

  return {
    readingHistory: [],
    bookmarks: [],
  };
};

export const saveSessionData = (data: SessionData): void => {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving session data:", error);
  }
};

export const addToReadingHistory = (
  item: Omit<SessionData["readingHistory"][0], "id" | "timestamp">
): void => {
  const data = getSessionData();
  const newItem = {
    ...item,
    id: Date.now().toString(),
    timestamp: Date.now(),
  };

  data.readingHistory.unshift(newItem);

  // Keep only last 50 items
  if (data.readingHistory.length > 50) {
    data.readingHistory = data.readingHistory.slice(0, 50);
  }

  saveSessionData(data);
};

export const addToBookmarks = (
  item: Omit<SessionData["bookmarks"][0], "id" | "timestamp">
): void => {
  const data = getSessionData();
  const newItem = {
    ...item,
    id: Date.now().toString(),
    timestamp: Date.now(),
  };

  data.bookmarks.unshift(newItem);
  saveSessionData(data);
};

export const removeFromBookmarks = (id: string): void => {
  const data = getSessionData();
  data.bookmarks = data.bookmarks.filter((item) => item.id !== id);
  saveSessionData(data);
};

export const clearSessionData = (): void => {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error("Error clearing session data:", error);
  }
};
