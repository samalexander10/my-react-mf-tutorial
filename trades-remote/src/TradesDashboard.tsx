import React, { useEffect, useState } from 'react';

type Trade = {
  id: number;
  symbol: string;
  quantity: number;
  side: 'BUY' | 'SELL';
};

const TradesDashboard: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSide, setFilterSide] = useState<'ALL' | 'BUY' | 'SELL'>('ALL');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrades = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch('http://localhost:8080/trades');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const raw: any[] = await res.json();

        const normalized: Trade[] = raw.map((t) => ({
          id: t.id,
          symbol: t.symbol,
          quantity: t.quantity,
          // backend field is "action", normalize to our "side"
          side: (t.action ?? '').trim().toUpperCase() as 'BUY' | 'SELL',
        }));

        setTrades(normalized);
      } catch (e: any) {
        setError(e.message ?? 'Failed to load trades');
      } finally {
        setLoading(false);
      }
    };

    fetchTrades();
  }, []);

  const visibleTrades =
    filterSide === 'ALL'
      ? trades
      : trades.filter((t) => t.side === filterSide);

  return (
    <div>
      <h2>Trades Dashboard (Remote)</h2>

      <div style={{ marginBottom: '1rem' }}>
        <button onClick={() => setFilterSide('ALL')}>All</button>
        <button onClick={() => setFilterSide('BUY')}>Buy</button>
        <button onClick={() => setFilterSide('SELL')}>Sell</button>
      </div>

      {loading && <p>Loading trades…</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {!loading && !error && visibleTrades.length === 0 && (
        <p>No trades match.</p>
      )}

      {!loading && !error && visibleTrades.length > 0 && (
        <ul>
          {visibleTrades.map((trade) => (
            <li key={trade.id}>
              <strong>{trade.symbol}</strong> – {trade.side}{' '}
              {trade.quantity}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TradesDashboard;
