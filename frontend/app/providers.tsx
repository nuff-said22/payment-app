'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { injected, walletConnect } from 'wagmi/connectors';
import { tempoTestnet } from '../lib/chains';

// WalletConnect's client stack expects `indexedDB` to exist, even during SSR bundles.
// Provide a minimal stub so server-side evaluation doesn't crash.
if (typeof globalThis.indexedDB === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).indexedDB = {
    cmp: () => 0,
    open: () => ({} as any),
    deleteDatabase: () => ({} as any),
    databases: () => Promise.resolve([]),
  } satisfies IDBFactory;
}

// Include both connectors always for consistent server/client config (avoids mismatch)
const config = createConfig({
  chains: [tempoTestnet],
  connectors: [
    injected({ shimDisconnect: true }),
    walletConnect({ projectId: '8a2651f19c5b2b9fb96b762c615b57eb' }),
  ],
  transports: {
    [tempoTestnet.id]: http(),
  },
  ssr: true,
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config} reconnectOnMount={false}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}