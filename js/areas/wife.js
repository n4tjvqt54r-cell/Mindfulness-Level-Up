import { store } from '../store.js';
import { addXP, getAreaLevel, getProgress, getTier, XP_REWARDS, AREA_INFO } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';

const ACTIVITIES = [
  { key: 'quality_time', label: 'Quality Time', icon: '🕐', xp: XP_REWARDS.quality_time },
  { key: 'date_night', label: 'Date Night', icon: '🌹', xp: XP_REWARDS.date_night },
  { key: 'act_of_service', label: 'Act of Service', icon: '🤲', xp: XP_REWARDS.act_of_service },
  { key: 'deep_conversation', label: 'Deep Conversation', icon: '💬', xp: XP_REWARDS.deep_conversation },
  { key: 'surprise_gift', label: 'Surprise / Gift', icon: '🎁', xp: XP_REWARDS.surprise_gift }
];

export function render(container) {
  const { level, currentXP, nextLevelXP } = getAreaLevel('wife');
  const progress = getProgress('wife');
  const tier = getTier(level);
  const log = store.get('areas.wife.log') || [];

  container.innerHTML = `
    <div class="page-header">
      <h1>💕 Relationship</h1>
      <p>Build a deeper connection with your wife</p>
    </div>

    <div class="card" style="margin-bottom: 24px; text-align: center">
      <div style="font-size: 48px; margin-bottom: 8px">💕</div>
      <div style="font-size: 24px; font-weight: 700">Level ${level}</div>
      <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 12px">${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier</div>
      <div class="progress-bar wife" style="max-width: 300px; margin: 0 auto 8px">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
      <div style="font-size: 12px; color: var(--color-text-muted)">${currentXP} / ${nextLevelXP} XP to next level</div>
    </div>

    <div class="card" style="margin-bottom: 24px">
      <h3 class="card-title" style="margin-bottom: 16px">Log an Activity</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px">
        ${ACTIVITIES.map(a => `
          <button class="btn btn-secondary log-activity-btn" data-activity="${a.key}" style="flex-direction: column; padding: 16px; height: auto">
            <span style="font-size: 24px">${a.icon}</span>
            <span style="font-size: 13px">${a.label}</span>
            <span style="font-size: 11px; color: var(--color-primary)">+${a.xp} XP</span>
          </button>
        `).join('')}
      </div>

      <div id="activity-note" style="display: none; margin-top: 16px">
        <div class="form-group">
          <label class="form-label">Add a note (optional)</label>
          <input class="input" id="note-input" placeholder="What did you do?">
        </div>
        <button class="btn btn-success" id="confirm-activity-btn">Log It!</button>
      </div>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom: 16px">Activity History</h3>
      ${log.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-text">No activities logged yet. Start investing in your relationship!</div>
        </div>
      ` : renderLog(log)}
    </div>
  `;

  let selectedActivity = null;

  container.querySelectorAll('.log-activity-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedActivity = btn.dataset.activity;
      container.querySelectorAll('.log-activity-btn').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
      container.querySelector('#activity-note').style.display = 'block';
    });
  });

  container.querySelector('#confirm-activity-btn')?.addEventListener('click', () => {
    if (!selectedActivity) return;
    const activity = ACTIVITIES.find(a => a.key === selectedActivity);
    const note = container.querySelector('#note-input').value.trim();
    const label = note ? `${activity.label}: ${note}` : activity.label;

    const result = addXP('wife', activity.xp, label);
    showToast(`+${activity.xp} XP for ${activity.label}!`, 'success');
    if (result.leveledUp) showLevelUpToast('Relationship', result.newLevel);
    render(container);
  });
}

function renderLog(log) {
  const sorted = [...log].reverse().slice(0, 20);
  return sorted.map(entry => `
    <div class="activity-item">
      <div class="activity-text">${entry.activity}</div>
      <div class="activity-xp">+${entry.xp} XP</div>
      <div class="activity-time">${new Date(entry.timestamp).toLocaleDateString()}</div>
    </div>
  `).join('');
}
