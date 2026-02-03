'use client';

import { useEffect, useState } from 'react';
import {
  useAccount,
  useBalance,
  useConnect,
  useConnectors,
  useDisconnect,
  useSwitchChain,
  type Connector,
} from 'wagmi';
import { tempoTestnet } from '../../lib/chains';

const STABLECOIN_ADDRESS = process.env.NEXT_PUBLIC_STABLECOIN_ADDRESS as `0x${string}`;
const INJECTED_WALLET_FLAGS: [string, string][] = [
  ['isMetaMask', 'MetaMask'],
  ['isCoinbaseWallet', 'Coinbase Wallet'],
  ['isBraveWallet', 'Brave Wallet'],
  ['isRabby', 'Rabby'],
  ['isOkxWallet', 'OKX Wallet'],
  ['isOKExWallet', 'OKX Wallet'],
  ['isTrust', 'Trust Wallet'],
  ['isTrustWallet', 'Trust Wallet'],
  ['isRainbow', 'Rainbow'],
  ['isPhantom', 'Phantom'],
  ['isFrontier', 'Frontier'],
];

const shorten = (value?: string) =>
  value ? `${value.slice(0, 6)}...${value.slice(-4)}` : '';

// Add hydration flag to force initial client render to match server (disconnected state)
const labelInjectedProvider = (provider: Record<string, unknown>, fallback: string) => {
  const infoName =
    typeof provider?.info === 'object' &&
    provider?.info &&
    'name' in provider.info &&
    typeof provider.info.name === 'string'
      ? provider.info.name
      : '';

  if (infoName) return infoName;

  const flagMatch = INJECTED_WALLET_FLAGS.find(([flag]) => provider?.[flag]);
  if (flagMatch) return flagMatch[1];

  return fallback === 'Injected' ? 'Browser Wallet' : fallback;
};

