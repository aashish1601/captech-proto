import * as React from 'react';
import { createRoot } from 'react-dom/client';

import Ofrflw from '../src/webparts/ofrflw/components/Ofrflw';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element not found');
}

const root = createRoot(container);

root.render(
  <React.StrictMode>
    <Ofrflw
      description="Enterprise Offer Management Portal"
      isDarkTheme={false}
      environmentMessage="Local Preview"
      userDisplayName="Aashish"
    />
  </React.StrictMode>
);