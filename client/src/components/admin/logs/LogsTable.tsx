import React from 'react';
import type { LogEntry } from '../../../services/adminLog.service';

interface LogsTableProps {
  entries: LogEntry[];
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSelectEntry: (entry: LogEntry) => void;
}

const levelColorClasses: Record<string, string> = {
  error: 'bg-red-100 text-red-800',
  warn: 'bg-amber-100 text-amber-800',
  info: 'bg-blue-100 text-blue-800',
  debug: 'bg-gray-100 text-gray-800',
  http: 'bg-emerald-100 text-emerald-800',
};

const LogsTable: React.FC<LogsTableProps> = ({
  entries,
  isLoading,
  error,
  page,
  totalPages,
  onPageChange,
  onSelectEntry,
}) => {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Log Entries</h3>
        <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
      </div>

      {isLoading && (
        <div className="p-6 text-center text-gray-500 text-sm">Loading logs...</div>
      )}

      {error && !isLoading && (
        <div className="p-6 text-center text-red-600 text-sm">{error}</div>
      )}

      {!isLoading && !error && entries.length === 0 && (
        <div className="p-6 text-center text-gray-500 text-sm">No log entries found.</div>
      )}

      {!isLoading && !error && entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User / Meta</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {entries.map((entry, idx) => {
                const metaUser = (entry.meta as any)?.userId || (entry.meta as any)?.username || '-';
                const metaPath = (entry.meta as any)?.route || (entry.meta as any)?.path || '';
                const levelKey = String(entry.level || '').toLowerCase();
                const pillClass = levelColorClasses[levelKey] || 'bg-gray-100 text-gray-800';

                return (
                  <tr
                    key={idx}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => onSelectEntry(entry)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${pillClass}`}>
                        {entry.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 max-w-xl truncate">
                      {entry.message}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-col">
                        <span>User: {metaUser}</span>
                        {metaPath && <span className="text-xs text-gray-400">{metaPath}</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page <= 1}
          >
            Previous
          </button>
          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1 text-sm rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page >= totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default LogsTable;
