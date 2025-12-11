import React, { useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { adminLogService, type LogEntry } from '../../../services/adminLog.service';
import LogsTable from './LogsTable';

interface LogSearchFormProps {
  onSelectEntry: (entry: LogEntry) => void;
}

const LogSearchForm: React.FC<LogSearchFormProps> = ({ onSelectEntry }) => {
  const [keywords, setKeywords] = useState('');
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (params?: { page?: number; limit?: number }) => {
    if (!keywords.trim()) return;
    setIsLoading(true);
    setError(null);

    const nextPage = params?.page ?? page;
    const nextLimit = params?.limit ?? limit;

    const response = await adminLogService.searchLogs({ keywords: keywords.trim(), page: nextPage, limit: nextLimit });
    if (response.status === 'success') {
      const data: any = response.data;
      const pagination = data.pagination || data;
      setEntries(data.entries || data.logs || []);
      setPage(pagination.page ?? nextPage);
      setLimit(pagination.limit ?? nextLimit);
      setTotalPages(pagination.pages ?? 1);
    } else {
      setError(response.message || 'Failed to search logs');
    }

    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    void search({ page: 1 });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage === page) return;
    void search({ page: newPage });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Search logs by keyword, user, route, etc."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
        >
          Search
        </button>
      </form>

      <LogsTable
        entries={entries}
        isLoading={isLoading}
        error={error}
        page={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        onSelectEntry={onSelectEntry}
      />
    </div>
  );
};

export default LogSearchForm;
