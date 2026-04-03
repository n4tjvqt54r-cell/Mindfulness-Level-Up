import { store } from '../store.js';
import { addXP, XP_REWARDS, AREA_INFO } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';

const MOODS = [
  { emoji: '😔', label: 'Rough' },
  { emoji: '😐', label: 'Meh' },
  { emoji: '🙂', label: 'Okay' },
  { emoji: '😊', label: 'Good' },
  { emoji: '🤩', label: 'Amazing' }
];

export function render(container) {
  const today = store.today();
  const existing = store.get(`checkins.${today}`);

  if (existing && existing.completed) {
    renderCompleted(container, existing);
    return;
  }

  let step = 0;
  const data = { mood: null, areas: {}, gratitude: ['', '', ''], intention: '' };

  function renderStep() {
    switch (step) {
      case 0: renderMoodStep(container, data, next, renderStep); break;
      case 1: renderAreaStep(container, data, 'wife', next, back, renderStep); break;
      case 2: renderAreaStep(container, data, 'health', next, back, renderStep); break;
      case 3: renderAreaStep(container, data, 'confidence', next, back, renderStep); break;
      case 4: renderAreaStep(container, data, 'work', next, back, renderStep); break;
      case 5: renderGratitudeStep(container, data, next, back); break;
      case 6: renderIntentionStep(container, data, finish, back); break;
    }
  }

  function next() { step++; renderStep(); }
  function back() { if (step > 0) { step--; renderStep(); } }

  function finish() {
    // Save check-in
    const checkin = { ...data, completed: true, timestamp: new Date().toISOString() };
    store.set(`checkins.${today}`, checkin);

    // Award XP
    let totalXP = 0;
    const results = [];

    for (const [area, rating] of Object.entries(data.areas)) {
      if (rating.score > 0) {
        const result = addXP(area, XP_REWARDS.checkin_area, 'Daily check-in');
        totalXP += XP_REWARDS.checkin_area;
        if (result.leveledUp) {
          results.push(result);
          showLevelUpToast(AREA_INFO[area].name, result.newLevel);
        }
      }
    }

    // Bonus for completing full check-in
    const bonusArea = 'health'; // Check-in bonus goes to health
    const bonusResult = addXP(bonusArea, XP_REWARDS.checkin_complete, 'Full check-in completed');
    totalXP += XP_REWARDS.checkin_complete;

    showToast(`Check-in complete! +${totalXP} XP earned!`, 'success');
    renderCompleted(container, checkin);
  }

  renderStep();
}

function renderMoodStep(container, data, next, renderStep) {
  container.innerHTML = `
    <div class="page-header" style="text-align: center">
      <h1>How are you feeling?</h1>
      <p>Take a moment to check in with yourself</p>
    </div>
    <div style="text-align: center; padding: 20px 0">
      <div class="step-indicator">Step 1 of 7</div>
    </div>
    <div class="mood-selector">
      ${MOODS.map((m, i) => `
        <button class="mood-option ${data.mood === i + 1 ? 'selected' : ''}" data-mood="${i + 1}" title="${m.label}">
          ${m.emoji}
        </button>
      `).join('')}
    </div>
    <div style="text-align: center; margin-top: 12px; color: var(--color-text-muted); font-size: 14px" id="mood-label">
      ${data.mood ? MOODS[data.mood - 1].label : 'Select your mood'}
    </div>
    <div style="text-align: center; margin-top: 32px">
      <button class="btn btn-primary btn-lg" id="next-btn" ${!data.mood ? 'disabled style="opacity:0.5"' : ''}>Continue</button>
    </div>
  `;

  container.querySelectorAll('.mood-option').forEach(btn => {
    btn.addEventListener('click', () => {
      data.mood = parseInt(btn.dataset.mood);
      renderStep();
    });
  });

  const nextBtn = container.querySelector('#next-btn');
  if (nextBtn && data.mood) {
    nextBtn.addEventListener('click', next);
  }
}

function renderAreaStep(container, data, area, next, back, renderStep) {
  const info = AREA_INFO[area];
  const stepNum = ['wife', 'health', 'confidence', 'work'].indexOf(area) + 2;
  if (!data.areas[area]) data.areas[area] = { score: 0, note: '' };

  container.innerHTML = `
    <div class="page-header" style="text-align: center">
      <h1>${info.icon} ${info.name}</h1>
      <p>How did this area go today?</p>
    </div>
    <div style="text-align: center; padding: 20px 0">
      <div class="step-indicator">Step ${stepNum} of 7</div>
    </div>
    <div style="text-align: center; margin-bottom: 24px">
      <div class="rating-selector" style="justify-content: center">
        ${[1,2,3,4,5].map(n => `
          <button class="rating-btn ${data.areas[area].score === n ? 'selected' : ''}" data-score="${n}">${n}</button>
        `).join('')}
      </div>
      <div style="margin-top: 8px; font-size: 13px; color: var(--color-text-muted)">
        1 = Needs work · 5 = Crushed it
      </div>
    </div>
    <div class="form-group" style="max-width: 500px; margin: 0 auto">
      <label class="form-label">Notes (optional)</label>
      <textarea class="textarea" placeholder="Any thoughts about ${info.name.toLowerCase()} today?" rows="3">${data.areas[area].note}</textarea>
    </div>
    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 32px">
      <button class="btn btn-secondary btn-lg" id="back-btn">Back</button>
      <button class="btn btn-primary btn-lg" id="next-btn" ${!data.areas[area].score ? 'disabled style="opacity:0.5"' : ''}>Continue</button>
    </div>
  `;

  container.querySelectorAll('.rating-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      data.areas[area].score = parseInt(btn.dataset.score);
      renderStep();
    });
  });

  container.querySelector('.textarea').addEventListener('input', e => {
    data.areas[area].note = e.target.value;
  });

  container.querySelector('#back-btn').addEventListener('click', back);
  const nextBtn = container.querySelector('#next-btn');
  if (data.areas[area].score) {
    nextBtn.addEventListener('click', next);
  }
}

