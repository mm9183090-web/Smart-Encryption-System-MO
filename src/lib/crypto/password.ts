import zxcvbn from "zxcvbn";

export interface PasswordAnalysis {
  score: number; // 0-4
  feedback: {
    warning: string;
    suggestions: string[];
  };
  crackTimesDisplay: {
    onlineNoLimit: string;
    onlineThrottled: string;
    offlineSlowHashing: string;
    offlineFastHashing: string;
  };
  isWeak: boolean;
}

export const analyzePassword = (password: string): PasswordAnalysis => {
  const result = zxcvbn(password);
  
  return {
    score: result.score,
    feedback: {
      warning: result.feedback.warning,
      suggestions: result.feedback.suggestions,
    },
    crackTimesDisplay: {
      onlineNoLimit: result.crack_times_display.online_no_throttling_10_per_second as string,
      onlineThrottled: result.crack_times_display.online_throttling_100_per_hour as string,
      offlineSlowHashing: result.crack_times_display.offline_slow_hashing_1e4_per_second as string,
      offlineFastHashing: result.crack_times_display.offline_fast_hashing_1e10_per_second as string,
    },
    isWeak: result.score < 3
  };
};

export const generateSecurePassword = (length: number = 16) => {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_-+=[]{}|;:,.<>?";
  let retVal = "";
  for (let i = 0, n = charset.length; i < length; ++i) {
    retVal += charset.charAt(Math.floor(Math.random() * n));
  }
  return retVal;
};
