import React, { useEffect, useRef } from 'react';

interface AngularRemoteWrapperProps {
  onError?: (error: Error) => void;
}

const AngularRemoteWrapper: React.FC<AngularRemoteWrapperProps> = ({ onError }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bootstrappedRef = useRef(false);

  useEffect(() => {
    if (bootstrappedRef.current || !containerRef.current) return;

    const bootstrapAngular = async () => {
      try {
        // Dynamically import the bootstrap function from the federated module
        // @ts-ignore
        const mod = await import('angular-remote/AngularApp');
        const bootstrap =
          typeof mod.bootstrap === 'function'
            ? mod.bootstrap
            : typeof mod.default === 'function'
              ? mod.default
              : null;

        if (!bootstrap) {
          throw new Error('Angular remote did not export a bootstrap function');
        }
        
        // Create the app-root element if it doesn't exist
        if (!containerRef.current) return;
        
        const rootElement = document.createElement('app-root');
        rootElement.id = 'angular-remote-root';
        containerRef.current.appendChild(rootElement);

        // Call the bootstrap function
        await bootstrap();
        bootstrappedRef.current = true;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        console.error('Failed to load Angular remote:', err);
        onError?.(err);
      }
    };

    bootstrapAngular();
  }, [onError]);

  return (
    <div
      ref={containerRef}
      style={{
        border: '2px solid blue',
        padding: '1rem',
        margin: '1rem 0',
        borderRadius: '4px'
      }}
    >
      <p>Loading Angular remote...</p>
    </div>
  );
};

export default AngularRemoteWrapper;
