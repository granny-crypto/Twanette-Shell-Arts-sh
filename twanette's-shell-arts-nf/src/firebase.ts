import { initializeApp } from 'firebase/app';
import { 
  initializeFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  getDocs,
  getDocFromServer,
  deleteDoc
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { SiteConfig, UserAccount, GlobalOrder } from './types';

// Initialize Firebase with config
const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true
}, firebaseConfig.firestoreDatabaseId);

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Firestore successfully connected.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    } else {
      console.warn("Firestore connectivity warning:", error);
    }
  }
}
testConnection();



function cleanUndefined(obj: any): any {
  if (obj === null || obj === undefined) return null;
  if (Array.isArray(obj)) {
    return obj.map(item => cleanUndefined(item));
  }
  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val !== undefined) {
        newObj[key] = cleanUndefined(val);
      }
    }
    return newObj;
  }
  return obj;
}

/**
 * Saves the global site configuration (colors, layouts, products, essays) to Firestore.
 */
export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  try {
    const configDocRef = doc(db, 'site_config', 'default');
    const cleaned = cleanUndefined(config);
    await setDoc(configDocRef, cleaned);
    console.log('SiteConfig successfully saved to Firestore.');
  } catch (error) {
    console.error('Failed to save SiteConfig to Firestore:', error);
    throw error;
  }
}

/**
 * Loads the global site configuration from Firestore.
 */
export async function loadSiteConfig(): Promise<SiteConfig | null> {
  try {
    const configDocRef = doc(db, 'site_config', 'default');
    const docSnap = await getDoc(configDocRef);
    if (docSnap.exists()) {
      return docSnap.data() as SiteConfig;
    }
  } catch (error) {
    console.error('Failed to load SiteConfig from Firestore:', error);
  }
  return null;
}

/**
 * Listens to real-time changes of the global site configuration in Firestore.
 */
export function subscribeSiteConfig(onUpdate: (config: SiteConfig | null) => void): () => void {
  const configDocRef = doc(db, 'site_config', 'default');
  return onSnapshot(configDocRef, (docSnap) => {
    if (docSnap.exists()) {
      onUpdate(docSnap.data() as SiteConfig);
    } else {
      onUpdate(null);
    }
  }, (error) => {
    console.error('Error listening to SiteConfig changes in Firestore:', error);
  });
}

/**
 * Saves a registered user account to Firestore (wishlist, details, checkout log).
 */
export async function saveUserAccount(user: UserAccount): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', user.email.toLowerCase().trim());
    await setDoc(userDocRef, cleanUndefined(user));
  } catch (error) {
    console.error('Failed to save UserAccount to Firestore:', error);
  }
}

/**
 * Retrieves a registered user account from Firestore.
 */
export async function getUserAccount(email: string): Promise<UserAccount | null> {
  try {
    const userDocRef = doc(db, 'users', email.toLowerCase().trim());
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserAccount;
    }
  } catch (error) {
    console.error('Failed to get UserAccount from Firestore:', error);
  }
  return null;
}

/**
 * Retrieves all registered users from Firestore (used to synchronize local accounts list).
 */
export async function getAllUsers(): Promise<UserAccount[]> {
  try {
    const usersColRef = collection(db, 'users');
    const querySnap = await getDocs(usersColRef);
    const users: UserAccount[] = [];
    querySnap.forEach((docSnap) => {
      users.push(docSnap.data() as UserAccount);
    });
    return users;
  } catch (error) {
    console.error('Failed to get all users from Firestore:', error);
    return [];
  }
}

function getSafeFirestoreId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_.-]/g, '_');
}

/**
 * Saves a base64 media asset (image/video/gif) to Firestore 'media' collection.
 */
export async function saveMediaToFirestore(id: string, base64Data: string): Promise<void> {
  try {
    const safeId = getSafeFirestoreId(id);
    const mediaDocRef = doc(db, 'media', safeId);
    await setDoc(mediaDocRef, {
      base64: base64Data,
      createdAt: Date.now()
    });
    console.log(`Media ${id} successfully synchronized to Firestore.`);
  } catch (error) {
    console.error('Failed to sync media to Firestore:', error);
  }
}

/**
 * Retrieves a base64 media asset from Firestore 'media' collection.
 */
export async function getMediaFromFirestore(id: string): Promise<string | null> {
  try {
    const safeId = getSafeFirestoreId(id);
    const mediaDocRef = doc(db, 'media', safeId);
    const docSnap = await getDoc(mediaDocRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return data.base64 || null;
    }
  } catch (error) {
    console.error('Failed to retrieve media from Firestore:', error);
  }
  return null;
}

/**
 * Saves an order to the global 'orders' collection in Firestore.
 */
export async function saveGlobalOrder(order: GlobalOrder): Promise<void> {
  try {
    const orderDocRef = doc(db, 'orders', order.id);
    await setDoc(orderDocRef, cleanUndefined(order));
    console.log(`Global order ${order.id} successfully saved to Firestore.`);
  } catch (error) {
    console.error('Failed to save global order to Firestore:', error);
  }
}

/**
 * Retrieves all orders from the global 'orders' collection in Firestore.
 */
export async function getAllGlobalOrders(): Promise<GlobalOrder[]> {
  try {
    const ordersColRef = collection(db, 'orders');
    const querySnap = await getDocs(ordersColRef);
    const orders: GlobalOrder[] = [];
    querySnap.forEach((docSnap) => {
      orders.push(docSnap.data() as GlobalOrder);
    });
    // Sort by createdAt descending
    return orders.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Failed to get all global orders from Firestore:', error);
    return [];
  }
}

/**
 * Deletes a global order record from Firestore.
 */
export async function deleteGlobalOrder(id: string): Promise<void> {
  try {
    const orderDocRef = doc(db, 'orders', id);
    await deleteDoc(orderDocRef);
    console.log(`Global order ${id} deleted from Firestore.`);
  } catch (error) {
    console.error('Failed to delete global order from Firestore:', error);
    throw error;
  }
}

