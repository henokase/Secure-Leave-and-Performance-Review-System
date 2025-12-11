import React from 'react';
import Modal from '../../Modal';
import type { LogEntry } from '../../../services/adminLog.service';

interface LogDetailModalProps {
  entry: LogEntry | null;
  isOpen: boolean;
  onClose: () => void;
}

const LogDetailModal: React.FC<LogDetailModalProps> = ({ entry, isOpen, onClose }) => {
  const formattedJson = entry ? JSON.stringify(entry, null, 2) : '';

  const handleCopy = async () => {
    if (!formattedJson) return;
    try {
      await navigator.clipboard.writeText(formattedJson);
    } catch {
      // ignore
    }
  };

  return (
    <Modal
      isOpen={isOpen && !!entry}
      onClose={onClose}
      title={entry ? `Log: ${entry.level} @ ${entry.timestamp}` : 'Log Details'}
      size="xl"
    >
      {entry && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Timestamp</p>
              <p className="text-sm font-medium text-gray-900">
                {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : '-'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Level</p>
              <p className="text-sm font-medium text-gray-900">{entry.level}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-1">Message</p>
            <p className="text-sm text-gray-900 break-words">{entry.message}</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Full Entry (JSON)</p>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs text-indigo-600 hover:text-indigo-800"
              >
                Copy JSON
              </button>
            </div>
            <pre className="bg-gray-900 text-gray-100 text-xs rounded-lg p-3 max-h-80 overflow-auto whitespace-pre-wrap break-all">
              {formattedJson}
            </pre>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default LogDetailModal;
