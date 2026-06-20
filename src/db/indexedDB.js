// src/db/indexedDB.js
// Native IndexedDB wrapper for the To Do clone.
// No external libraries, no localStorage — everything that is user data
// (users, tasks, lists, groups) lives in IndexedDB.

const DB_NAME = "msTodoCloneDB";
const DB_VERSION = 1;

export const STORES = {
  USERS: "users",
  TASKS: "tasks",
  TASK_LISTS: "taskLists",
  TASK_GROUPS: "taskGroups",
};

let dbPromise = null;

/** Opens (and lazily creates) the database. Cached so we only open once. */
export function openDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORES.USERS)) {
        const users = db.createObjectStore(STORES.USERS, {
          keyPath: "id",
          autoIncrement: true,
        });
        users.createIndex("by_email", "email", { unique: true });
      }

      if (!db.objectStoreNames.contains(STORES.TASKS)) {
        const tasks = db.createObjectStore(STORES.TASKS, {
          keyPath: "id",
          autoIncrement: true,
        });
        tasks.createIndex("by_userId", "userId", { unique: false });
        tasks.createIndex("by_listId", "listId", { unique: false });
        tasks.createIndex("by_userId_listId", ["userId", "listId"], {
          unique: false,
        });
      }

      if (!db.objectStoreNames.contains(STORES.TASK_LISTS)) {
        const lists = db.createObjectStore(STORES.TASK_LISTS, {
          keyPath: "id",
          autoIncrement: true,
        });
        lists.createIndex("by_userId", "userId", { unique: false });
        lists.createIndex("by_groupId", "groupId", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.TASK_GROUPS)) {
        const groups = db.createObjectStore(STORES.TASK_GROUPS, {
          keyPath: "id",
          autoIncrement: true,
        });
        groups.createIndex("by_userId", "userId", { unique: false });
      }
    };

    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });

  return dbPromise;
}

function tx(storeName, mode = "readonly") {
  return openDB().then((db) => db.transaction(storeName, mode).objectStore(storeName));
}

/* ---------- Generic helpers ---------- */

export async function addItem(storeName, data) {
  const store = await tx(storeName, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.add(data);
    request.onsuccess = () => resolve({ ...data, id: request.result });
    request.onerror = () => reject(request.error);
  });
}

export async function putItem(storeName, data) {
  const store = await tx(storeName, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.put(data);
    request.onsuccess = () => resolve(data);
    request.onerror = () => reject(request.error);
  });
}

export async function getItem(storeName, id) {
  const store = await tx(storeName);
  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllItems(storeName) {
  const store = await tx(storeName);
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function getByIndex(storeName, indexName, value) {
  const store = await tx(storeName);
  return new Promise((resolve, reject) => {
    const index = store.index(indexName);
    const request = index.getAll(value);
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function getOneByIndex(storeName, indexName, value) {
  const results = await getByIndex(storeName, indexName, value);
  return results[0] || null;
}

export async function deleteItem(storeName, id) {
  const store = await tx(storeName, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

/* ---------- Domain-specific helpers ---------- */

const DEFAULT_SYSTEM_LISTS = [
  { name: "My Day", icon: "sun", type: "system", key: "myDay" },
  { name: "Important", icon: "star", type: "system", key: "important" },
  { name: "Planned", icon: "calendar", type: "system", key: "planned" },
  { name: "Assigned to me", icon: "user", type: "system", key: "assigned" },
  { name: "Tasks", icon: "home", type: "system", key: "tasks" },
];

const DEFAULT_CUSTOM_LISTS = [
  { name: "Daily", icon: "list", type: "custom" },
  { name: "Personal", icon: "list", type: "custom" },
  { name: "Work", icon: "list", type: "custom" },
];

/** Creates a new user record. Throws if the email is already registered. */
export async function createUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await getOneByIndex(STORES.USERS, "by_email", normalizedEmail);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }
  const user = await addItem(STORES.USERS, {
    name,
    email: normalizedEmail,
    password, // demo-only: plaintext is fine for a local IndexedDB clone, never do this in production
    createdAt: new Date().toISOString(),
  });

  await seedDefaultListsForUser(user.id);
  return user;
}

export async function findUserByEmail(email) {
  return getOneByIndex(STORES.USERS, "by_email", email.trim().toLowerCase());
}

export async function getUserById(id) {
  return getItem(STORES.USERS, id);
}

/** Seeds the default system + custom lists the very first time a user signs up. */
export async function seedDefaultListsForUser(userId) {
  const seeded = [];
  for (const list of [...DEFAULT_SYSTEM_LISTS, ...DEFAULT_CUSTOM_LISTS]) {
    const created = await addItem(STORES.TASK_LISTS, {
      ...list,
      userId,
      groupId: null,
      createdAt: new Date().toISOString(),
    });
    seeded.push(created);
  }
  return seeded;
}

export async function getListsForUser(userId) {
  return getByIndex(STORES.TASK_LISTS, "by_userId", userId);
}

export async function getGroupsForUser(userId) {
  return getByIndex(STORES.TASK_GROUPS, "by_userId", userId);
}

export async function getTasksForUser(userId) {
  return getByIndex(STORES.TASKS, "by_userId", userId);
}
