'use client';

import { useEffect, useState } from 'react';

interface Payment {
  _id: string;
  sender: string;
  recipient: string;
  amount: string;
  memo: string;
  timestamp: string;
}

export default function PaymentHistory() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/payment`);
        const data = await res.json();
        const list =
          Array.isArray(data)
            ? data
            : Array.isArray((data as { payments?: Payment[] }).payments)
              ? (data as { payments?: Payment[] }).payments!
              : [];

        setPayments(list);
      } catch (err) {
        setError('Unable to load payment history right now.');
        setPayments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  if (loading) {
    return (
      <div className="card">
        <div className="h-6 w-32 animate-pulse rounded bg-white/10" />
        <div className="mt-4 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-white/5" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-white/5" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-white/5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card text-rose-200">
        <p className="text-lg font-semibold">Payment history unavailable</p>
        <p className="text-sm text-rose-100/90">{error}</p>
      </div>
    );
  }

  const totalVolume = payments.reduce((sum, payment) => sum + Number(payment.amount ?? 0), 0);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.16em] text-indigo-200/80">Activity</p>
          <h2 className="text-2xl font-semibold text-white">Payment History</h2>
          <p className="text-sm text-slate-200/80">Latest pathUSD transfers with human-friendly memos.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-200/80">Total volume</p>
          <p className="text-2xl font-semibold text-emerald-200">
            {totalVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            <span className="ml-1 text-sm text-emerald-100">pathUSD</span>
          </p>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-slate-200">
          <p className="text-lg font-medium">No payments yet</p>
          <p className="text-sm text-slate-200/80">Send your first transfer to see it appear here instantly.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-auto rounded-2xl border border-white/10">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-white/5 text-left text-slate-200 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 font-semibold">Sender</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Memo</th>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {payments.map(payment => (
                <tr key={payment._id} className="hover:bg-white/5">
                  <td className="px-4 py-3 font-medium text-white">{payment.sender}</td>
                  <td className="px-4 py-3 text-emerald-200">{payment.amount}</td>
                  <td className="px-4 py-3 text-slate-200">{payment.memo || '-'}</td>
                  <td className="px-4 py-3 text-slate-200/90">
                    {new Date(payment.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
