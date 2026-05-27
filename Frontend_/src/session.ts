const TOKEN_KEY = "authToken";
const USER_ID_KEY = "userId";
const ADMIN_KEY = "isAdmin";

export const storeSession = (userId: number, isAdmin: boolean, token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_ID_KEY, userId.toString());
  localStorage.setItem(ADMIN_KEY, isAdmin ? "true" : "false");
};

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(ADMIN_KEY);
};

export const isAuthenticated = () => getAuthToken() !== null;

export const isAdminUser = () => localStorage.getItem(ADMIN_KEY) === "true";

export const getCurrentUserId = () => {
  const rawUserId = localStorage.getItem(USER_ID_KEY);

  if (rawUserId === null) {
    return null;
  }

  const userId = Number(rawUserId);
  return Number.isFinite(userId) ? userId : null;
};
