import { useState, useEffect } from 'react';
import { saveMediaToFirestore, getMediaFromFirestore } from '../firebase';

const DB_NAME = 'twanettes_media_db';
const STORE_NAME = 'media_files';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this environment'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });

  return dbPromise;
}

export async function storeBlobLocalOnly(id: string, blob: Blob): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(blob, id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function storeBlob(id: string, blob: Blob): Promise<void> {
  // Store locally first
  await storeBlobLocalOnly(id, blob);

  // Synchronize to Firestore for multi-user access
  try {
    const base64 = await blobToBase64(blob);
    // Firestore single document limit is 1,048,576 bytes.
    // Base64 encoding has ~33% overhead, and we leave space for other document fields.
    // 1,000,000 bytes base64 limit corresponds to ~750KB raw file size.
    if (base64.length > 1000000) {
      console.warn(`Media ${id} size (${base64.length} bytes base64) exceeds the Firestore 1MB document limit. It will only be stored locally.`);
      const event = new CustomEvent('media-size-warning', {
        detail: {
          id,
          size: blob.size,
          msg: `The file you uploaded is too large (${(blob.size / 1024 / 1024).toFixed(2)}MB). Firestore database items are strictly limited to 1MB. It has been saved on your device, but other visitors won't see it. Please compress/reduce your image or video under 700KB for full visitor sync.`
        }
      });
      window.dispatchEvent(event);
      return;
    }
    await saveMediaToFirestore(id, base64);
  } catch (err) {
    console.error('Failed to sync media blob to Firestore:', err);
  }
}

export async function getBlob(id: string): Promise<Blob | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteBlob(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// In-memory registry mapping "db://key" -> "blob:http...."
export const blobRegistry: Record<string, string> = {};

// Convert base64 data URL to raw Binary Blob
export function base64ToBlob(base64Data: string): Blob {
  const parts = base64Data.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: contentType });
}

// Convert native Blob back to base64 (useful for backup file generation)
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Recursive walker helper to scan active SiteConfig and convert properties
async function walkAndReplace(obj: any, replacer: (val: string) => Promise<string>): Promise<any> {
  if (!obj) return obj;
  if (typeof obj === 'string') {
    return await replacer(obj);
  }
  if (Array.isArray(obj)) {
    const newArr = [];
    for (const item of obj) {
      newArr.push(await walkAndReplace(item, replacer));
    }
    return newArr;
  }
  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key of Object.keys(obj)) {
      newObj[key] = await walkAndReplace(obj[key], replacer);
    }
    return newObj;
  }
  return obj;
}

// Serializes the config by baking database files as raw base64 data URLs in output JSON
export async function serializeConfigForExport(config: any): Promise<any> {
  return await walkAndReplace(config, async (val) => {
    if (val.startsWith('db://')) {
      try {
        const blob = await getBlob(val);
        if (blob) {
          return await blobToBase64(blob);
        }
      } catch (err) {
        console.error('Failed to serialize database asset for backup:', val, err);
      }
    }
    return val;
  });
}

// Deserializes imported backup config by converting any inline base64 files back to IndexedDB Blobs
export async function deserializeConfigOnImport(config: any): Promise<any> {
  return await walkAndReplace(config, async (val) => {
    if (val.startsWith('data:')) {
      try {
        const blob = base64ToBlob(val);
        const fileType = val.split(';base64,')[0].split(':')[1] || '';
        const isVideo = fileType.startsWith('video/');
        const ext = isVideo ? 'mp4' : 'jpg';
        const typeStr = isVideo ? 'video' : 'image';
        
        const id = `db://media-${Date.now()}-${Math.random().toString(36).substring(2, 11)}-${typeStr}.${ext}`;
        await storeBlob(id, blob);
        
        // Populate registry in-memory so it works instantly without a reload
        const blobUrl = URL.createObjectURL(blob);
        blobRegistry[id] = blobUrl;
        
        return id;
      } catch (err) {
        console.error('Failed to save imported asset into IndexedDB database:', err);
        return val;
      }
    }
    return val;
  });
}

// React Hook to dynamically and asynchronously resolve standard string URLs and "db://" references
export function useMediaUrl(url: string | undefined): string {
  const [resolvedUrl, setResolvedUrl] = useState<string>('');

  useEffect(() => {
    if (!url) {
      setResolvedUrl('');
      return;
    }

    if (!url.startsWith('db://')) {
      setResolvedUrl(url);
      return;
    }

    // Check if we already have a generated Blob URL in memory
    if (blobRegistry[url]) {
      setResolvedUrl(blobRegistry[url]);
      return;
    }

    let active = true;
    getBlob(url)
      .then((blob) => {
        if (!active) return;
        if (blob) {
          const blobUrl = URL.createObjectURL(blob);
          blobRegistry[url] = blobUrl;
          setResolvedUrl(blobUrl);
        } else {
          // If not found in IndexedDB, fetch from Firestore!
          getMediaFromFirestore(url)
            .then(async (base64) => {
              if (!active) return;
              if (base64) {
                try {
                  const remoteBlob = base64ToBlob(base64);
                  // Cache it locally so subsequent loads are offline and instant!
                  await storeBlobLocalOnly(url, remoteBlob);
                  const blobUrl = URL.createObjectURL(remoteBlob);
                  blobRegistry[url] = blobUrl;
                  setResolvedUrl(blobUrl);
                } catch (e) {
                  console.error('Failed to parse and store remote media:', e);
                  setResolvedUrl('');
                }
              } else {
                setResolvedUrl('');
              }
            })
            .catch((err) => {
              console.error('Failed to fetch media from Firestore:', err);
              if (active) setResolvedUrl('');
            });
        }
      })
      .catch((err) => {
        console.error('Failed to retrieve media from IndexedDB:', err);
        if (active) setResolvedUrl('');
      });

    return () => {
      active = false;
    };
  }, [url]);

  return resolvedUrl;
}
