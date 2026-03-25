import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AgentMarketplace } from "./pages/AgentMarketplace";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AgentMarketplace />
    </QueryClientProvider>
  );
}
