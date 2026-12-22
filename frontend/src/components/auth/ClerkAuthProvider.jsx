import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClerkProvider } from "@clerk/react";
import { dark } from "@clerk/ui/themes";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function ClerkAuthProvider({ children }) {
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/clerk/config`);
        const cfg = await response.json();
        if (cfg.enabled) return cancelled || setConfig(cfg);
      } catch (error) {
        // The backend may be restarting after auth provisioning.
      }
      if (cancelled) return;
      if (attempt >= 20) return setUnavailable(true);
      setTimeout(() => load(attempt + 1), 1500);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  if (unavailable) return <div className="auth-loading" data-testid="auth-unavailable">Sign-in is unavailable right now.</div>;
  if (!config) return <div className="auth-loading" data-testid="auth-loading">Preparing your private studio…</div>;

  return (
    <ClerkProvider
      publishableKey={config.publishable_key}
      proxyUrl={config.proxy_url || undefined}
      appearance={{ theme: dark, variables: { colorPrimary: "#d6754c", colorBackground: "#1a1a1e", colorForeground: "#f9f6f0", colorInput: "#25252a", colorBorder: "#3c3b40", fontFamily: "Plus Jakarta Sans, sans-serif", borderRadius: "2px" }, captcha: { theme: "dark" } }}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      afterSignOutUrl="/"
    >
      {children}
    </ClerkProvider>
  );
}