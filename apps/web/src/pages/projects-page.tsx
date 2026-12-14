
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { api, HttpError, type Project } from "../http";
import { useSession } from "../session";

export function ProjectsPage() {
  const { token } = useSession();

  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadProjects = useCallback(
    async (signal?: AbortSignal) => {
      if (!token) return;

      setLoading(true);
      setError("");

      try {
        const items = await api.projects(
          token,
          signal ?? new AbortController().signal,
        );

        if (!signal?.aborted) {
          setProjects(items);
        }
      } catch (failure: unknown) {
        if (!signal?.aborted) {
          setError(
            failure instanceof HttpError
              ? failure.message
              : "Não foi possível carregar os projetos. Verifique sua conexão com o servidor.",
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [token],
  );

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    void api.projects(token, controller.signal).then(
      (items) => {
        if (!controller.signal.aborted) {
          setProjects(items);
          setError("");
        }
      },
      (failure: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            failure instanceof HttpError
              ? failure.message
              : "Não foi possível carregar os projetos. Verifique sua conexão com o servidor.",
          );
        }
      },
    );

    return () => controller.abort();
  }, [token]);

  return (
    <section className="space-y-8 text-white">
      {/* Cabeçalho */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-[#D2FB41]">
            Painel de controle
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Visão geral
          </h1>

          <p className="mt-2 text-sm text-white/60">
            Gerencie seus projetos e acompanhe seus ambientes.
          </p>
        </div>

        <Link
          to="/projects/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D2FB41] px-5 py-3 text-sm font-bold text-black transition-colors hover:bg-[#c1e93a] focus:outline-none focus:ring-2 focus:ring-[#D2FB41] focus:ring-offset-2 focus:ring-offset-black"
        >
          <span className="text-lg" aria-hidden="true">
            +
          </span>
          Novo projeto
        </Link>
      </header>

      {/* Indicadores */}
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-white/60">Total de projetos</p>

            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D2FB41]/10 text-[#D2FB41]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <path d="M8 8h8M8 12h8M8 16h4" />
              </svg>
            </span>
          </div>

          <p className="mt-4 text-3xl font-bold tabular-nums">
            {projects === null ? "—" : projects.length}
          </p>

          <p className="mt-1 text-xs text-white/40">
            Projetos cadastrados na plataforma
          </p>
        </article>

        <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-white/60">Integração GitHub</p>

            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terabits-purple/20 text-[#a78bfa]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 19 4.77 5.07 5.07 0 0 0 18.91 1S17.73.65 15 2.48a13.38 13.38 0 0 0-7 0C5.27.65 4.09 1 4.09 1A5.07 5.07 0 0 0 4 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 8 18.13V22" />
              </svg>
            </span>
          </div>

          <p className="mt-4 text-xl font-bold">Conecte sua conta</p>

          <Link
            to="/dashboard/github"
            className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#a78bfa] transition-colors hover:text-white"
          >
            Configurar integração
            <span aria-hidden="true">→</span>
          </Link>
        </article>
      </div>

      {/* Lista de projetos */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Seus projetos</h2>
            <p className="mt-1 text-sm text-white/50">
              Projetos vinculados à sua conta.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadProjects()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.64 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.36-3" />
            </svg>

            Atualizar
          </button>
        </div>

        {/* Erro */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-4"
          >
            <p className="text-sm text-red-300">{error}</p>

            <button
              type="button"
              onClick={() => void loadProjects()}
              disabled={loading}
              className="mt-3 text-sm font-semibold text-white underline underline-offset-4 hover:text-[#D2FB41] disabled:opacity-50"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Carregamento inicial */}
        {!error && projects === null && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-6"
          >
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-[#D2FB41]" />
            <p className="text-sm text-white/60">
              Carregando seus projetos...
            </p>
          </div>
        )}

        {/* Estado vazio */}
        {!error && projects?.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/2 px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-terabits-purple/15 text-[#a78bfa]">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-7 w-7"
              >
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </div>

            <h3 className="mt-5 text-lg font-semibold">
              Nenhum projeto encontrado
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-white/50">
              Você ainda não cadastrou projetos. Crie seu primeiro projeto
              para começar a configurar seus ambientes.
            </p>

            <Link
              to="/projects/new"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#D2FB41] px-5 py-3 text-sm font-bold text-black transition-colors hover:bg-[#c1e93a]"
            >
              Criar primeiro projeto
            </Link>
          </div>
        )}

        {/* Projetos cadastrados */}
        {!error && projects && projects.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <li
                key={project.id}
                className="group min-w-0 rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-[#D2FB41]/40 hover:bg-white/8"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terabits-purple/15 text-[#a78bfa]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <rect x="3" y="4" width="18" height="16" rx="3" />
                      <path d="M8 9h8M8 13h5" />
                    </svg>
                  </div>

                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
                    {project.tipo}
                  </span>
                </div>

                <Link
                  to={`/projects/${project.id}`}
                  className="mt-5 block wrap-break-word text-lg font-semibold transition-colors group-hover:text-[#D2FB41]"
                >
                  {project.nome}
                </Link>

                <p className="mt-2 break-all text-sm text-white/50">
                  {project.repositorio}
                </p>

                <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-white/40">Branch</span>
                    <span className="max-w-[65%] truncate text-white/80">
                      {project.branch}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-white/40">Porta externa</span>
                    <span className="font-medium text-[#D2FB41]">
                      {project.portaExterna}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/projects/${project.id}`}
                  className="mt-5 flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 text-sm font-medium text-white/70 transition-colors hover:border-[#D2FB41]/40 hover:text-[#D2FB41]"
                >
                  Ver detalhes
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