export default function WalletConnect() {
  const { address, isConnected, chain } = useAccount();
  const { switchChain } = useSwitchChain();
  const { data: balance } = useBalance({ address, token: STABLECOIN_ADDRESS });
  const { connect, status, error } = useConnect();
  const connectors = useConnectors();
  const { disconnect } = useDisconnect();
  const [detectedConnectors, setDetectedConnectors] = useState<
    { connector: Connector; label: string }[]
  >([]);
  const [showWalletChoices, setShowWalletChoices] = useState(false);
  const [hydrated, setHydrated] = useState(false); // New: Hydration flag

  // New: Set hydrated after mount to update to real state post-hydration
  useEffect(() => {
    setHydrated(true);
  }, []);

  // Use effective values that start as disconnected on initial client render
  const effectiveConnected = hydrated ? isConnected : false;
  const effectiveAddress = hydrated ? address : undefined;
  const effectiveChain = hydrated ? chain : undefined;
  const effectiveBalance = hydrated ? balance : undefined;

  useEffect(() => {
    if (effectiveConnected && effectiveChain?.id !== tempoTestnet.id && switchChain) {
      switchChain({ chainId: tempoTestnet.id });
    }
  }, [effectiveConnected, effectiveChain, switchChain]);

  useEffect(() => {
    let cancelled = false;

    const detect = async () => {
      const next: { connector: Connector; label: string }[] = [];
      const seen = new Set<string>();

      const addConnector = (connector: Connector, label: string) => {
        const key = (connector as Connector & { uid?: string }).uid ?? connector.id;
        if (seen.has(key)) return;
        seen.add(key);
        next.push({ connector, label });
      };

      for (const connector of connectors) {
        if (connector.type === 'injected') {
          try {
            const provider = await connector.getProvider();
            if (provider) {
              const label = labelInjectedProvider(provider as Record<string, unknown>, connector.name);
              addConnector(connector, label);
            }
          } catch {
            // Ignore detection errors for providers we cannot reach.
          }
          continue;
        }

        addConnector(connector, connector.name);
      }

      if (!cancelled) setDetectedConnectors(next);
    };

    detect();
    return () => {
      cancelled = true;
    };
  }, [connectors]);

  const browserWallets = detectedConnectors.filter(
    ({ connector }) => connector.type === 'injected',
  );
  const walletConnectFallback = connectors.find(
    (connector: Connector) => connector.id === 'walletConnect',
  );

  const walletOptions = [
    ...browserWallets,
    ...detectedConnectors.filter(({ connector }) => connector.type !== 'injected'),
    ...(!detectedConnectors.some(({ connector }) => connector.id === walletConnectFallback?.id) &&
    walletConnectFallback
      ? [{ connector: walletConnectFallback, label: walletConnectFallback.name }]
      : []),
  ];

  const hasWalletOptions = walletOptions.length > 0;

  const handleConnectClick = () => {
    if (!hasWalletOptions || status === 'pending') return;
    if (walletOptions.length === 1) {
      connect({ connector: walletOptions[0].connector });
      return;
    }
    setShowWalletChoices(true);
  };

  const handleSelectConnector = (connector: Connector) => {
    setShowWalletChoices(false);
    connect({ connector });
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-indigo-200/80">Wallet</p>
          <h2 className="text-2xl font-semibold text-white">Connection</h2>
          <p className="text-sm text-slate-200/80">
            Stay on Tempo Testnet for seamless transfers.
          </p>
        </div>
        <span className="pill bg-emerald-400/15 text-emerald-200">
          {effectiveConnected ? 'Connected' : 'Not connected'}
        </span>
      </div>

      {effectiveConnected ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="info-tile">
              <p className="info-label">Address</p>
              <p className="info-value">{shorten(effectiveAddress)}</p>
            </div>
            <div className="info-tile">
              <p className="info-label">Network</p>
              <p className="info-value">
                {effectiveChain?.name}{' '}
                {effectiveChain?.id !== tempoTestnet.id && (
                  <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-200">
                    Switch required
                  </span>
                )}
              </p>
            </div>
            <div className="info-tile sm:col-span-2">
              <p className="info-label">pathUSD Balance</p>
              <p className="info-value text-emerald-200">
                {effectiveBalance?.formatted ?? '-'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {effectiveChain?.id !== tempoTestnet.id && (
              <button
                onClick={() => switchChain?.({ chainId: tempoTestnet.id })}
                className="cta-button bg-cyan-500/20 text-cyan-100"
              >
                Move to Tempo Testnet
              </button>
            )}
            <button onClick={() => disconnect()} className="pill border border-white/15 text-white">
              Disconnect
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          <button
            className="cta-button w-full justify-center bg-white/5 text-white disabled:cursor-not-allowed disabled:opacity-60"
            onClick={handleConnectClick}
            disabled={!hasWalletOptions || status === 'pending'}
          >
            {status === 'pending'
              ? 'Connecting...'
              : hasWalletOptions
                ? 'Connect wallet'
                : 'No wallet available'}
          </button>
          <p className="text-xs text-slate-200/70">
            Auto-detects browser wallets and always includes WalletConnect as a fallback.
          </p>

          {showWalletChoices && walletOptions.length > 1 && (
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="text-sm text-slate-200/80">Choose a wallet</p>
              <div className="mt-3 space-y-2">
                {walletOptions.map(({ connector, label }) => (
                  <button
                    key={(connector as Connector & { uid?: string }).uid ?? connector.id}
                    onClick={() => handleSelectConnector(connector)}
                    className="flex w-full items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-left text-white transition hover:bg-white/10"
                    disabled={status === 'pending'}
                  >
                    <span>{label}</span>
                    <span className="text-xs text-slate-200/70">
                      {connector.type === 'injected' ? 'Browser' : 'WalletConnect'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!hasWalletOptions && (
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200/80">
              No browser wallet detected. Use WalletConnect to pair a mobile or desktop wallet.
            </div>
          )}
        </div>
      )}

      {error && <p className="pt-4 text-sm text-rose-300">Error: {error.message}</p>}
    </div>
  );
}