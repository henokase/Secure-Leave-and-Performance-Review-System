import React, { useState } from 'react';
import { adminLogService } from '../../../services/adminLog.service';

const LogDownloadPanel: React.FC = () => {
  const [fileName, setFileName] = useState('combined.log');
  const [contentPreview, setContentPreview] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    if (!fileName.trim()) return;
    setIsLoading(true);
    setError(null);
    setContentPreview('');

    const response = await adminLogService.downloadLogFile(fileName.trim());
    if (response.status === 'success') {
      const data: any = response.data;
      const text = data.content ?? '';
      setContentPreview(text.slice(0, 4000));
    } else {
      setError(response.message || 'Failed to download log file');
    }

    setIsLoading(false);
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-end md:space-x-4 space-y-3 md:space-y-0">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Log file name</label>
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
          <p className="mt-1 text-xs text-gray-500">Default: combined.log</p>
        </div>
        <button
          type="button"
          onClick={() => { void handleDownload(); }}
          disabled={isLoading}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gray-800 hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Downloading…' : 'Download & Preview'}
        </button>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {contentPreview && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Preview (first 4000 characters)</p>
          <pre className="bg-gray-900 text-gray-100 text-xs rounded-lg p-3 max-h-80 overflow-auto whitespace-pre-wrap break-all">
            {contentPreview}
          </pre>
        </div>
      )}
    </div>
  );
};

export default LogDownloadPanel;
