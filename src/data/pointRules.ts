/**
 * Central point valuation configuration for all pet care activities & milestones.
 * Scalable for adding new activity types or reward multipliers.
 */
export interface PointRule {
  activityType: string;
  points: number;
  label: string;
  icon: string;
  category: 'daily' | 'care' | 'health' | 'engagement';
  description: string;
}

export const POINT_RULES: Record<string, PointRule> = {
  DAILY_CHECK_IN: {
    activityType: 'DAILY_CHECK_IN',
    points: 15,
    label: 'Daily Check-In',
    icon: '⭐',
    category: 'daily',
    description: 'Awarded once per calendar day for greeting your pet'
  },
  FEEDING: {
    activityType: 'FEEDING',
    points: 20,
    label: 'Nutrition & Feeding',
    icon: '🍖',
    category: 'care',
    description: 'Feeding meals and tracking optimal portions'
  },
  WATER: {
    activityType: 'WATER',
    points: 10,
    label: 'Fresh Hydration',
    icon: '💧',
    category: 'care',
    description: 'Refreshing water bowl and logging hydration'
  },
  HYDRATION: {
    activityType: 'HYDRATION',
    points: 10,
    label: 'Fresh Hydration Fountain',
    icon: '💧',
    category: 'care',
    description: 'Refilling smart water fountain or bowl'
  },
  ROUTINE_TASK: {
    activityType: 'ROUTINE_TASK',
    points: 20,
    label: 'Routine Care Task',
    icon: '📋',
    category: 'care',
    description: 'Completing a routine habit item'
  },
  REMINDER: {
    activityType: 'REMINDER',
    points: 20,
    label: 'Completed Reminder',
    icon: '🔔',
    category: 'care',
    description: 'Fulfilling an active care reminder'
  },
  WALK: {
    activityType: 'WALK',
    points: 30,
    label: 'Outdoor Walk',
    icon: '🦮',
    category: 'care',
    description: 'Brisk walk, park session, or outdoor stroll'
  },
  PLAY: {
    activityType: 'PLAY',
    points: 25,
    label: 'Playtime & Agility',
    icon: '🎾',
    category: 'care',
    description: 'Interactive play, fetch, or mental stimulation'
  },
  EXERCISE: {
    activityType: 'EXERCISE',
    points: 30,
    label: 'Physical Workout',
    icon: '🏃',
    category: 'care',
    description: 'Cardio, running, or agility park loops'
  },
  TRAINING: {
    activityType: 'TRAINING',
    points: 25,
    label: 'Obedience & Training',
    icon: '🎯',
    category: 'care',
    description: 'Clicker training, trick practice, or recall work'
  },
  GROOMING: {
    activityType: 'GROOMING',
    points: 20,
    label: 'Coat & Paw Grooming',
    icon: '✂️',
    category: 'care',
    description: 'Brushing coat, paw check, and deshedding'
  },
  NAIL_CARE: {
    activityType: 'NAIL_CARE',
    points: 25,
    label: 'PAWdiCURE Nail Trim',
    icon: '🐾',
    category: 'care',
    description: 'Nail clipping, paw balm, or filing'
  },
  BATH: {
    activityType: 'BATH',
    points: 35,
    label: 'Warm Bath',
    icon: '🛁',
    category: 'care',
    description: 'Full shampoo, drying, and ear cleaning'
  },
  MEDICATION: {
    activityType: 'MEDICATION',
    points: 25,
    label: 'Medication & Supplement',
    icon: '💊',
    category: 'health',
    description: 'Administering prescribed dose or joint supplements'
  },
  HEALTH_CHECK: {
    activityType: 'HEALTH_CHECK',
    points: 40,
    label: 'Vitals & Biometric Exam',
    icon: '🩺',
    category: 'health',
    description: 'Checking pulse, temperature, gum color, or weight'
  },
  VACCINATION: {
    activityType: 'VACCINATION',
    points: 100,
    label: 'Vaccine Passport Update',
    icon: '💉',
    category: 'health',
    description: 'Administered core or lifestyle vaccine entry'
  },
  VET_VISIT: {
    activityType: 'VET_VISIT',
    points: 75,
    label: 'Veterinary Consultation',
    icon: '🏥',
    category: 'health',
    description: 'Routine wellness exam or hospital checkup'
  },
  COMPLETED_ROUTINE: {
    activityType: 'COMPLETED_ROUTINE',
    points: 20,
    label: 'Routine Schedule Task',
    icon: '✅',
    category: 'care',
    description: 'Completing a scheduled custom care routine task'
  },
  MEMORY: {
    activityType: 'MEMORY',
    points: 30,
    label: 'Bond Memory Milestone',
    icon: '📸',
    category: 'engagement',
    description: 'Capturing a photo milestone or memorable moment'
  },
  DAILY_QUEST: {
    activityType: 'DAILY_QUEST',
    points: 45,
    label: 'Daily Quest Bounty',
    icon: '🏆',
    category: 'engagement',
    description: 'Claiming a daily target mission in the Rewards Hub'
  },
  WELCOME_BONUS: {
    activityType: 'WELCOME_BONUS',
    points: 100,
    label: 'Welcome Onboarding Bonus',
    icon: '🎁',
    category: 'engagement',
    description: 'One-time welcome bonus for registering your account and companion'
  }
};

export function getPointsForActivity(activityType: string): number {
  const norm = (activityType || '').toUpperCase().trim();
  return POINT_RULES[norm]?.points || 15;
}
