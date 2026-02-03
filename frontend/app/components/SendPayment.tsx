'use client';

import { useState } from 'react';
import { useAccount, useWriteContract } from 'wagmi';
import { parseUnits, stringToHex } from 'viem';
import toast from 'react-hot-toast';

const STABLECOIN_ADDRESS = process.env.NEXT_PUBLIC_STABLECOIN_ADDRESS as `0x${string}`;
const TIP20_ABI = [
  {
    name: 'transferWithMemo',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'memo', type: 'bytes32' },
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    name: 'transfer',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ type: 'bool' }],
    stateMutability: 'nonpayable',
  },
] as const;

export default function SendPayment() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const { address } = useAccount();
  const { writeContract, isPending, error } = useWriteContract();

  const handleSend = () => {
    if (!address || !recipient || !amount) return toast.error('Missing fields');

    const amountUnits = parseUnits(amount, 18);  // 6 decimals

    try {
      if (memo) {
        const memoBytes = stringToHex(memo.slice(0, 31), { size: 32 });
        writeContract(
          {
            address: STABLECOIN_ADDRESS,
            abi: TIP20_ABI,
            functionName: 'transferWithMemo',
            args: [recipient, amountUnits, memoBytes],
          },
          {
            onSuccess: (hash) => toast.success(`Tx sent: ${hash}`),
            onError: (err) => toast.error(`Error: ${err.message}`),
          },
        );
      } else {
        writeContract(
          {
            address: STABLECOIN_ADDRESS,
            abi: TIP20_ABI,
            functionName: 'transfer',
            args: [recipient, amountUnits],
          },
          {
            onSuccess: (hash) => toast.success(`Tx sent: ${hash}`),
            onError: (err) => toast.error(`Error: ${err.message}`),
          },
        );
      }
    } catch (err) {
      toast.error('Transaction failed');
    }
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-indigo-200/80">Transfer</p>
          <h2 className="text-2xl font-semibold text-white">Send pathUSD</h2>
          <p className="text-sm text-slate-200/80">Add an optional memo for richer payment context.</p>
        </div>
        <span className="pill bg-indigo-500/20 text-indigo-100">Stablecoin</span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span className="field-label">Recipient</span>
          <input
            type="text"
            placeholder="0x123...destination"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="field-input"
          />
        </label>
        <label className="field">
          <span className="field-label">Amount</span>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="field-input"
          />
        </label>
        <label className="field sm:col-span-2">
          <span className="field-label">Memo (optional)</span>
          <input
            type="text"
            placeholder="Thanks for dinner!"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="field-input"
          />
        </label>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="text-xs text-slate-200/70">
          <p>Transfers execute on Tempo Testnet.</p>
          <p>Amount uses 6 decimal places.</p>
        </div>
        <button
          onClick={handleSend}
          disabled={isPending}
          className="cta-button disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Sending...' : 'Send Payment'}
        </button>
      </div>

      {error && <p className="pt-3 text-sm text-rose-300">Error: {error.message}</p>}
    </div>
  );
}
