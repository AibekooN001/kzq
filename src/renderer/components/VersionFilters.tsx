import { FC, ChangeEvent } from 'react';
import { VersionFilter, VersionChannel, VersionSource } from '../../types/version.types.js';

interface VersionFiltersProps {
  filter: VersionFilter;
  onChange: (filter: Partial<VersionFilter>) => void;
}

const channelOptions: { value: VersionChannel; label: string }[] = [
  { value: 'release', label: 'Release' },
  { value: 'snapshot', label: 'Snapshot' },
  { value: 'old_beta', label: 'Old Beta' },
  { value: 'old_alpha', label: 'Old Alpha' },
  { value: 'custom', label: 'Custom' }
];

const sourceOptions: { value: VersionSource; label: string }[] = [
  { value: 'official', label: 'Official' },
  { value: 'community', label: 'Community' },
  { value: 'custom', label: 'Custom' }
];

export const VersionFilters: FC<VersionFiltersProps> = ({ filter, onChange }) => {
  const toggleChannel = (channel: VersionChannel) => {
    const current = filter.channels || [];
    const exists = current.includes(channel);
    const next = exists ? current.filter(c => c !== channel) : [...current, channel];
    onChange({ channels: next.length > 0 ? next : undefined });
  };

  const toggleSource = (source: VersionSource) => {
    const current = filter.sources || [];
    const exists = current.includes(source);
    const next = exists ? current.filter(s => s !== source) : [...current, source];
    onChange({ sources: next.length > 0 ? next : undefined });
  };

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    onChange({ searchQuery: value.length > 0 ? value : undefined });
  };

  const handleInstalledOnlyChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange({ installedOnly: event.target.checked ? true : undefined });
  };

  return (
    <div className="filters">
      <div className="filter-group">
        <label htmlFor="search">Search</label>
        <input
          id="search"
          type="text"
          placeholder="Search versions..."
          value={filter.searchQuery ?? ''}
          onChange={handleSearchChange}
        />
      </div>

      <div className="filter-group">
        <span className="filter-label">Channels</span>
        <div className="filter-options">
          {channelOptions.map(option => (
            <label key={option.value}
              className={`filter-option${filter.channels?.includes(option.value) ? ' active' : ''}`}
            >
              <input
                type="checkbox"
                checked={filter.channels?.includes(option.value) ?? false}
                onChange={() => toggleChannel(option.value)}
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <span className="filter-label">Sources</span>
        <div className="filter-options">
          {sourceOptions.map(option => (
            <label key={option.value}
              className={`filter-option${filter.sources?.includes(option.value) ? ' active' : ''}`}
            >
              <input
                type="checkbox"
                checked={filter.sources?.includes(option.value) ?? false}
                onChange={() => toggleSource(option.value)}
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      <label className="filter-option">
        <input
          type="checkbox"
          checked={filter.installedOnly ?? false}
          onChange={handleInstalledOnlyChange}
        />
        Installed only
      </label>
    </div>
  );
};
