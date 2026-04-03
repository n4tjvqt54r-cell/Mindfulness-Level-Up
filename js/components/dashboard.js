import { store } from '../store.js';
import { getAreaLevel, getProgress, getOverallLevel, getOverallXP, getOverallProgress, getTier, AREA_INFO } from '../xp.js';

export function render(container) {
  const today = store.today();
  const checkin = store.get(`checkins.${today}`);
  const habits = store.get('habits') || [];
  const todayHabits = habits.filter(h => h.completions && h.completions[today]);
  const overallLevel = getOverallLevel();
  const overallProgress = getOverallProgress();
  const totalXP = getOverallXP();

  // Get streaks
  const maxStreak = Math.max(0, ...habits.map(h => getStreak(h)));

  container.innerHTML = `
    <div class="overall-level">
      <div class="level-ring" style="--progress: ${overallProgress}">
        <div class="level-ring-bg"></div>
        <div class="level-number">${overallLevel}</div>
      </div>
      <div class="level-label">Overall Level</div>
      <div class="total-xp">${totalXP.toLocaleString()} Total XP</div>
    </div>

    <div class="area-cards">
      ${renderAreaCards()}
    </div>

    <div class="quick-actions">
      <a href="#/checkin" class="btn ${checkin ? 'btn-secondary' : 'btn-primary'} btn-lg">
        ${checkin ? '✅ Check-in Done' : '✅ Daily Check-in'}
      </a>
      <a href="#/journal" class="btn btn-secondary btn-lg">📝 Journal</a>
      <a href="#/habits" class="btn btn-secondary btn-lg">🔄 Habits</a>
    </div>

    <div class="today-stats">
      <div class="today-stat card">
        <div class="stat-value">${todayHabits.length}/${habits.length}</div>
        <div class="stat-label">Habits Today</div>
      </div>
      <div class="today-stat card">
        <div class="stat-value">${checkin ? '✅' : '—'}</div>
        <div class="stat-label">Check-in</div>
      </div>
      <div class="today-stat card">
        <div class="stat-value">${maxStreak}</div>
        <div class="stat-label">Best Streak</div>
      </div>
      <div class="today-stat card">
        <div class="stat-value">${getDaysActive()}</div>
        <div class="stat-label">Days Active</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent Activity</h3>
      </div>
      ${renderRecentActivity()}
    </div>
  `;

  // Area card clicks
  container.querySelectorAll('.area-card').forEach(card => {
    card.addEventListener('click', () => {
      window.location.hash = `/area/${card.dataset.area}`;
    });
  });
}

function renderAreaCards() {
  return Object.entries(AREA_INFO).map(([key, info]) => {
    const { level } = getAreaLevel(key);
    const progress = getProgress(key);
    const xp = store.get(`areas.${key}.xp`) || 0;
    const tier = getTier(level);
    return `
      <div class="area-card" data-area="${key}" data-tier="${tier}">
        <div class="area-card-icon">${info.icon}</div>
        <div class="area-card-name">${info.name}</div>
        <div class="area-card-level">Level ${level} · ${tier.charAt(0).toUpperCase() + tier.slice(1)}</div>
        <div class="progress-bar ${key}">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="area-card-xp">${xp} XP · ${progress}% to next</div>
      </div>
    `;
  }).join('');
}

function renderRecentActivity() {
  const allLogs = [];
  for (const area of ['wife', 'health', 'confidence', 'work']) {
    const log = store.get(`areas.${area}.log`) || [];
    log.forEach(entry => allLogs.push({ ...entry, area }));
  }

  allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const recent = allLogs.slice(0, 10);

  if (recent.length === 0) {
    return '<div class="empty-state"><div class="empty-state-text">No activity yet. Start your check-in!</div></div>';
  }

  return recent.map(entry => {
    const info = AREA_INFO[entry.area];
    const time = new Date(entry.timestamp).toLocaleDateString();
    return `
      <div class="activity-item">
        <div class="activity-icon" style="background: var(--color-${entry.area}-bg)">${info.icon}</div>
        <div class="activity-text">${entry.activity}</div>
        <div class="activity-xp">+${entry.xp} XP</div>
        <div class="activity-time">${time}</div>
      </div>
    `;
  }).join('');
}

function getStreak(habit) {
  let streak = 0;
  const date = new Date();
  while (true) {
    const key = date.toLocaleDateString('en-CA');
    if (habit.completions && habit.completions[key]) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function getDaysActive() {
  const checkins = store.get('checkins') || {};
  return Object.keys(checkins).length;
}
