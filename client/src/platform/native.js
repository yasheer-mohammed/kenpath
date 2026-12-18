import { App } from '@capacitor/app';
import { Keyboard } from '@capacitor/keyboard';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { isNativePlatform } from './index';

/**
 * Wire Android-specific behaviour: back button, keyboard, status bar, splash.
 */
export async function initNativeApp({ onBackButton } = {}) {
  if (!isNativePlatform()) {
    return () => {};
  }

  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0f766e' });
  } catch {
    // Status bar plugin may be unavailable in some emulators.
  }

  try {
    await SplashScreen.hide();
  } catch {
    // Splash screen optional during web preview.
  }

  const backListener = await App.addListener('backButton', ({ canGoBack }) => {
    if (typeof onBackButton === 'function') {
      onBackButton({ canGoBack });
      return;
    }
    if (canGoBack) {
      window.history.back();
    } else {
      App.exitApp();
    }
  });

  let showSub;
  let hideSub;
  try {
    showSub = await Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open');
    });
    hideSub = await Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open');
    });
  } catch {
    // Keyboard plugin may be unavailable on web.
  }

  return () => {
    backListener.remove();
    showSub?.remove();
    hideSub?.remove();
  };
}
