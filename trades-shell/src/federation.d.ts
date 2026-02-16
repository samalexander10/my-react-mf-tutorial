import type * as React from 'react';

// trades-shell/src/federation.d.ts
declare module 'tradesRemote/TradesDashboard' {
  const Component: React.ComponentType;
  export default Component;
}

declare module 'angular-remote/AngularApp' {
  const bootstrapDefault: () => Promise<void>;
  export function bootstrap(): Promise<void>;
  export const App: any;
  export default bootstrapDefault;
}
