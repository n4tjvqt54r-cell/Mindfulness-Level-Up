import { store } from '../store.js';
import { addXP, XP_REWARDS } from '../xp.js';
import { showToast } from '../ui/toast.js';

export function render(container) {
  const routines = store.get('routines');
  const today = store.today();

  container.innerHTML = `
    <div class="page-header">
      <h1>⏰ Routines</h1>
      <p>Build powerful morning and evening routines</p>
    </div>

    <div class="grid grid-2">
      ${renderRoutineCard('morning', '🌅 Morning Routine', routines.morning, today)}
      ${renderRoutineCard('evening', '🌙 Evening Routine', routines.evening, today)}
    </div>

    <div id="timer-view" style="display: none"></div>
  `;

  // Add step buttons
  container.querySelectorAll('.add-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const form = container.querySelector(`#add-step-${type}`);
      form.style.display = form.style.display === 'none' ? 'block' : 'none';
    });
  });

  // Save step
  container.querySelectorAll('.save-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const name = container.querySelector(`#step-name-${type}`).value.trim();
      const duration = parseInt(container.querySelector(`#step-duration-${type}`).value) || 5;
      if (!name) { showToast('Enter step name', 'warning'); return; }

      const routines = store.get('routines');
      routines[type].steps.push({ name, durationMin: duration });
      store.set('routines', routines);
      showToast('Step added!', 'success');
      render(container);
    });
  });

  // Start routine
  container.querySelectorAll('.start-routine-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      startRoutine(container, btn.dataset.type);
    });
  });

  // Delete step
  container.querySelectorAll('.delete-step').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const idx = parseInt(btn.dataset.index);
      const routines = store.get('routines');
      routines[type].steps.splice(idx, 1);
      store.set('routines', routines);
      render(container);
    });
  });
}

function renderRoutineCard(type, title, routine, today) {
  const done = routine.completions && routine.completions[today];
  return `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">${title}</h3>
        ${done ? '<span class="badge badge-level">✅ Done</span>' : ''}
      </div>

      ${routine.steps.length === 0 ? `
        <div style="color: var(--color-text-muted); font-size: 14px; margin-bottom: 16px">
          No steps yet. Add your first step below.
        </div>
      ` : `
        <div style="margin-bottom: 16px">
          ${routine.steps.map((step, i) => `
            <div class="list-item" style="padding: 10px 0">
              <span style="font-weight: 600; color: var(--color-text-muted); width: 24px">${i + 1}</span>
              <span style="flex: 1; font-size: 14px">${step.name}</span>
              <span style="font-size: 12px; color: var(--color-text-muted)">${step.durationMin}m</span>
              <button class="btn btn-ghost btn-sm delete-step" data-type="${type}" data-index="${i}">✕</button>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-primary btn-sm start-routine-btn" data-type="${type}" ${done ? 'disabled style="opacity:0.5"' : ''}>
          ${done ? 'Completed Today' : 'Start Routine'}
        </button>
      `}

      <div style="margin-top: 16px">
        <button class="btn btn-ghost btn-sm add-step-btn" data-type="${type}">+ Add Step</button>
        <div id="add-step-${type}" style="display: none; margin-top: 12px">
          <div class="form-group">
            <input class="input" id="step-name-${type}" placeholder="Step name">
          </div>
          <div class="form-group">
            <input class="input" id="step-duration-${type}" type="number" min="1" max="60" value="5" placeholder="Minutes">
          </div>
          <button class="btn btn-success btn-sm save-step-btn" data-type="${type}">Save Step</button>
        </div>
      </div>
    </div>
  `;
}

function startRoutine(container, type) {
  const routines = store.get('routines');
  const routine = routines[type];
  const steps = routine.steps;
  let currentStep = 0;
  let timeLeft = steps[0].durationMin * 60;
  let running = true;
  let interval = null;

  function renderTimer() {
    const step = steps[currentStep];
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;

    container.innerHTML = `
      <div style="text-align: center; padding: 40px 0">
        <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 8px">
          Step ${currentStep + 1} of ${steps.length}
        </div>
        <h1 style="margin-bottom: 32px">${step.name}</h1>
        <div class="timer-display">${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}</div>
        <div class="progress-bar" style="max-width: 400px; margin: 24px auto">
          <div class="progress-fill" style="width: ${((step.durationMin * 60 - timeLeft) / (step.durationMin * 60)) * 100}%"></div>
        </div>
        <div class="timer-controls">
          <button class="btn btn-secondary" id="pause-btn">${running ? 'Pause' : 'Resume'}</button>
          <button class="btn btn-primary" id="next-step-btn">${currentStep < steps.length - 1 ? 'Next Step' : 'Finish'}</button>
          <button class="btn btn-ghost" id="cancel-routine-btn">Cancel</button>
        </div>
      </div>
    `;

    container.querySelector('#pause-btn').addEventListener('click', () => {
      running = !running;
      renderTimer();
    });

    container.querySelector('#next-step-btn').addEventListener('click', () => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        timeLeft = steps[currentStep].durationMin * 60;
        renderTimer();
      } else {
        finishRoutine();
      }
    });

    container.querySelector('#cancel-routine-btn').addEventListener('click', () => {
      clearInterval(interval);
      render(container);
    });
  }

  function finishRoutine() {
    clearInterval(interval);
    const routines = store.get('routines');
    if (!routines[type].completions) routines[type].completions = {};
    routines[type].completions[store.today()] = true;
    store.set('routines', routines);
    addXP('health', XP_REWARDS.routine_complete, `${type} routine completed`);
    showToast(`Routine complete! +${XP_REWARDS.routine_complete} XP!`, 'success');
    render(container);
  }

  interval = setInterval(() => {
    if (!running) return;
    const startTime = Date.now();
    timeLeft--;
    if (timeLeft <= 0) {
      if (currentStep < steps.length - 1) {
        currentStep++;
        timeLeft = steps[currentStep].durationMin * 60;
      } else {
        finishRoutine();
        return;
      }
    }
    renderTimer();
  }, 1000);

  renderTimer();
}
