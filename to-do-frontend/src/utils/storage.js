const ACCESS_TOKEN_KEY = "accessToken";

export const setAccessToken = (token) => {
  // Save to localStorage
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  // Also set as cookie for backend
  document.cookie = `token=${token}; path=/; max-age=${24 * 60 * 60}`;
};

export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const removeAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  // Remove cookie
  document.cookie = "token=; path=/; max-age=0";
};
