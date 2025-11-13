import { FC, useEffect } from 'react';
import { useVersionStore } from './stores/versionStore.js';
import { VersionList } from './components/VersionList.js';
import { VersionDetails } from './components/VersionDetails.js';
import { VersionFilters } from './components/VersionFilters.js';
import './App.css';

export const App: FC = () => {
  const {
    versions,
    selectedVersion,
    versionDetails,
    userSelection,
    filter,
    loading,
    error,
    offline,
    latestRelease,
    latestSnapshot,
    setFilter,
    loadVersions,
    selectVersion,
    refreshManifest,
    downloadVersion,
    setDefaultVersion,
    clearError
  } = useVersionStore();

  useEffect(() => {
    void loadVersions();
  }, [loadVersions]);

  const handleRefresh = async () => {
    await refreshManifest();
  };

  const handleDownload = async (versionId: string) => {
    await downloadVersion(versionId);
  };

  const handleSetDefault = async (versionId: string) => {
    await setDefaultVersion(versionId);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Minecraft Version Manager</h1>
        <div className="header-actions">
          <button onClick={handleRefresh} disabled={loading} className="btn btn-secondary">
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          {offline && <span className="status offline">Offline Mode</span>}
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={clearError} className="btn-close">
            ×
          </button>
        </div>
      )}

      <main className="app-main">
        <aside className="sidebar">
          <section className="filters-section">
            <h3>Filters</h3>
            <VersionFilters filter={filter} onChange={setFilter} />
          </section>

          <section className="list-section">
            <h3>Versions ({versions.length})</h3>
            {loading && <p className="loading">Loading versions...</p>}
            {!loading && (
              <VersionList
                versions={versions}
                selectedVersionId={selectedVersion?.id || null}
                onSelect={selectVersion}
                latestReleaseId={latestRelease}
                latestSnapshotId={latestSnapshot}
              />
            )}
          </section>
        </aside>

        <section className="details-section">
          {selectedVersion ? (
            <VersionDetails
              version={selectedVersion}
              details={versionDetails}
              onDownload={handleDownload}
              onSetDefault={handleSetDefault}
              isDefault={userSelection?.defaultVersion === selectedVersion.id}
            />
          ) : (
            <div className="empty-state">
              <p>Select a version to view details</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
