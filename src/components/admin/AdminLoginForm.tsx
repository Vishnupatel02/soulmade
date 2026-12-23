"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";

export function AdminLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;

    setPending(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid email or password.");
        setPending(false);
        return;
      }

      // Full navigation ensures the newly set httpOnly session cookie is sent immediately
      window.location.href = "/admin";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Sign-in timed out. Please check your connection and try again.");
      } else {
        setError("Could not reach the server. Please try again.");
      }
      setPending(false);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p
          role="alert"
          className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
        >
          {error}
        </p>
      )}
      <TextField
        id="admin-email"
        name="email"
        label="Email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField
        id="admin-password"
        name="password"
        label="Password"
        type="password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button
        type="submit"
        variant="primary"
        isLoading={pending}
        className="w-full"
      >
        Sign in
      </Button>
    </form>
  );
}
