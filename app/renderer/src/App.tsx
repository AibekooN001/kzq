import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [version, setVersion] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVersion = async () => {
      try {
        const response = await window.electronAPI.getAppVersion();
        if (response.success && response.data) {
          setVersion(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch app version:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVersion();
  }, []);

  const handleOpenDocs = async () => {
    await window.electronAPI.openExternal('https://github.com');
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>ORDA Minecraft Launcher</h1>
        {loading ? <p>Loading...</p> : <p className="version">Version {version}</p>}
      </header>
      <main className="app-main">
        <div className="card">
          <h2>Welcome to ORDA Minecraft Launcher</h2>
          <p>
            This is a cross-platform Minecraft launcher built with Electron, React, and TypeScript.
          </p>
          <button onClick={handleOpenDocs} className="button">
            Open Documentation
          </button>
        </div>
        <div className="info">
          <h3>Getting Started</h3>
          <ul>
            <li>The application is running with hot reload enabled</li>
            <li>
              Edit files in <code>app/renderer/src</code> to see changes
            </li>
            <li>
              Main process code is in <code>app/main</code>
            </li>
            <li>
              Shared utilities are in <code>app/shared</code>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;
