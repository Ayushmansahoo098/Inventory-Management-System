const TOKEN_KEY = 'ims_token';
const USER_KEY = 'ims_user';

const hasWindow = () => typeof window !== 'undefined';

const getStorage = (rememberMe = false) => {
  if (!hasWindow()) return null;
  return rememberMe ? window.localStorage : window.sessionStorage;
};

export const saveAuth = ({ token, user }, rememberMe = false) => {
  if (!hasWindow()) return;
  clearAuth();
  const storage = getStorage(rememberMe);
  storage?.setItem(TOKEN_KEY, token);
  storage?.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuth = () => {
  if (!hasWindow()) return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
};

export const getStoredToken = () => {
  if (!hasWindow()) return '';
  return window.localStorage.getItem(TOKEN_KEY) || window.sessionStorage.getItem(TOKEN_KEY) || '';
};

export const getStoredUser = () => {
  if (!hasWindow()) return null;
  const raw = window.localStorage.getItem(USER_KEY) || window.sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const updateStoredUser = (user) => {
  if (!hasWindow()) return;
  const currentToken = getStoredToken();
  if (!currentToken) return;
  const inLocal = window.localStorage.getItem(TOKEN_KEY) === currentToken;
  const storage = inLocal ? window.localStorage : window.sessionStorage;
  storage.setItem(USER_KEY, JSON.stringify(user));
};

