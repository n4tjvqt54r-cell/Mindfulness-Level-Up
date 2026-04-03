import { store } from './store.js';

const BASE_XP = 100;
const GROWTH = 1.5;

export const XP_REWARDS = {
  checkin_complete: 20,
  checkin_area: 5,
  habit_complete: 10,
  journal_entry: 15,
  routine_complete: 15,
  // Wife
  quality_time: 15,
  date_night: 25,
  act_of_service: 15,
  deep_conversation: 20,
  surprise_gift: 20,
  // Health
  exercise: 15,
  water_goal: 10,
  sleep_logged: 5,
  meal_logged: 5,
  // Confidence
  affirmation: 5,
  win_logged: 15,
  challenge_attempted: 20,
  challenge_completed: 30,
  // Work
  focus_session: 15,
  goal_progress: 10,
  skill_learned: 20
};

export function xpForLevel(level) {
  return Math.floor(BASE_XP * Math.pow(GROWTH, level - 1));
}

export function getLevelFromXP(totalXP) {
  let level = 1;
  let remaining = totalXP;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }
  return { level, currentXP: remaining, nextLevelXP: xpForLevel(level) };
}

export function getAreaLevel(area) {
  const xp = store.get(`areas.${area}.xp`) || 0;
  return getLevelFromXP(xp);
}

export function getProgress(area) {
  const { currentXP, nextLevelXP } = getAreaLevel(area);
  return Math.floor((currentXP / nextLevelXP) * 100);
}

export function getOverallLevel() {
  const areas = ['wife', 'health', 'confidence', 'work'];
  const total = areas.reduce((sum, a) => sum + getAreaLevel(a).level, 0);
  return Math.floor(total / areas.length);
}

export function getOverallXP() {
  const areas = ['wife', 'health', 'confidence', 'work'];
  return areas.reduce((sum, a) => sum + (store.get(`areas.${a}.xp`) || 0), 0);
}

export function getOverallProgress() {
  const areas = ['wife', 'health', 'confidence', 'work'];
  const progresses = areas.map(a => getProgress(a));
  return Math.floor(progresses.reduce((s, p) => s + p, 0) / areas.length);
}

export function addXP(area, amount, activity) {
  const current = store.get(`areas.${area}.xp`) || 0;
  const oldLevel = getLevelFromXP(current).level;
  store.set(`areas.${area}.xp`, current + amount);
  const newLevel = getLevelFromXP(current + amount).level;

  // Log activity
  store.push(`areas.${area}.log`, {
    activity,
    xp: amount,
    date: store.today(),
    timestamp: new Date().toISOString()
  });

  return { leveledUp: newLevel > oldLevel, oldLevel, newLevel, xpGained: amount };
}

export function getTier(level) {
  if (level >= 16) return 'diamond';
  if (level >= 11) return 'gold';
  if (level >= 6) return 'silver';
  return 'bronze';
}

export const AREA_INFO = {
  wife: { name: 'Relationship', icon: '💕', color: 'wife' },
  health: { name: 'Health', icon: '💪', color: 'health' },
  confidence: { name: 'Confidence', icon: '🔥', color: 'confidence' },
  work: { name: 'Work', icon: '🎯', color: 'work' }
};
