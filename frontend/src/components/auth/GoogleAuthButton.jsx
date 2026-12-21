import { useEffect, useRef, useState } from 'react';

let scriptPromise = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[data-google-gis]');
      if (existing) {
        existing.addEventListener(
          'load',
          () => resolve(Boolean(window.google?.accounts?.id)),
          { once: true },
        );
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.dataset.googleGis = 'true';
      script.onload = () => resolve(Boolean(window.google?.accounts?.id));
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export default function GoogleAuthButton({ onCredential, text = 'continue_with' }) {
  const containerRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const [clientId, setClientId] = useState('');

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/config', {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !data?.googleClientId) return;
        const loaded = await loadGoogleScript();
        if (!active || !loaded) return;
        setClientId(data.googleClientId);
      } catch {
        // Google sign-in is not set up, or the script could not load.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId || !containerRef.current || !window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (response?.credential) {
          callbackRef.current?.(response.credential);
        }
      },
    });
    const width = Math.min(400, Math.max(220, containerRef.current.offsetWidth || 320));
    window.google.accounts.id.renderButton(containerRef.current, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text,
      logo_alignment: 'left',
      width,
    });
  }, [clientId, text]);

  if (!clientId) return null;

  return (
    <div className="google-auth">
      <div className="auth-divider">
        <span>or</span>
      </div>
      <div className="google-auth-btn" ref={containerRef} />
    </div>
  );
}
