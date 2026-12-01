const SESSION_KEY = 'skillradar.session';

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function setSession(session) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage blocked: the login simply will not survive a reload.
  }
  window.dispatchEvent(new CustomEvent('session', { detail: session }));
}

let memorySession = getSession();
window.addEventListener('session', (e) => { memorySession = e.detail; });

export async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(memorySession && { Authorization: `Bearer ${memorySession.token}` }),
    },
    body: body && JSON.stringify(body),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && memorySession) setSession(null);
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}
