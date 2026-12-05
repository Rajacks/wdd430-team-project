
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function LoginLoading() {
  return (
    <div className="landing-page login-page w-full">
      <div className="w-full">
        <Header />
      </div>

      <main
        className="login-main w-full login-loading-main"
        aria-busy="true"
        aria-label="Loading login page"
      >
        <section className="login-card card login-loading-card">
          <div className="login-loading-mark" aria-hidden="true">
            ✦
          </div>

          <span className="eyebrow">STUDYPAL</span>

          <h1>Welcome back</h1>

          <p className="login-intro">
            Preparing your study circle...
          </p>

          <div className="login-skeleton-group" aria-hidden="true">
            <div className="login-skeleton-label" />
            <div className="login-skeleton-input" />

            <div className="login-skeleton-label second-label" />
            <div className="login-skeleton-input" />

            <div className="login-skeleton-button" />
          </div>

          <div className="login-loading-status" role="status">
            <span className="login-loading-spinner" />
            <span>Getting everything ready...</span>
          </div>

          <div className="login-divider">
            <span>New to StudyPal?</span>
          </div>

          <div className="login-skeleton-link" aria-hidden="true" />
        </section>
      </main>

      <div className="w-full">
        <Footer />
      </div>
    </div>
  );
}
