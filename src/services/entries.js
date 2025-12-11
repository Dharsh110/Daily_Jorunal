// src/services/entries.js
// Firestore + Storage helpers for journal entries
import { db, storage, rtdb } from "../firebase";
import { collection, doc, getDoc, getDocs, query, where, orderBy, setDoc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { ref as dbRef, push, set, get, child, update, remove, onValue, query as rtdbQuery, orderByChild, equalTo } from "firebase/database";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { dataURLtoBlob } from "../uploadHelpers";

const isDataURL = (s) => typeof s === "string" && s.startsWith("data:");

async function uploadMediaDataURL(dataUrl, storagePath) {
  const blob = dataURLtoBlob(dataUrl);
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, blob, { contentType: blob.type });
  return await getDownloadURL(storageRef);
}

const useRTDB = () => (import.meta.env.VITE_USE_RTDB === "true") || (!!rtdb && !!(rtdb.app));

export async function fetchEntries(userId) {
  if (!userId) return [];
  if (useRTDB()) {
    // RTDB structure: /entries/{uid}/{entryId}
    const userEntriesRef = dbRef(rtdb, `entries/${userId}`);
    const snap = await get(userEntriesRef);
    const val = snap.val() || {};
    return Object.entries(val)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } else {
    const q = query(
      collection(db, "entries"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
}

export async function saveEntry({ id, title, description, date, images = [], videos = [], favorite = false }, userId) {
  if (!userId) throw new Error("Missing userId");

  // Determine entryId for both Firestore and RTDB
  let entryId = id;
  if (!entryId) {
    if (useRTDB()) {
      // generate a key using push()
      entryId = push(dbRef(rtdb, `entries/${userId}`)).key;
    } else {
      entryId = doc(collection(db, "entries")).id;
    }
  }

  // Resolve media depending on backend
  // For RTDB: store Data URLs directly (no Firebase Storage upload)
  // For Firestore: upload to Storage and store HTTPS URLs
  const resolvedImages = [];
  for (let i = 0; i < images.length; i++) {
    const item = images[i];
    if (useRTDB()) {
      // Keep as-is (should already be a Data URL from the UI)
      resolvedImages.push(item);
    } else {
      if (isDataURL(item)) {
        const url = await uploadMediaDataURL(
          item,
          `users/${userId}/entries/${entryId}/images/${Date.now()}_${i}.bin`
        );
        resolvedImages.push(url);
      } else {
        resolvedImages.push(item);
      }
    }
  }

  const resolvedVideos = [];
  for (let i = 0; i < videos.length; i++) {
    const item = videos[i];
    if (useRTDB()) {
      resolvedVideos.push(item);
    } else {
      if (isDataURL(item)) {
        const url = await uploadMediaDataURL(
          item,
          `users/${userId}/entries/${entryId}/videos/${Date.now()}_${i}.bin`
        );
        resolvedVideos.push(url);
      } else {
        resolvedVideos.push(item);
      }
    }
  }

  const payload = {
    title: title || "Untitled",
    description: description || "",
    date: date || "",
    images: resolvedImages,
    videos: resolvedVideos,
    favorite: !!favorite,
    userId,
    // For RTDB use millis; for Firestore serverTimestamp()
    updatedAt: useRTDB() ? Date.now() : serverTimestamp(),
  };

  if (useRTDB()) {
    const toWrite = { ...payload };
    if (!id) toWrite.createdAt = Date.now();
    await set(dbRef(rtdb, `entries/${userId}/${entryId}`), toWrite);
    // return the saved object
    return { id: entryId, ...toWrite };
  } else {
    const docRef = doc(db, "entries", entryId);
    if (id) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
    }
    const saved = await getDoc(docRef);
    return { id: entryId, ...saved.data() };
  }
}

export async function deleteEntry(entryId, userId) {
  if (!entryId) return;
  if (useRTDB()) {
    await remove(dbRef(rtdb, `entries/${userId}/${entryId}`));
  } else {
    await deleteDoc(doc(db, "entries", entryId));
  }
  // Optional: delete files under users/{userId}/entries/{entryId}.
  // Firebase client SDK doesn't support recursive deletes; consider using Cloud Functions.
}

export async function toggleFavorite(entryId, value, userId) {
  if (!entryId) return;
  if (useRTDB()) {
    await update(dbRef(rtdb, `entries/${userId}/${entryId}`), {
      favorite: !!value,
      updatedAt: Date.now(),
    });
  } else {
    await updateDoc(doc(db, "entries", entryId), {
      favorite: !!value,
      updatedAt: serverTimestamp(),
    });
  }
}
