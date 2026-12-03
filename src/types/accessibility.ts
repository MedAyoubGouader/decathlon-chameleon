export interface AccessibilityState {
  zenMode: boolean; // Anti-cognitive overload mode (3 essential blocks only)
  dyslexiaFont: boolean; // Atkinson Hyperlegible + extra spacing
  largeText: boolean; // 118% root scale
  highContrast: boolean; // WCAG AAA strict black/white/cobalt
  reducedMotion: boolean; // Disable transitions/animations
  audioPlaying: boolean; // Web Speech API narrative reader
}

export const DEFAULT_A11Y_STATE: AccessibilityState = {
  zenMode: false,
  dyslexiaFont: false,
  largeText: false,
  highContrast: false,
  reducedMotion: false,
  audioPlaying: false,
};
