import { store } from '../store.js';
import { addXP, XP_REWARDS, AREA_INFO } from '../xp.js';
import { showToast, showLevelUpToast } from '../ui/toast.js';
import { PROMPTS } from '../data/prompts.js';

export function render(container) {
  const journal = store.get('journal') || [];
  const today = store.today();
  const todayPrompt = getDailyPrompt();

  container.innerHTML = `
    <div class="page-header">
      <h1>📝 Journal</h1>
      <p>Reflect, grow, and track your inner journey</p>
    </div>

    <div class="card" style="margin-bottom: 24px; border-left: 4px solid var(--color-primary)">
      <div style="font-size: 13px; color: var(--color-text-muted); margin-bottom: 8px">Today's Prompt</div>
      <div style="font-size: 16px; font-weight: 500; margin-bottom: 16px">${todayPrompt}</div>
      <button class="btn btn-primary btn-sm" id="use-prompt-btn">Write about this</button>
    </div>

    <div class="tabs">
      <button class="tab active" data-tab="write">Write</button>
      <button class="tab" data-tab="entries">Past Entries (${journal.length})</button>
    </div>

    <div id="tab-write">
      <div class="card">
        <div class="form-group">
          <label class="form-label">Type</label>
          <select class="select" id="journal-type">
            <option value="reflection">🪞 Reflection</option>
            <option value="gratitude">🙏 Gratitude</option>
            <option value="free">✍️ Free Write</option>
            <option value="prompt">💡 Prompt Response</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Life Area (optional)</label>
          <select class="select" id="journal-area">
            <option value="">General</option>
            ${Object.entries(AREA_INFO).map(([key, info]) =>
              `<option value="${key}">${info.icon} ${info.name}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Your thoughts</label>
          <textarea class="textarea" id="journal-content" rows="8" placeholder="What's on your mind..."></textarea>
        </div>
        <button class="btn btn-success" id="save-journal-btn">Save Entry (+${XP_REWARDS.journal_entry} XP)</button>
      </div>
    </div>

    <div id="tab-entries" style="display: none">
      ${journal.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">📝</div>
          <div class="empty-state-text">No journal entries yet. Start writing!</div>
        </div>
      ` : renderEntries(journal)}
    </div>
  `;

  // Tabs
  container.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const tabName = tab.dataset.tab;
      container.querySelector('#tab-write').style.display = tabName === 'write' ? 'block' : 'none';
      container.querySelector('#tab-entries').style.display = tabName === 'entries' ? 'block' : 'none';
    });
  });

  // Use prompt
  container.querySelector('#use-prompt-btn').addEventListener('click', () => {
    container.querySelector('#journal-type').value = 'prompt';
    container.querySelector('#journal-content').value = `Prompt: ${todayPrompt}\n\n`;
    container.querySelector('#journal-content').focus();
  });

  // Save entry
  container.querySelector('#save-journal-btn').addEventListener('click', () => {
    const content = container.querySelector('#journal-content').value.trim();
    if (!content) { showToast('Write something first!', 'warning'); return; }

    const type = container.querySelector('#journal-type').value;
    const area = container.querySelector('#journal-area').value;

    const journal = store.get('journal') || [];
    journal.unshift({
      id: Date.now().toString(),
      date: today,
      type,
      area: area || null,
      content,
      timestamp: new Date().toISOString()
    });
    store.set('journal', journal);

    // Award XP
    const targetArea = area || 'confidence';
    const result = addXP(targetArea, XP_REWARDS.journal_entry, 'Journal entry');
    showToast(`Entry saved! +${XP_REWARDS.journal_entry} XP`, 'success');
    if (result.leveledUp) showLevelUpToast(AREA_INFO[targetArea].name, result.newLevel);

    render(container);
  });

  // Delete entries
  container.querySelectorAll('.delete-entry-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const journal = store.get('journal').filter(e => e.id !== id);
      store.set('journal', journal);
      showToast('Entry deleted', 'info');
      render(container);
    });
  });
}

function renderEntries(entries) {
  return entries.map(entry => {
    const types = { reflection: '🪞', gratitude: '🙏', free: '✍️', prompt: '💡' };
    const areaInfo = entry.area ? AREA_INFO[entry.area] : null;
    return `
      <div class="card" style="margin-bottom: 12px">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px">
          <div style="display: flex; gap: 8px; align-items: center">
            <span>${types[entry.type] || '📝'}</span>
            <span style="font-size: 13px; color: var(--color-text-muted)">${new Date(entry.timestamp).toLocaleDateString()}</span>
            ${areaInfo ? `<span class="tag tag-${entry.area}">${areaInfo.icon} ${areaInfo.name}</span>` : ''}
          </div>
          <button class="btn btn-ghost btn-sm delete-entry-btn" data-id="${entry.id}">✕</button>
        </div>
        <div style="font-size: 14px; white-space: pre-wrap; line-height: 1.6">${entry.content}</div>
      </div>
    `;
  }).join('');
}

function getDailyPrompt() {
  const today = store.today();
  const hash = today.split('-').reduce((a, b) => a + parseInt(b), 0);
  return PROMPTS[hash % PROMPTS.length];
}
