import { Link } from "@tanstack/react-router";

/**
 * @description Navigation bar with links to all test pages.
 * Navigating away from a page unmounts its query observers — watch the
 * cache inspector and event log to see what happens.
 */
export function NavBar() {
  return (
    <nav className="flex items-center gap-4 border-b border-zinc-700 bg-zinc-900 px-6 py-3">
      <span className="text-sm font-bold text-white">
        Convex × TanStack Query Cache Test
      </span>
      <div className="flex gap-2">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/channel" search={{ name: "general" }}>
          #general
        </NavLink>
        <NavLink to="/channel" search={{ name: "random" }}>
          #random
        </NavLink>
        <NavLink to="/counter">Counter</NavLink>
        <NavLink to="/typesafety">Typesafety Lab</NavLink>
        <NavLink to="/empty">Empty Page</NavLink>
      </div>
    </nav>
  );
}

function NavLink({
  to,
  search,
  children,
}: {
  to: string;
  search?: Record<string, string>;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      search={search}
      className="rounded bg-zinc-800 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-700 hover:text-white [&.active]:bg-blue-600 [&.active]:text-white"
    >
      {children}
    </Link>
  );
}
