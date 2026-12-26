"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";

const highlights = [
  ["Sales Intelligence", "Track sales performance, revenue and growth trends."],
  ["Operational Overview", "Monitor business operations and key performance indicators."],
  ["AI-Powered Analytics", "Connect AI agents to analyse data, identify trends and generate business insights."],
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const payload = await response.json() as { error?: string };
      if (!response.ok) {
        setError(payload.error || "The username or password is incorrect.");
        return;
      }

      router.replace("/modules");
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="metal-login-stage">
      <div className="metal-login-glow metal-login-glow-one" />
      <div className="metal-login-glow metal-login-glow-two" />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: "easeOut" }} className="metal-login-shell">
        <section className="metal-login-intro">
          <img src="/logo-metal.png" alt="Metal Work Co." className="metal-login-logo" />
          <h1>Intelligent Business Dashboard</h1>
          <p className="metal-login-description">Monitor sales, streamline operations, and transform business data into actionable insights with AI-powered analytics.</p>

          <div className="metal-login-highlights">
            {highlights.map(([title, description]) => (
              <div key={title} className="metal-login-highlight">
                <div><h3>{title}</h3><p>{description}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section className="metal-login-panel">
          <div className="metal-login-panel-heading">
            <p className="metal-login-eyebrow">SECURE ACCESS</p>
            <h2>Welcome back</h2>
            <p>Enter your username and password to continue.</p>
          </div>

          <form onSubmit={handleLogin} className="metal-login-form">
            <label className="metal-login-field">
              <span>Username</span>
              <div className="metal-login-input-wrap">
                <UserRound size={18} />
                <input type="text" autoComplete="username" placeholder="Enter your username" value={username} onChange={(event) => { setUsername(event.target.value); setError(""); }} />
              </div>
            </label>

            <label className="metal-login-field">
              <span>Password</span>
              <div className="metal-login-input-wrap">
                <LockKeyhole size={18} />
                <input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </label>

            {error && <p className="metal-login-error" role="alert">{error}</p>}

            <motion.button type="submit" disabled={submitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="metal-login-submit disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Signing in..." : "Sign in"} {!submitting && <ArrowRight size={18} />}</motion.button>
          </form>

          <p className="metal-login-footer">BUSINESS INTELLIGENCE</p>
        </section>
      </motion.div>
    </main>
  );
}
