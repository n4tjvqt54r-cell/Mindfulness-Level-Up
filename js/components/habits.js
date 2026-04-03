import { store } from '../store.js';
import { addXP, XP_REWARDS, AREA_INFO } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';

export function render(container) {
  const habits = store.get('habits') || [];
  const today = store.today();

  container.innerHTML = `
    <div class="page-header">
      <h1>🔄 Habit Tracker</h1>
      <p>Build consistency, earn XP, watch your streaks grow</p>
    </div>

    <div style="margin-bottom: 24px">
      <button class="btn btn-primary" id="add-habit-btn">+ New Habit</button>
    </div>

    <div id="add-habit-form" style="display: none; margin-bottom: 24px">
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">Create New Habit</h3>
        <div class="form-group">
          <label class="form-label">Habit Name</label>
          <input class="input" id="habit-name" placeholder="e.g., Meditate 10 minutes">
        </div>
        <div class="form-group">
          <label class="form-label">Life Area</label>
          <select class="select" id="habit-area">
            ${Object.entries(AREA_INFO).map(([key, info]) =>
              `<option value="${key}">${info.icon} ${info.name}</option>`
            ).join('')}
          </select>
        </div>
        <div style="display: flex; gap: 12px">
          <button class="btn btn-success" id="save-habit-btn">Save Habit</button>
          <button class="btn btn-secondary" id="cancel-habit-btn">Cancel</button>
        </div>
      </div>
    </div>

    <div id="habits-list">
      ${habits.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">🔄</div>
          <div class="empty-state-text">No habits yet. Create your first habit to start building streaks!</div>
        </div>
      ` : habits.map((habit, i) => renderHabit(habit, i, today)).join('')}
    </div>
  `;

  // Add habit toggle
  container.querySelector('#add-habit-btn').addEventListener('click', () => {
    container.querySelector('#add-habit-form').style.display = 'block';
    container.querySelector('#add-habit-btn').style.display = 'none';
  });

  container.querySelector('#cancel-habit-btn')?.addEventListener('click', () => {
    container.querySelector('#add-habit-form').style.display = 'none';
    container.querySelector('#add-habit-btn').style.display = 'inline-flex';
  });

  // Save habit
  container.querySelector('#save-habit-btn')?.addEventListener('click', () => {
    const name = container.querySelector('#habit-name').value.trim();
    const area = container.querySelector('#habit-area').value;
    if (!name) { showToast('Please enter a habit name', 'warning'); return; }

    const habits = store.get('habits') || [];
    habits.push({
      id: Date.now().toString(),
      name,
      area,
      completions: {},
      createdAt: new Date().toISOString()
    });
    store.set('habits', habits);
    showToast('Habit created!', 'success');
    render(container);
  });

  // Toggle habit completion
  container.querySelectorAll('.habit-checkbox').forEach(cb => {
    cb.addEventListener('click', () => {
      const idx = parseInt(cb.dataset.index);
      const habits = store.get('habits');
      const habit = habits[idx];
      if (!habit.completions) habit.completions = {};

      if (habit.completions[today]) {
        delete habit.completions[today];
        store.set('habits', habits);
      } else {
        habit.completions[today] = true;
        store.set('habits', habits);
        const result = addXP(habit.area, XP_REWARDS.habit_complete, `Completed: ${habit.name}`);
        showToast(`+${XP_REWARDS.habit_complete} XP!`, 'success');
        if (result.leveledUp) showLevelUpToast(AREA_INFO[habit.area].name, result.newLevel);
      }
      render(container);
    });
  });

  // Delete habit
  container.querySelectorAll('.delete-habit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index);
      const habits = store.get('habits');
      habits.splice(idx, 1);
      store.set('habits', habits);
      showToast('Habit removed', 'info');
      render(container);
    });
  });
}

function renderHabit(habit, index, today) {
  const done = habit.completions && habit.completions[today];
  const streak = getStreak(habit);
  const info = AREA_INFO[habit.area];
  const last30 = getLast30Days(habit);

  return `
    <div class="card" style="margin-bottom: 12px">
      <div style="display: flex; align-items: center; gap: 16px">
        <div class="checkbox habit-checkbox ${done ? 'checked' : ''}" data-index="${index}">
          ${done ? '✓' : ''}
        </div>
        <div style="flex: 1">
          <div style="font-weight: 600; font-size: 15px; ${done ? 'text-decoration: line-through; opacity: 0.6' : ''}">${habit.name}</div>
          <div style="display: flex; gap: 12px; align-items: center; margin-top: 4px">
            <span class="tag tag-${habit.area}">${info.icon} ${info.name}</span>
            ${streak > 0 ? `<span class="streak-fire">🔥 ${streak} day streak</span>` : ''}
          </div>
        </div>
        <button class="btn btn-ghost btn-sm delete-habit-btn" data-index="${index}" title="Delete">✕</button>
      </div>
      <div style="margin-top: 12px">
        <div style="font-size: 11px; color: var(--color-text-muted); margin-bottom: 4px">Last 30 days</div>
        <div class="heatmap">
          ${last30.map(d => `<div class="heatmap-cell ${d.done ? 'active' : ''} ${d.isToday ? 'today' : ''}" title="${d.date}"></div>`).join('')}
        </div>
      </div>
    </div>
  `;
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

function getLast30Days(habit) {
  const days = [];
  const today = new Date().toLocaleDateString('en-CA');
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toLocaleDateString('en-CA');
    days.push({
      date: key,
      done: habit.completions && habit.completions[key],
      isToday: key === today
    });
  }
  return days;
}
