export const TRANSITIONS = {
  default: { duration: 0.3, ease: 'easeOut' as const },
  fast: { duration: 0.15, ease: 'easeOut' as const },
  modal: { duration: 0.25, ease: [0.4, 0, 0.2, 1] as const },
  page: { duration: 0.35, ease: 'easeInOut' as const },
} as const;

export const ANIMATION = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: TRANSITIONS.default,
  },
  fadeUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: TRANSITIONS.default,
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: TRANSITIONS.modal,
  },
} as const;
