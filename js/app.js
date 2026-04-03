import { store } from './store.js';
import { registerRoute, initRouter } from './router.js';
import { render as renderDashboard } from './components/dashboard.js';
import { render as renderCheckin } from './components/checkin.js';
import { render as renderHabits } from './components/habits.js';
import { render as renderRoutines } from './components/routines.js';
import { render as renderJournal } from './components/journal.js';
import { render as renderSettings } from './components/settings.js';
import { render as renderWife } from './areas/wife.js';
import { render as renderHealth } from './areas/health.js';
import { render as renderConfidence } from './areas/confidence.js';
import { render as renderWork } from './areas/work.js';

// Register routes
registerRoute('/', renderDashboard);
registerRoute('/checkin', renderCheckin);
registerRoute('/habits', renderHabits);
registerRoute('/routines', renderRoutines);
registerRoute('/journal', renderJournal);
registerRoute('/settings', renderSettings);
registerRoute('/area/:id', (container, area) => {
  const renderers = { wife: renderWife, health: renderHealth, confidence: renderConfidence, work: renderWork };
  const render = renderers[area];
  if (render) render(container);
  else container.innerHTML = '<div class="empty-state"><div class="empty-state-text">Area not found</div></div>';
});

// Apply saved theme
const theme = store.get('settings.theme') || 'dark';
document.documentElement.setAttribute('data-theme', theme);

// Init router
initRouter('app');
