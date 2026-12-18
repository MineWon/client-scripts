export function toast(message, type = 'info') {
  const host = document.getElementById('toasts');
  if (!host) return;
  const node = document.createElement('div');
  node.className = `toast ${type}`;
  node.textContent = message;
  host.append(node);
  setTimeout(() => node.remove(), 4000);
}
