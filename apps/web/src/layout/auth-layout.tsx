import { Navigate, Outlet } from "react-router";
import { useSession } from "../session";
import { Brand } from "./brand";

export function AuthLayout() {
  const { token } = useSession();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="auth-shell">
      <div className="auth-container">
        <div className="auth-brand">
          <Brand />
        </div>

        <section className="auth-card" aria-label="Autenticação">
          <Outlet />
        </section>

        <p className="mt-6 text-center text-xs text-neutral-500">
          Terabits · Plataforma de deploy
        </p>
      </div>
    </main>
  );
}
