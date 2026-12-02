import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Ways to put the keyboard away, for any scroll view that holds a text field: dragging
 * the content pulls the keyboard down (interactively on iOS, as in Messages), and a tap
 * on empty space dismisses it while taps on buttons and pills still land.
 */
export const KEYBOARD_DISMISS_SCROLL_PROPS = {
  keyboardDismissMode: Platform.OS === 'ios' ? ('interactive' as const) : ('on-drag' as const),
  keyboardShouldPersistTaps: 'handled' as const,
};

/** Whether the software keyboard is showing (from the moment it starts to slide on iOS). */
export const useKeyboardUp = (): boolean => {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () =>
      setUp(true),
    );
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () =>
      setUp(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return up;
};

/**
 * Room for the keyboard under a sheet's text field. iOS modals don't resize for the
 * keyboard, so the sheet would sit behind it; Android's modal window resizes itself.
 */
export const useKeyboardSpacer = (): number => {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const show = Keyboard.addListener('keyboardWillShow', e =>
      setHeight(Math.max(0, e.endCoordinates.height - insets.bottom)),
    );
    const hide = Keyboard.addListener('keyboardWillHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, [insets.bottom]);
  return height;
};
