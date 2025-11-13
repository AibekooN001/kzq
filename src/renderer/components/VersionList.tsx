import { FC } from 'react';
import { VersionListItem } from '../../types/version.types.js';

interface VersionListProps {
  versions: VersionListItem[];
  selectedVersionId: string | null;
  onSelect: (version: VersionListItem) => void;
  latestReleaseId: string | null;
  latestSnapshotId: string | null;
}

const statusLabels: Record<VersionListItem['installState'], string> = {
  not_installed: 'Not installed',
  downloading: 'Downloading',
  installing: 'Installing',
  installed: 'Installed',
  failed: 'Failed'
};

export const VersionList: FC<VersionListProps> = ({
  versions,
  selectedVersionId,
  onSelect,
  latestReleaseId,
  latestSnapshotId
}) => {
  if (versions.length === 0) {
    return <p className="empty">No versions available.</p>;
  }

  return (
    <ul className="version-list">
      {versions.map(version => {
        const isSelected = version.id === selectedVersionId;
        const isLatestRelease = version.id === latestReleaseId;
        const isLatestSnapshot = version.id === latestSnapshotId;

        return (
          <li
            key={version.id}
            className={`version-item${isSelected ? ' selected' : ''}`}
            onClick={() => onSelect(version)}
          >
            <div className="version-item-header">
              <span className="version-name">{version.displayName}</span>
              <span className={`badge badge-${version.channel}`}>{version.channel}</span>
            </div>
            <div className="version-meta">
              <span>{new Date(version.releaseTime || version.time).toLocaleDateString()}</span>
              <span>{statusLabels[version.installState]}</span>
            </div>
            <div className="version-flags">
              {isLatestRelease && <span className="flag">Latest Release</span>}
              {isLatestSnapshot && <span className="flag">Latest Snapshot</span>}
              {version.source === 'custom' && <span className="flag">Custom</span>}
              {version.source === 'community' && <span className="flag">Mirror</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
