
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <div className="landing-page login-page w-full">
      <div className="w-full">
        <Header />
      </div>

      <main className="login-main w-full">
        <section className="login-card card">
          <span className="login-mark">✦</span>

          <span className="eyebrow">
            WELCOME TO YOUR STUDY CIRCLE
          </span>

          <h1>Welcome back</h1>

          <p className="login-intro">
            Sign in to connect with classmates, join study groups,
            and continue your learning journey.
          </p>

          <LoginForm />

          <div className="login-divider">
            <span>New to StudyPal?</span>
          </div>

          <Link className="login-signup-link" href="/signup">
            Create an account →
          </Link>
        </section>
      </main>

      <div className="w-full">
        <Footer />
      </div>
    </div>
  );
}
