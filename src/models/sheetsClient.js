const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;

if (!APPS_SCRIPT_URL) {
    console.warn('WARNING: APPS_SCRIPT_URL is not set in .env.local');
}

/**
 * Send a GET request to the Apps Script web app.
 */
export async function scriptGet(action, params = {}) {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set('action', action);
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
            url.searchParams.set(key, value);
        }
    }

    const res = await fetch(url.toString(), { method: 'GET' });
    if (!res.ok) throw new Error(`Apps Script GET failed: ${res.status}`);
    return res.json();
}

/**
 * Send a POST request to the Apps Script web app.
 */
export async function scriptPost(action, body = {}) {
    const url = new URL(APPS_SCRIPT_URL);
    url.searchParams.set('action', action);

    const res = await fetch(url.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        redirect: 'follow',
    });
    if (!res.ok) throw new Error(`Apps Script POST failed: ${res.status}`);
    return res.json();
}
