import React, { useRef, useState } from 'react';

interface SkinUploaderProps {
  profileId?: string;
  onUpload: (filePath: string) => void;
  onCancel: () => void;
}

export default function SkinUploader({ profileId, onUpload, onCancel }: SkinUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    if (file.type !== 'image/png') {
      setError('Only PNG files are supported');
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB limit');
      return false;
    }

    setError(null);
    return true;
  };

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUploadClick = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    const filePath = selectedFile.webkitRelativePath || selectedFile.name;
    onUpload(filePath);
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Upload Custom Skin</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <div
          className={`upload-area ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <p>
            <strong>Drag and drop your PNG skin file here</strong>
          </p>
          <p>or click to browse</p>
          <p style={{ fontSize: '12px', color: '#888' }}>Supported format: PNG (max 10MB)</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".png"
            onChange={handleInputChange}
            style={{ display: 'none' }}
          />
        </div>

        {selectedFile && (
          <div style={{ marginTop: '20px' }}>
            <p>
              <strong>Selected file:</strong> {selectedFile.name}
            </p>
            <p style={{ fontSize: '12px', color: '#aaa' }}>
              Size: {(selectedFile.size / 1024).toFixed(2)} KB
            </p>
            <img
              src={URL.createObjectURL(selectedFile)}
              alt="Skin preview"
              className="skin-preview"
              style={{ marginTop: '12px', maxHeight: '200px' }}
            />
          </div>
        )}

        <div className="form-actions" style={{ marginTop: '20px' }}>
          <button className="btn btn-success" onClick={handleUploadClick} disabled={!selectedFile}>
            Upload Skin
          </button>
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
