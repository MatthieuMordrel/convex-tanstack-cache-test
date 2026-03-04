import { Outlet, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { queryClient } from "@/lib/query-client";
import { NavBar } from "@/components/nav-bar";
import { CacheInspector } from "@/components/cache-inspector";
import { EventLog } from "@/components/event-log";

const devtoolsConfig = { position: "bottom-right" as const };
const devtoolsPlugins = [
  {
    name: "Tanstack Router",
    render: <TanStackRouterDevtoolsPanel />,
  },
];

export const Route = createRootRoute({
  component: () => (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
        <NavBar />
        <div className="flex flex-1 gap-4 p-4">
          {/* Main content */}
          <div className="flex-1">
            <Outlet />
          </div>

          {/* Diagnostic sidebar */}
          <div className="w-[36rem] shrink-0 space-y-4">
            <EventLog />
            <CacheInspector />
          </div>
        </div>
      </div>
      <TanStackDevtools config={devtoolsConfig} plugins={devtoolsPlugins} />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  ),
});
