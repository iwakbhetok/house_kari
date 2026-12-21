// Lazy PostHog wrapper: keeps posthog-js (~100 KB) out of the initial bundle.
// Events captured before the library finishes loading are queued and flushed.

let client = null;
let loading = null;
const queue = [];

export function initPosthog() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || typeof window === 'undefined') return Promise.resolve(null);
  if (loading) return loading;

  loading = import('posthog-js').then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
      capture_pageview: false, // pageviews are captured manually in _app
    });
    client = posthog;
    queue.splice(0).forEach(([event, props]) => client.capture(event, props));
    return client;
  });

  return loading;
}

export function capture(event, props) {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  if (client) client.capture(event, props);
  else queue.push([event, props]);
}
