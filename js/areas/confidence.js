import { store } from '../store.js';
import { addXP, getAreaLevel, getProgress, getTier, XP_REWARDS } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';
import { AFFIRMATIONS } from '../data/affirmations.js';
import { CHALLENGES } from '../data/challenges.js';

export function render(container) {
  const { level, currentXP, nextLevelXP } = getAreaLevel('confidence');
  const progress = getProgress('confidence');
  const tier = getTier(level);
  const log = store.get('areas.confidence.log') || [];
  const today = store.today();

  // Daily affirmation
  const hash = today.split('-').reduce((a, b) => a + parseInt(b), 0);
  const affirmation = AFFIRMATIONS[hash % AFFIRMATIONS.length];

  // Get a few challenges
  const challengeIdx = hash % CHALLENGES.length;
  const todayChallenges = [
    CHALLENGES[challengeIdx],
    CHALLENGES[(challengeIdx + 1) % CHALLENGES.length],
    CHALLENGES[(challengeIdx + 2) % CHALLENGES.length]
  ];

  container.innerHTML = `
    <div class="page-header">
      <h1>🔥 Confidence</h1>
      <p>Step outside your comfort zone and celebrate your wins</p>
    </div>

    <div class="card" style="margin-bottom: 24px; text-align: center">
      <div style="font-size: 48px; margin-bottom: 8px">🔥</div>
      <div style="font-size: 24px; font-weight: 700">Level ${level}</div>
      <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 12px">${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier</div>
      <div class="progress-bar confidence" style="max-width: 300px; margin: 0 auto 8px">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
      <div style="font-size: 12px; color: var(--color-text-muted)">${currentXP} / ${nextLevelXP} XP to next level</div>
    </div>

    <!-- Daily Affirmation -->
    <div class="card" style="margin-bottom: 24px; border-left: 4px solid var(--color-confidence); text-align: center">
      <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 12px">Today's Affirmation</div>
      <div style="font-size: 20px; font-weight: 600; line-height: 1.4; margin-bottom: 16px">"${affirmation}"</div>
      <button class="btn btn-sm btn-secondary" id="affirm-btn">I affirm this (+${XP_REWARDS.affirmation} XP)</button>
    </div>

    <div class="grid grid-2" style="margin-bottom: 24px">
      <!-- Wins Journal -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">🏆 Log a Win</h3>
        <p style="font-size: 13px; color: var(--color-text-secondary); margin-bottom: 12px">
          No win is too small. Celebrate every step forward.
        </p>
        <div class="form-group">
          <textarea class="textarea" id="win-input" rows="3" placeholder="What did you accomplish today? What went well?"></textarea>
        </div>
        <button class="btn btn-success btn-block" id="log-win-btn">Log Win (+${XP_REWARDS.win_logged} XP)</button>
      </div>

      <!-- Comfort Zone Challenges -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom: 16px">🎯 Today's Challenges</h3>
        <p style="font-size: 13px; color: var(--color-text-secondary); margin-bottom: 12px">
          Push your boundaries. Growth happens outside comfort.
        </p>
        ${todayChallenges.map((c, i) => `
          <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--color-border)">
            <span style="flex: 1; font-size: 14px">${c}</span>
            <button class="btn btn-sm btn-secondary challenge-btn" data-index="${i}">Did it!</button>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <h3 class="card-title" style="margin-bottom: 16px">Recent Wins & Activities</h3>
      ${log.length === 0 ? '<div class="empty-state"><div class="empty-state-text">Start building your confidence today!</div></div>'
        : renderLog(log)}
    </div>
  `;

  // Affirm
  container.querySelector('#affirm-btn').addEventListener('click', () => {
    const result = addXP('confidence', XP_REWARDS.affirmation, `Affirmed: "${affirmation.substring(0, 50)}..."`);
    showToast(`+${XP_REWARDS.affirmation} XP! You are enough.`, 'success');
    if (result.leveledUp) showLevelUpToast('Confidence', result.newLevel);
    container.querySelector('#affirm-btn').disabled = true;
    container.querySelector('#affirm-btn').textContent = 'Affirmed ✓';
  });

  // Log win
  container.querySelector('#log-win-btn').addEventListener('click', () => {
    const win = container.querySelector('#win-input').value.trim();
    if (!win) { showToast('Describe your win!', 'warning'); return; }
    const result = addXP('confidence', XP_REWARDS.win_logged, `Win: ${win}`);
    showToast(`+${XP_REWARDS.win_logged} XP! Great win!`, 'success');
    if (result.leveledUp) showLevelUpToast('Confidence', result.newLevel);
    render(container);
  });

  // Challenges
  container.querySelectorAll('.challenge-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index);
      const challenge = todayChallenges[idx];
      const result = addXP('confidence', XP_REWARDS.challenge_completed, `Challenge: ${challenge}`);
      showToast(`+${XP_REWARDS.challenge_completed} XP! You crushed it!`, 'success');
      if (result.leveledUp) showLevelUpToast('Confidence', result.newLevel);
      btn.disabled = true;
      btn.textContent = 'Done ✓';
    });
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
