import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'sabilearn_has_onboarded';
const REMINDER_KEY = 'sabilearn_reminder_choice';

/** Hour is 0 to 23. */
export interface ReminderChoice {
  on: boolean;
  hour: number;
  minute: number;
}

interface OnboardingState {
  hasOnboarded: boolean;
  isInitialized: boolean;
  /** What the student picked on this phone, until an account has taken it over. */
  reminderChoice: ReminderChoice | null;
  initialize: () => Promise<void>;
  completeOnboarding: (choice?: ReminderChoice) => Promise<void>;
  clearReminderChoice: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  hasOnboarded: false,
  isInitialized: false,
  reminderChoice: null,

  initialize: async () => {
    try {
      const [onboarded, choice] = await Promise.all([AsyncStorage.getItem(STORAGE_KEY), AsyncStorage.getItem(REMINDER_KEY)]);
      set({ hasOnboarded: onboarded === 'true', reminderChoice: choice ? (JSON.parse(choice) as ReminderChoice) : null });
    } catch {
      // Not readable: the student sees onboarding again, nothing worse.
    } finally {
      set({ isInitialized: true });
    }
  },

  completeOnboarding: async (choice) => {
    set({ hasOnboarded: true, reminderChoice: choice ?? null });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, 'true');
      if (choice) await AsyncStorage.setItem(REMINDER_KEY, JSON.stringify(choice));
      else await AsyncStorage.removeItem(REMINDER_KEY);
    } catch {
      // Kept in memory for this session.
    }
  },

  clearReminderChoice: async () => {
    set({ reminderChoice: null });
    await AsyncStorage.removeItem(REMINDER_KEY).catch(() => {});
  },
}));
