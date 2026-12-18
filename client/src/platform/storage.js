import { Preferences } from '@capacitor/preferences';
import { isNativePlatform } from './index';

const TOKEN_KEY = 'sweety_token';

/**
 * Web uses localStorage.
 * Android uses Capacitor Preferences (app-private storage that survives restarts).
 */
export const authStorage = {
  async getToken() {
    if (isNativePlatform()) {
      const { value } = await Preferences.get({ key: TOKEN_KEY });
      return value;
    }
    return localStorage.getItem(TOKEN_KEY);
  },

  async setToken(token) {
    if (isNativePlatform()) {
      await Preferences.set({ key: TOKEN_KEY, value: token });
      return;
    }
    localStorage.setItem(TOKEN_KEY, token);
  },

  async clearToken() {
    if (isNativePlatform()) {
      await Preferences.remove({ key: TOKEN_KEY });
      return;
    }
    localStorage.removeItem(TOKEN_KEY);
  },
};
