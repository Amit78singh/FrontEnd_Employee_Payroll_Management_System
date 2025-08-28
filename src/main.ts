import 'zone.js';  // Required for Angular
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

// Enable production mode if in production environment
if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
  import('./environments/environment.prod').then(env => {
    if (env.environment.production) {
      // Production optimizations would go here
      console.log('Running in production mode');
    }
  });
}

// Bootstrap the application
bootstrapApplication(AppComponent, appConfig)
  .catch(err => {
    console.error('Error starting the application:', err);
    
    // Show user-friendly error message
    const errorContainer = document.createElement('div');
    errorContainer.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: #f5f5f5;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      font-family: 'Roboto', sans-serif;
      z-index: 10000;
    `;
    
    errorContainer.innerHTML = `
      <div style="
        background: white;
        padding: 32px;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        text-align: center;
        max-width: 400px;
        margin: 20px;
      ">
        <h2 style="color: #f44336; margin-bottom: 16px;">Application Error</h2>
        <p style="color: #666; margin-bottom: 24px; line-height: 1.6;">
          We're sorry, but the application failed to start. 
          Please try refreshing the page or contact support if the problem persists.
        </p>
        <button onclick="window.location.reload()" style="
          background: #3f51b5;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 4px;
          font-size: 14px;
          cursor: pointer;
          font-family: inherit;
        ">
          Reload Page
        </button>
      </div>
    `;
    
    document.body.appendChild(errorContainer);
  });
