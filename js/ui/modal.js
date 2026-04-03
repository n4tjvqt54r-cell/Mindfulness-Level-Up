export function showModal(title, contentHTML, actions = []) {
  const root = document.getElementById('modal-root');

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const actionsHTML = actions.map((a, i) =>
    `<button class="btn ${a.class || 'btn-secondary'}" data-action="${i}">${a.label}</button>`
  ).join('');

  overlay.innerHTML = `
    <div class="modal">
      <h3 class="modal-title">${title}</h3>
      <div class="modal-body">${contentHTML}</div>
      <div class="modal-actions">
        <button class="btn btn-secondary" data-dismiss>Cancel</button>
        ${actionsHTML}
      </div>
    </div>
  `;

  root.appendChild(overlay);

  return new Promise(resolve => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.hasAttribute('data-dismiss')) {
        overlay.remove();
        resolve(null);
      }
      const actionIdx = e.target.getAttribute('data-action');
      if (actionIdx !== null) {
        overlay.remove();
        resolve(actions[parseInt(actionIdx)]);
      }
    });
  });
}

export function showConfirm(title, message) {
  return showModal(title, `<p>${message}</p>`, [
    { label: 'Confirm', class: 'btn-primary', value: true }
  ]).then(result => result !== null);
}
