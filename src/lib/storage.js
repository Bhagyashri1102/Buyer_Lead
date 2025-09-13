import { v4 as uuidv4 } from "uuid";

const LS_KEYS = {
  BUYERS: "buyers_v1",
  HISTORY: "buyer_history_v1",
  USERS: "users_v1",
  CURRENT_USER: "current_user_v1",
};

export function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}
export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getCurrentUser() {
  return JSON.parse(localStorage.getItem(LS_KEYS.CURRENT_USER) || "null");
}
export function setCurrentUser(user) {
  localStorage.setItem(LS_KEYS.CURRENT_USER, JSON.stringify(user));
}
export function logout() {
  localStorage.removeItem(LS_KEYS.CURRENT_USER);
}

export function initStores() {
  if (!localStorage.getItem(LS_KEYS.BUYERS)) writeJSON(LS_KEYS.BUYERS, []);
  if (!localStorage.getItem(LS_KEYS.HISTORY)) writeJSON(LS_KEYS.HISTORY, []);
  if (!localStorage.getItem(LS_KEYS.USERS)) writeJSON(LS_KEYS.USERS, []);
}

export function newId() {
  return uuidv4();
}

export { LS_KEYS };
