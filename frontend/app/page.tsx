import WalletConnect from './components/WalletConnect';
import SendPayment from './components/SendPayment';
import PaymentHistory from './components/PaymentHistory';

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-10 space-y-10">
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-900/70 via-slate-900/70 to-slate-950/80 p-10 shadow-2xl">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(120,119,198,0.18),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(52,211,153,0.2),transparent_25%)]" />
          <div className="relative space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm font-medium text-teal-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Instant pathUSD transfers on Tempo Testnet
            </p>
            <h1 className="text-3xl font-semibold leading-tight text-white sm:text-4xl">
              Tempo Payments Hub
            </h1>
            <p className="max-w-2xl text-lg text-slate-200">
              Connect your wallet, send stablecoin with optional memos, and watch transactions land in real time with a refined glassy interface.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <span className="badge">Secure by wagmi + viem</span>
              <span className="badge">Gas-optimized transfers</span>
              <span className="badge">Live history view</span>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <SendPayment />
          <WalletConnect />
        </div>

        <PaymentHistory />
      </div>
    </main>
  );
}
