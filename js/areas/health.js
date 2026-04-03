import { store } from '../store.js';
import { addXP, getAreaLevel, getProgress, getTier, XP_REWARDS, AREA_INFO } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';

export function render(container) {
  const { level, currentXP, nextLevelXP } = getAreaLevel('health');
  const progress = getProgress('health');
  const tier = getTier(level);
  const today = store.today();
  const log = store.get('areas.health.log') || [];
  const todayLogs = log.filter(l => l.date === today);

  // Water tracking from today's logs
  const waterCount = todayLogs.filter(l => l.activity.includes('Water')).length;

  container.innerHTML = `
    <div class="page-header">
      <h1>💪 Health</h1>
      <p>Invest in your body and mind</p>
    </div>

    <div class="card" style="margin-bottom: 24px; text-align: center">
      <div style="font-size: 48px; margin-bottom: 8px">💪</div>
      <div style="font-size: 24px; font-weight: 700">Level ${level}</div>
      <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 12px">${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier</div>
      <div class="progress-bar health" style="max-width: 300px; margin: 0 auto 8px">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
      <div style="font-size: 12px; color: var(--color-text-muted)">${currentXP} / ${nextLevelXP} XP to next level</div>
    </div>

    <div class="grid grid-2" style="margin-bottom: 24px">
      <!-- Exercise -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">🏋️ Log Exercise</h3>
        <div class="form-group">
          <label class="form-label">Type</label>
          <select class="select" id="exercise-type">
            <option value="Run">🏃 Run</option>
            <option value="Gym">🏋️ Gym / Weights</option>
            <option value="Walk">🚶 Walk</option>
            <option value="Yoga">🧘 Yoga</option>
            <option value="Sports">⚽ Sports</option>
            <option value="Other">💪 Other</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Duration (minutes)</label>
          <input class="input" id="exercise-duration" type="number" min="5" max="300" value="30">
        </div>
        <button class="btn btn-success btn-block" id="log-exercise-btn">Log Exercise (+${XP_REWARDS.exercise} XP)</button>
      </div>

      <!-- Water -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">💧 Water Intake</h3>
        <div style="text-align: center; margin-bottom: 16px">
          <div style="font-size: 48px; font-weight: 700; color: var(--color-work)">${waterCount}</div>
          <div style="font-size: 13px; color: var(--color-text-muted)">glasses today</div>
          <div class="progress-bar work" style="margin-top: 8px">
            <div class="progress-fill" style="width: ${Math.min(100, (waterCount / 8) * 100)}%"></div>
          </div>
          <div style="font-size: 11px; color: var(--color-text-muted); margin-top: 4px">${waterCount}/8 goal</div>
        </div>
        <button class="btn btn-primary btn-block" id="add-water-btn">+ Add Glass (+${XP_REWARDS.water_goal} XP)</button>
      </div>
    </div>

    <div class="grid grid-2" style="margin-bottom: 24px">
      <!-- Sleep -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">😴 Log Sleep</h3>
        <div class="form-group">
          <label class="form-label">Hours slept</label>
          <input class="input" id="sleep-hours" type="number" min="1" max="14" step="0.5" value="7">
        </div>
        <button class="btn btn-success btn-block" id="log-sleep-btn">Log Sleep (+${XP_REWARDS.sleep_logged} XP)</button>
      </div>

      <!-- Meals -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">🥗 Log Meal</h3>
        <div class="form-group">
          <label class="form-label">Meal</label>
          <select class="select" id="meal-type">
            <option value="Breakfast">🌅 Breakfast</option>
            <option value="Lunch">☀️ Lunch</option>
            <option value="Dinner">🌙 Dinner</option>
            <option value="Snack">🍎 Snack</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">What did you eat?</label>
          <input class="input" id="meal-desc" placeholder="e.g., Grilled chicken salad">
        </div>
        <button class="btn btn-success btn-block" id="log-meal-btn">Log Meal (+${XP_REWARDS.meal_logged} XP)</button>
      </div>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom: 16px">Recent Activity</h3>
      ${log.length === 0 ? '<div class="empty-state"><div class="empty-state-text">No health activities logged yet</div></div>'
        : renderLog(log)}
    </div>
  `;

  // Exercise
  container.querySelector('#log-exercise-btn').addEventListener('click', () => {
    const type = container.querySelector('#exercise-type').value;
    const duration = container.querySelector('#exercise-duration').value;
    const result = addXP('health', XP_REWARDS.exercise, `${type} - ${duration} min`);
    showToast(`+${XP_REWARDS.exercise} XP for exercise!`, 'success');
    if (result.leveledUp) showLevelUpToast('Health', result.newLevel);
    render(container);
  });

  // Water
  container.querySelector('#add-water-btn').addEventListener('click', () => {
    const result = addXP('health', XP_REWARDS.water_goal, 'Water glass');
    showToast(`+${XP_REWARDS.water_goal} XP! Stay hydrated!`, 'success');
    if (result.leveledUp) showLevelUpToast('Health', result.newLevel);
    render(container);
  });

  // Sleep
  container.querySelector('#log-sleep-btn').addEventListener('click', () => {
    const hours = container.querySelector('#sleep-hours').value;
    const result = addXP('health', XP_REWARDS.sleep_logged, `Slept ${hours} hours`);
    showToast(`+${XP_REWARDS.sleep_logged} XP! Rest is important!`, 'success');
    if (result.leveledUp) showLevelUpToast('Health', result.newLevel);
    render(container);
  });

  // Meals
  container.querySelector('#log-meal-btn').addEventListener('click', () => {
    const type = container.querySelector('#meal-type').value;
    const desc = container.querySelector('#meal-desc').value.trim();
    const label = desc ? `${type}: ${desc}` : type;
    const result = addXP('health', XP_REWARDS.meal_logged, label);
    showToast(`+${XP_REWARDS.meal_logged} XP!`, 'success');
    if (result.leveledUp) showLevelUpToast('Health', result.newLevel);
    render(container);
  });
}

function renderLog(log) {
  return [...log].reverse().slice(0, 15).map(entry => `
    <div class="activity-item">
      <div class="activity-text">${entry.activity}</div>
      <div class="activity-xp">+${entry.xp} XP</div>
      <div class="activity-time">${entry.date}</div>
    </div>
  `).join('');
}
