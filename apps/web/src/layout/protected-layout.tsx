import { useEffect, useState } from "react";
import { NavLink, Navigate, Outlet, useLocation } from "react-router";
import { api, HttpError, type Profile } from "../http";
import { useSession } from "../session";
import { Brand } from "./brand";

type ProfileState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; profile: Profile };

type NavigationItem = {
  label: string;
  path: string;
  icon: "dashboard" | "github" | "project";
  end?: boolean;
};

const navigationItems: NavigationItem[] = [
  {
    label: "Visão geral",
    path: "/dashboard",
    icon: "dashboard",
    end: true,
  },
  {
    label: "Integrações",
    path: "/dashboard/github",
    icon: "github",
  },
  {
    label: "Novo projeto",
    path: "/projects/new",
    icon: "project",
  },
];

function NavigationIcon({ name }: { name: NavigationItem["icon"] }) {
  if (name === "dashboard") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    );
  }

  if (name === "github") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M9 19c-4.2 1.3-4.2-2.1-5.9-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6A4.7 4.7 0 0 0 18.4 6a4.3 4.3 0 0 0-.1-3.2S17.3 2.5 15 4.1a13 13 0 0 0-6 0C6.7 2.5 5.7 2.8 5.7 2.8A4.3 4.3 0 0 0 5.6 6a4.7 4.7 0 0 0-1.3 3.3c0 4.7 2.8 5.7 5.5 6A3 3 0 0 0 9 17.6V21"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5v17M3.5 12h17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function getPageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Visão geral";
  if (pathname === "/dashboard/github") return "Integrações";
  if (pathname === "/projects/new") return "Novo projeto";
  if (pathname.endsWith("/edit")) return "Editar projeto";
  if (pathname.startsWith("/projects/")) return "Detalhes do projeto";

  return "Dashboard";
}

function VerifiedLayout({ token }: { token: string }) {
  const { setToken } = useSession();
  const location = useLocation();

  const [state, setState] = useState<ProfileState>({
    status: "loading",
  });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    void api.me(token, controller.signal).then(
      (profile) => {
        if (!controller.signal.aborted) {
          setState({ status: "ready", profile });
        }
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;

        if (error instanceof HttpError && error.status === 401) {
          setToken(null);
          return;
        }

        setState({ status: "error" });
      },
    );

    return () => controller.abort();
  }, [attempt, setToken, token]);

  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegação principal">
        <div className="sidebar-brand">
          <Brand />
        </div>

        <div className="workspace-card">
          <div className="workspace-avatar" aria-hidden="true">
            T
          </div>

          <div className="workspace-copy">
            <strong>Workspace</strong>
            <span>Plataforma de deploy</span>
          </div>
        </div>

        <nav className="nav-section" aria-label="Menu principal">
          <span className="nav-label">Workspace</span>

          <div className="nav-list">
            {navigationItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? "sidebar-link active" : "sidebar-link"
                }
              >
                <span className="sidebar-icon">
                  <NavigationIcon name={item.icon} />
                </span>

                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-row">
            <div className="profile-avatar" aria-hidden="true">
              TB
            </div>

            <div className="profile-copy">
              <strong>Conta Terabits</strong>

              <span>
                {state.status === "ready"
                  ? state.profile.email
                  : state.status === "loading"
                    ? "Verificando sessão..."
                    : "Sessão indisponível"}
              </span>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumbs" aria-label="Localização atual">
            <span>Terabits</span>
            <span className="breadcrumb-separator">/</span>
            <strong aria-current="page">{pageTitle}</strong>
          </div>

          <div className="topbar-actions">
            {state.status === "ready" && (
              <span className="topbar-email" title={state.profile.email}>
                {state.profile.email}
              </span>
            )}

            <button
              type="button"
              className="logout-button"
              onClick={() => setToken(null)}
            >
              Sair
            </button>
          </div>
        </header>

        <main className="page-content">
          {state.status === "loading" && (
            <div className="session-state" role="status">
              <span className="session-indicator" aria-hidden="true" />
              <p>Verificando sua sessão...</p>
            </div>
          )}

          {state.status === "error" && (
            <div className="session-state">
              <p role="alert">
                Não foi possível verificar sua sessão.
              </p>

              <button
                type="button"
                className="session-retry"
                onClick={() => {
                  setState({ status: "loading" });
                  setAttempt((current) => current + 1);
                }}
              >
                Tentar novamente
              </button>
            </div>
          )}

          {state.status === "ready" && <Outlet />}
        </main>
      </div>
    </div>
  );
}

export function ProtectedLayout() {
  const { token } = useSession();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <VerifiedLayout key={token} token={token} />;
}
