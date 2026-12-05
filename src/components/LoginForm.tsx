
"use client";

import { useState, type FormEvent } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid email or password.");
        return;
      }

      const session = await getSession();

      if (!session?.user) {
        setError("Unable to retrieve your session. Please try again.");
        return;
      }

      const redirectTo =
        session.user.role === "admin" ? "/admin" : "/dashboard";

      router.push(redirectTo);
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <label htmlFor="login-email">Email</label>

      <input
        id="login-email"
        name="email"
        type="email"
        autoComplete="username"
        placeholder="Enter your registered email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setError("");
        }}
        disabled={loading}
        required
      />

      <label htmlFor="login-password">Password</label>

      <input
        id="login-password"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setError("");
        }}
        disabled={loading}
        required
      />

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      <button
        className="button button-primary login-submit"
        type="submit"
        disabled={loading}
      >
        {loading ? (
          "Signing in..."
        ) : (
          <>
            Log in <Icon name="arrow" size={16} />
          </>
        )}
      </button>
    </form>
  );
}
