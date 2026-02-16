import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

export async function bootstrap() {
  try {
    // Create a root element if it doesn't exist
    const rootElement = document.getElementById('angular-remote-root') ||
      document.createElement('div');
    if (!rootElement.id) {
      rootElement.id = 'angular-remote-root';
      document.body.appendChild(rootElement);
    }

    // Bootstrap the Angular app into the created element
    await bootstrapApplication(App, {
      ...appConfig,
      providers: appConfig.providers || []
    });
  } catch (error) {
    console.error('Failed to bootstrap Angular app:', error);
    throw error;
  }
}

const bootstrapDefault = bootstrap;

export default bootstrapDefault;
export { App };

