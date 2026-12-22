import { Link } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { Logo } from "@/components/site/Logo";

export default function AuthPage({ signUp = false }) {
  return (
    <main className="auth-page">
      <div className="auth-visual">
        <Logo light />
        <div><p className="eyebrow light"><span /> Welcome to Aura</p><h1>A hall<br /><em>for wonder.</em></h1></div>
        <p className="auth-quote">“The rare kind of venue that feels like it was waiting for your story.”</p>
      </div>
      <div className="auth-form-wrap">
        <Link to="/" className="back-link" data-testid="auth-back-link">← Back to Aura</Link>
        <p className="auth-hint" data-testid="auth-otp-hint">Enter your email (Gmail works) and we’ll send a one-time code to your inbox — open it on your phone or computer. No password to remember, so nothing to forget.</p>
        {signUp ? <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /> : <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />}
      </div>
    </main>
  );
}
