import { store } from '../store.js';
import { getOverallXP, getOverallLevel, getAreaLevel, AREA_INFO } from '../xp.js';
import { showToast } from '../ui/toast.js';
import { showConfirm } from '../ui/modal.js';

export function render(container) {
  const theme = store.get('settings.theme') || 'dark';
  const totalXP = getOverallXP();
  const overallLevel = getOverallLevel();
  const daysActive = Object.keys(store.get('checkins') || {}).length;
  const journalCount = (store.get('journal') || []).length;
  const habits = store.get('habits') || [];

  container.innerHTML = `
    <div class="page-header">
      <h1>⚙️ Settings</h1>
      <p>Manage your data and preferences</p>
    </div>

    <div class="card" style="margin-bottom: 24px">
      <h3 class="card-title" style="margin-bottom: 16px">📊 Stats Overview</h3>
      <div class="grid grid-4">
        <div class="stat-box">
          <div class="stat-value" style="color: var(--color-primary)">${totalXP.toLocaleString()}</div>
          <div class="stat-label">Total XP</div>
        </div>
        <div class="stat-box">
          <div class="stat-value" style="color: var(--color-success)">${overallLevel}</div>
          <div class="stat-label">Overall Level</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${daysActive}</div>
          <div class="stat-label">Days Active</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${journalCount}</div>
          <div class="stat-label">Journal Entries</div>
        </div>
      </div>
      <div style="margin-top: 20px">
        ${Object.entries(AREA_INFO).map(([key, info]) => {
          const { level } = getAreaLevel(key);
          const xp = store.get(`areas.${key}.xp`) || 0;
          return `
            <div style="display: flex; align-items: center; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--color-border)">
              <span>${info.icon}</span>
              <span style="flex: 1; font-size: 14px">${info.name}</span>
              <span style="font-size: 13px; color: var(--color-text-secondary)">Level ${level}</span>
              <span style="font-size: 13px; color: var(--color-text-muted)">${xp} XP</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="card" style="margin-bottom: 24px">
      <h3 class="card-title" style="margin-bottom: 16px">🎨 Appearance</h3>
      <div style="display: flex; align-items: center; justify-content: space-between">
        <span style="font-size: 14px">Theme</span>
        <div style="display: flex; gap: 8px">
          <button class="btn btn-sm ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}" data-theme="light">☀️ Light</button>
          <button class="btn btn-sm ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}" data-theme="dark">🌙 Dark</button>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom: 24px">
      <h3 class="card-title" style="margin-bottom: 16px">💾 Data Management</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 12px">
        <button class="btn btn-secondary" id="export-btn">📤 Export Data</button>
        <button class="btn btn-secondary" id="import-btn">📥 Import Data</button>
        <button class="btn btn-danger" id="reset-btn">🗑️ Reset All Data</button>
      </div>
      <input type="file" id="import-file" accept=".json" style="display: none">
    </div>
  `;

  // Theme toggle
  container.querySelectorAll('[data-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      const newTheme = btn.dataset.theme;
      document.documentElement.setAttribute('data-theme', newTheme);
      store.set('settings.theme', newTheme);
      render(container);
    });
  });

  // Export
  container.querySelector('#export-btn').addEventListener('click', () => {
    const data = store.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `level-up-backup-${store.today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported!', 'success');
  });

  // Import
  container.querySelector('#import-btn').addEventListener('click', () => {
    container.querySelector('#import-file').click();
  });

  container.querySelector('#import-file').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (store.importData(reader.result)) {
        showToast('Data imported successfully!', 'success');
        render(container);
      } else {
        showToast('Invalid backup file', 'error');
      }
    };
    reader.readAsText(file);
  });

  // Reset
  container.querySelector('#reset-btn').addEventListener('click', async () => {
    const confirmed = await showConfirm('Reset All Data', 'This will permanently delete all your progress, habits, journal entries, and settings. This cannot be undone!');
    if (confirmed) {
      store.reset();
      showToast('All data has been reset', 'info');
      render(container);
    }
  });
}
