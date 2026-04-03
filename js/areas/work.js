import { store } from '../store.js';
import { addXP, getAreaLevel, getProgress, getTier, XP_REWARDS } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';

export function render(container) {
  const { level, currentXP, nextLevelXP } = getAreaLevel('work');
  const progress = getProgress('work');
  const tier = getTier(level);
  const log = store.get('areas.work.log') || [];

  container.innerHTML = `
    <div class="page-header">
      <h1>🎯 Work</h1>
      <p>Focus, set goals, and build skills that matter</p>
    </div>

    <div class="card" style="margin-bottom: 24px; text-align: center">
      <div style="font-size: 48px; margin-bottom: 8px">🎯</div>
      <div style="font-size: 24px; font-weight: 700">Level ${level}</div>
      <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 12px">${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier</div>
      <div class="progress-bar work" style="max-width: 300px; margin: 0 auto 8px">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
      <div style="font-size: 12px; color: var(--color-text-muted)">${currentXP} / ${nextLevelXP} XP to next level</div>
    </div>

    <div class="grid grid-2" style="margin-bottom: 24px">
      <!-- Focus Timer -->
      <div class="card" id="focus-card">
        <h3 class="card-title" style="margin-bottom: 16px">⏱️ Focus Timer</h3>
        <p style="font-size: 13px; color: var(--color-text-secondary); margin-bottom: 16px">
          Pomodoro-style deep work sessions
        </p>
        <div class="form-group">
          <label class="form-label">Duration (minutes)</label>
          <div style="display: flex; gap: 8px">
            ${[15, 25, 45, 60].map(m => `
              <button class="btn btn-sm ${m === 25 ? 'btn-primary' : 'btn-secondary'} duration-btn" data-minutes="${m}">${m}m</button>
            `).join('')}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Working on</label>
          <input class="input" id="focus-task" placeholder="e.g., Project proposal">
        </div>
        <button class="btn btn-primary btn-block" id="start-focus-btn">Start Focus Session</button>
      </div>

      <!-- Skill Development -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">📚 Log Learning</h3>
        <p style="font-size: 13px; color: var(--color-text-secondary); margin-bottom: 16px">
          Track what you're learning and growing in
        </p>
        <div class="form-group">
          <label class="form-label">What did you learn?</label>
          <textarea class="textarea" id="skill-input" rows="3" placeholder="Today I learned..."></textarea>
        </div>
        <button class="btn btn-success btn-block" id="log-skill-btn">Log Learning (+${XP_REWARDS.skill_learned} XP)</button>
      </div>
    </div>

    <!-- Goal Progress -->
    <div class="card" style="margin-bottom: 24px">
      <h3 class="card-title" style="margin-bottom: 16px">🎯 Goal Progress</h3>
      <div class="form-group">
        <label class="form-label">What goal did you make progress on?</label>
        <input class="input" id="goal-input" placeholder="e.g., Finish client presentation">
      </div>
      <button class="btn btn-success" id="log-goal-btn">Log Progress (+${XP_REWARDS.goal_progress} XP)</button>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom: 16px">Recent Activity</h3>
      ${log.length === 0 ? '<div class="empty-state"><div class="empty-state-text">No work activities logged yet</div></div>'
        : renderLog(log)}
    </div>
  `;

  // Duration buttons
  let selectedDuration = 25;
  container.querySelectorAll('.duration-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.duration-btn').forEach(b => { b.classList.remove('btn-primary'); b.classList.add('btn-secondary'); });
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
      selectedDuration = parseInt(btn.dataset.minutes);
    });
  });

  // Focus timer
  container.querySelector('#start-focus-btn').addEventListener('click', () => {
    const task = container.querySelector('#focus-task').value.trim() || 'Focus session';
    startFocusTimer(container, selectedDuration, task);
  });

  // Log skill
  container.querySelector('#log-skill-btn').addEventListener('click', () => {
    const skill = container.querySelector('#skill-input').value.trim();
    if (!skill) { showToast('Describe what you learned!', 'warning'); return; }
    const result = addXP('work', XP_REWARDS.skill_learned, `Learned: ${skill}`);
    showToast(`+${XP_REWARDS.skill_learned} XP!`, 'success');
    if (result.leveledUp) showLevelUpToast('Work', result.newLevel);
    render(container);
  });

  // Log goal
  container.querySelector('#log-goal-btn').addEventListener('click', () => {
    const goal = container.querySelector('#goal-input').value.trim();
    if (!goal) { showToast('Enter your goal!', 'warning'); return; }
    const result = addXP('work', XP_REWARDS.goal_progress, `Goal progress: ${goal}`);
    showToast(`+${XP_REWARDS.goal_progress} XP!`, 'success');
    if (result.leveledUp) showLevelUpToast('Work', result.newLevel);
    render(container);
  });
}

function startFocusTimer(container, minutes, task) {
  const startTime = Date.now();
  const endTime = startTime + minutes * 60 * 1000;
  let running = true;

  function renderTimer() {
    const now = Date.now();
    const remaining = Math.max(0, endTime - now);
    const elapsed = now - startTime;
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    const progressPct = (elapsed / (minutes * 60 * 1000)) * 100;

    container.innerHTML = `
      <div style="text-align: center; padding: 60px 0">
        <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 8px">Focusing on</div>
        <h2 style="margin-bottom: 32px">${task}</h2>
        <div class="timer-display">${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}</div>
        <div class="progress-bar work" style="max-width: 400px; margin: 24px auto">
          <div class="progress-fill" style="width: ${Math.min(100, progressPct)}%"></div>
        </div>
        <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 24px">${minutes} minute session</div>
        <div class="timer-controls">
          <button class="btn btn-secondary" id="pause-btn">${running ? 'Pause' : 'Resume'}</button>
          <button class="btn btn-danger" id="cancel-btn">End Early</button>
        </div>
      </div>
    `;

    container.querySelector('#pause-btn').addEventListener('click', () => {
      running = !running;
      renderTimer();
    });

    container.querySelector('#cancel-btn').addEventListener('click', () => {
      clearInterval(interval);
      const elapsedMin = Math.floor(elapsed / 60000);
      if (elapsedMin >= 5) {
        addXP('work', XP_REWARDS.focus_session, `Focus: ${task} (${elapsedMin}min)`);
        showToast(`Session ended. +${XP_REWARDS.focus_session} XP for ${elapsedMin} min focus!`, 'success');
      }
      render(container);
    });
  }

  const interval = setInterval(() => {
    if (!running) return;
    const remaining = endTime - Date.now();
    if (remaining <= 0) {
      clearInterval(interval);
      addXP('work', XP_REWARDS.focus_session, `Focus: ${task} (${minutes}min)`);
      showToast(`Focus session complete! +${XP_REWARDS.focus_session} XP!`, 'success');
      render(container);
      return;
    }
    renderTimer();
  }, 1000);

  renderTimer();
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
