export function showToast(message, type = 'info', duration = 3000) {
  const root = document.getElementById('toast-root');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

export function showXPToast(xp, area) {
  showToast(`+${xp} XP earned!`, 'success', 2000);
}

export function showLevelUpToast(area, level) {
  showToast(`Level Up! ${area} is now Level ${level}!`, 'success', 4000);
}
