import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  deleteDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "./config";

export interface ReadingHistory {
  id: string;
  title: string;
  url?: string;
  content: string;
  timestamp: Timestamp;
  userId: string;
}

export interface Bookmark {
  id: string;
  title: string;
  url?: string;
  content: string;
  timestamp: Timestamp;
  userId: string;
}

export const saveReadingHistory = async (
  history: Omit<ReadingHistory, "id" | "timestamp">
) => {
  try {
    const docRef = await addDoc(collection(db, "readingHistory"), {
      ...history,
      timestamp: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving reading history:", error);
    throw error;
  }
};

export const getReadingHistory = async (userId: string) => {
  try {
    const q = query(
      collection(db, "readingHistory"),
      where("userId", "==", userId),
      orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    })) as ReadingHistory[];
  } catch (error) {
    console.error("Error getting reading history:", error);
    throw error;
  }
};

export const saveBookmark = async (
  bookmark: Omit<Bookmark, "id" | "timestamp">
) => {
  try {
    const docRef = await addDoc(collection(db, "bookmarks"), {
      ...bookmark,
      timestamp: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving bookmark:", error);
    throw error;
  }
};

export const getBookmarks = async (userId: string) => {
  try {
    const q = query(
      collection(db, "bookmarks"),
      where("userId", "==", userId),
      orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data(),
    })) as Bookmark[];
  } catch (error) {
    console.error("Error getting bookmarks:", error);
    throw error;
  }
};

export const deleteBookmark = async (bookmarkId: string) => {
  try {
    await deleteDoc(doc(db, "bookmarks", bookmarkId));
  } catch (error) {
    console.error("Error deleting bookmark:", error);
    throw error;
  }
};
