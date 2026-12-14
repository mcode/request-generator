import { createRoot } from 'react-dom/client';
import './index.css';
import App from './components/App';
import { SettingsProvider } from './containers/ContextProvider/SettingsProvider';

createRoot(document.getElementById('root')).render(
  <SettingsProvider>
    <App />
  </SettingsProvider>
);
