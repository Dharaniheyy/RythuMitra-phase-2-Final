export const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 36,
  mass: 0.75,
};

export const SPRING_DRAWER = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 34,
  mass: 0.9,
};

export const PAGE_TRANSITION = {
  duration: 0.26,
  ease: EASE_SMOOTH,
};

export const CARD_TRANSITION = {
  duration: 0.24,
  ease: EASE_SMOOTH,
};
