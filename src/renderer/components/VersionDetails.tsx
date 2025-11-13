import { FC } from 'react';
import { VersionListItem, VersionDetails as VersionDetailsType } from '../../types/version.types.js';

interface VersionDetailsProps {
  version: VersionListItem;
  details: VersionDetailsType | null;
  onDownload: (versionId: string) => void;
  onSetDefault: (versionId: string) => void;
  isDefault: boolean;
}

export const VersionDetails: FC<VersionDetailsProps> = ({
  version,
  details,
  onDownload,
  onSetDefault,
  isDefault
}) => {
  const canInstall = version.installState === 'not_installed' || version.installState === 'failed';
  const isInstalling = version.installState === 'downloading' || version.installState === 'installing';

  return (
    <div className="version-details">
      <header className="details-header">
        <h2>{version.displayName}</h2>
        <div className="header-actions">
          {canInstall && (
            <button onClick={() => onDownload(version.id)} className="btn btn-primary">
              Install
            </button>
          )}
          {isInstalling && <span className="status">Installing...</span>}
          {version.installState === 'installed' && (
            <button
              onClick={() => onSetDefault(version.id)}
              className={`btn ${isDefault ? 'btn-success' : 'btn-secondary'}`}
              disabled={isDefault}
            >
              {isDefault ? 'Default Version' : 'Set as Default'}
            </button>
          )}
        </div>
      </header>

      <section className="details-info">
        <div className="info-row">
          <span className="label">Type:</span>
          <span className={`badge badge-${version.channel}`}>{version.channel}</span>
        </div>
        <div className="info-row">
          <span className="label">Source:</span>
          <span>{version.source}</span>
        </div>
        <div className="info-row">
          <span className="label">Release Date:</span>
          <span>{new Date(version.releaseTime).toLocaleString()}</span>
        </div>
        <div className="info-row">
          <span className="label">Status:</span>
          <span className={`status-${version.installState}`}>{version.installState}</span>
        </div>
        {version.sha1 && (
          <div className="info-row">
            <span className="label">SHA1:</span>
            <code>{version.sha1}</code>
          </div>
        )}
      </section>

      {details && (
        <section className="details-extended">
          <h3>Version Information</h3>
          {details.mainClass && (
            <div className="info-row">
              <span className="label">Main Class:</span>
              <code>{details.mainClass}</code>
            </div>
          )}
          {details.minimumLauncherVersion && (
            <div className="info-row">
              <span className="label">Minimum Launcher Version:</span>
              <span>{details.minimumLauncherVersion}</span>
            </div>
          )}
          {details.downloads?.client && (
            <div className="info-row">
              <span className="label">Client Size:</span>
              <span>{(details.downloads.client.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
          )}
          {details.libraries && (
            <div className="info-row">
              <span className="label">Libraries:</span>
              <span>{details.libraries.length} libraries</span>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