function renderGratitudeStep(container, data, next, back) {
  container.innerHTML = `
    <div class="page-header" style="text-align: center">
      <h1>🙏 Gratitude</h1>
      <p>Name 3 things you're grateful for today</p>
    </div>
    <div style="text-align: center; padding: 20px 0">
      <div class="step-indicator">Step 6 of 7</div>
    </div>
    <div style="max-width: 500px; margin: 0 auto">
      ${[0,1,2].map(i => `
        <div class="form-group">
          <label class="form-label">Gratitude ${i + 1}</label>
          <input class="input gratitude-input" data-index="${i}" value="${data.gratitude[i]}" placeholder="I'm grateful for...">
        </div>
      `).join('')}
    </div>
    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 32px">
      <button class="btn btn-secondary btn-lg" id="back-btn">Back</button>
      <button class="btn btn-primary btn-lg" id="next-btn">Continue</button>
    </div>
  `;

  container.querySelectorAll('.gratitude-input').forEach(input => {
    input.addEventListener('input', e => {
      data.gratitude[parseInt(e.target.dataset.index)] = e.target.value;
    });
  });

  container.querySelector('#back-btn').addEventListener('click', back);
  container.querySelector('#next-btn').addEventListener('click', next);
}

function renderIntentionStep(container, data, finish, back) {
  container.innerHTML = `
    <div class="page-header" style="text-align: center">
      <h1>🎯 Tomorrow's Intention</h1>
      <p>Set one clear intention for tomorrow</p>
    </div>
    <div style="text-align: center; padding: 20px 0">
      <div class="step-indicator">Step 7 of 7</div>
    </div>
    <div style="max-width: 500px; margin: 0 auto">
      <div class="form-group">
        <textarea class="textarea" id="intention-input" placeholder="Tomorrow I will..." rows="3">${data.intention}</textarea>
      </div>
    </div>
    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 32px">
      <button class="btn btn-secondary btn-lg" id="back-btn">Back</button>
      <button class="btn btn-success btn-lg" id="finish-btn">Complete Check-in ✅</button>
    </div>
  `;

  container.querySelector('#intention-input').addEventListener('input', e => {
    data.intention = e.target.value;
  });

  container.querySelector('#back-btn').addEventListener('click', back);
  container.querySelector('#finish-btn').addEventListener('click', finish);
}

function renderCompleted(container, checkin) {
  const mood = MOODS[checkin.mood - 1];
  container.innerHTML = `
    <div style="text-align: center; padding: 40px 0">
      <div style="font-size: 64px; margin-bottom: 16px">${mood?.emoji || '✅'}</div>
      <h1 style="margin-bottom: 8px">Today's Check-in Complete!</h1>
      <p style="color: var(--color-text-secondary); margin-bottom: 32px">
        Feeling ${mood?.label || 'good'} · ${new Date(checkin.timestamp).toLocaleString()}
      </p>
      <div class="grid grid-2" style="max-width: 600px; margin: 0 auto 32px">
        ${Object.entries(checkin.areas || {}).map(([area, data]) => {
          const info = AREA_INFO[area];
          return `
            <div class="card" style="text-align: left">
              <div style="font-size: 13px; font-weight: 600; margin-bottom: 4px">${info.icon} ${info.name}</div>
              <div style="font-size: 24px; font-weight: 700; color: var(--color-${area})">${data.score}/5</div>
              ${data.note ? `<div style="font-size: 13px; color: var(--color-text-muted); margin-top: 4px">${data.note}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${checkin.gratitude?.filter(g => g).length ? `
        <div class="card" style="max-width: 600px; margin: 0 auto 24px; text-align: left">
          <div class="card-title" style="margin-bottom: 12px">🙏 Gratitude</div>
          ${checkin.gratitude.filter(g => g).map(g => `<div style="padding: 4px 0; font-size: 14px">• ${g}</div>`).join('')}
        </div>
      ` : ''}
      ${checkin.intention ? `
        <div class="card" style="max-width: 600px; margin: 0 auto 24px; text-align: left">
          <div class="card-title" style="margin-bottom: 8px">🎯 Tomorrow's Intention</div>
          <div style="font-size: 14px">${checkin.intention}</div>
        </div>
      ` : ''}
      <a href="#/" class="btn btn-primary btn-lg">Back to Dashboard</a>
    </div>
  `;
}
