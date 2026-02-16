import React, { Suspense, useEffect, useRef, useState } from 'react';
import './App.css';
import AngularRemoteWrapper from './AngularRemoteWrapper';

const RemoteTradesDashboard = React.lazy(
  // @ts-ignore
  () => import('tradesRemote/TradesDashboard')
);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message?: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: undefined };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message:
        error instanceof Error ? error.message : 'Unknown error in remote',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '1rem', color: 'red' }}>
          <h2>Error loading remote dashboard</h2>
          <p>{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const [angularError, setAngularError] = useState<Error | null>(null);
  const [tradesStatus, setTradesStatus] = useState<'unknown' | 'up' | 'down'>('unknown');
  const [angularStatus, setAngularStatus] = useState<'unknown' | 'up' | 'down'>('unknown');
  const [tradesKey, setTradesKey] = useState(() => Date.now());
  const [angularKey, setAngularKey] = useState(() => Date.now() + 1);
  const statusRef = useRef({ trades: 'unknown', angular: 'unknown' });
  const wsRef = useRef<WebSocket | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    const connect = () => {
      if (!isMounted) return;

      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const host = window.location.hostname || 'localhost';
      const wsUrl = `${protocol}://${host}:7001`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          const applyStatus = (name: string, status: 'up' | 'down' | 'unknown') => {
            if (name === 'trades-remote') {
              const prev = statusRef.current.trades;
              statusRef.current.trades = status;
              setTradesStatus(status);
              if (status === 'up' && prev !== 'up') {
                setTradesKey((prevKey) => prevKey + 1);
              }
            }

            if (name === 'angular-remote') {
              const prev = statusRef.current.angular;
              statusRef.current.angular = status;
              setAngularStatus(status);
              if (status === 'down') {
                setAngularError(new Error('Angular remote is down'));
              }
              if (status === 'up' && prev !== 'up') {
                setAngularError(null);
                setAngularKey((prevKey) => prevKey + 1);
              }
            }
          };

          if (message.type === 'remote-status-snapshot') {
            message.remotes?.forEach((remote: { name: string; status: 'up' | 'down' | 'unknown' }) => {
              applyStatus(remote.name, remote.status);
            });
            return;
          }

          if (message.type === 'remote-status') {
            applyStatus(message.name, message.status);
          }
        } catch (error) {
          console.error('WS message parse failed:', error);
        }
      };

      ws.onclose = () => {
        if (!isMounted) return;
        if (retryTimerRef.current) {
          window.clearTimeout(retryTimerRef.current);
        }
        retryTimerRef.current = window.setTimeout(connect, 1500);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      isMounted = false;
      if (retryTimerRef.current) {
        window.clearTimeout(retryTimerRef.current);
      }
      wsRef.current?.close();
    };
  }, []);

  return (
    <div style={{ padding: '1rem' }}>
      <h1>Trades Shell (Host)</h1>
      <p>
        The dashboard below is loaded from the remote Vite app via Module
        Federation.
      </p>
      {tradesStatus === 'down' ? (
        <div style={{ padding: '1rem', color: 'red' }}>
          <h2>Trades remote is down</h2>
          <p>Waiting for remote to come back online…</p>
        </div>
      ) : (
        <ErrorBoundary key={`trades-${tradesKey}`}>
          <Suspense fallback={<p>Loading remote dashboard…</p>}>
            <RemoteTradesDashboard />
          </Suspense>
        </ErrorBoundary>
      )}

      <hr />
      <h2>Angular Remote</h2>
      <p>
        Below is the Angular remote app loaded via Module Federation with webpack.
      </p>
      {angularError || angularStatus === 'down' ? (
        <div style={{ padding: '1rem', color: 'red' }}>
          <h3>Error loading Angular app</h3>
          <p>{angularError?.message ?? 'Angular remote is down'}</p>
        </div>
      ) : (
        <AngularRemoteWrapper key={`angular-${angularKey}`} onError={setAngularError} />
      )}
    </div>
  );
}

export default App;