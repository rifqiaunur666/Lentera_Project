import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CameraVisionSimulator } from './features/camera/CameraVisionSimulator';
import './embed.css';

function EmbeddedFeatures() {
  return <CameraVisionSimulator />;
}

const mount = document.getElementById('feature-root');
if (mount) createRoot(mount).render(<StrictMode><EmbeddedFeatures /></StrictMode>);
