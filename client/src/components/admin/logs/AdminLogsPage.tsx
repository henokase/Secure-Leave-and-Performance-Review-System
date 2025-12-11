import React, { useEffect, useState } from 'react';
import { Tab } from '@headlessui/react';
import { adminLogService, type GetLogsParams, type LogEntry } from '../../../services/adminLog.service';
import LogsFilterBar from './LogsFilterBar';
import LogsTable from './LogsTable';
import LogDetailModal from './LogDetailModal';
import LogSearchForm from './LogSearchForm';
import LogDownloadPanel from './LogDownloadPanel';

const AdminLogsPage: React.FC = () => {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [totalPages, setTotalPages] = useState(1);
  const [level, setLevel] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  const fetchLogs = async (params?: Partial<GetLogsParams>) => {
    setIsLoading(true);
    setError(null);

    const query: GetLogsParams = {
      page,
      limit,
      level: level || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      ...params,
    };

    const response = await adminLogService.getLogs(query);
    if (response.status === 'success') {
      const data: any = response.data;
      const pagination = data.pagination || data;
      setEntries(data.entries || data.logs || []);
      setPage(pagination.page ?? query.page ?? 1);
      setLimit(pagination.limit ?? query.limit ?? 50);
      setTotalPages(pagination.pages ?? 1);
    } else {
      setError(response.message || 'Failed to load logs');
    }

    setIsLoading(false);
  };

  useEffect(() => {
    void fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterApply = () => {
    setPage(1);
    void fetchLogs({ page: 1 });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage === page) return;
    setPage(newPage);
    void fetchLogs({ page: newPage });
  };

  const handlePageSizeChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
    void fetchLogs({ page: 1, limit: newLimit });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Logs</h1>
        <p className="text-gray-600">Browse and search application logs</p>
      </div>

      <Tab.Group>
        <Tab.List className="flex space-x-4 border-b border-gray-200">
          {['Browse', 'Search'].map((tab) => (
            <Tab
              key={tab}
              className={({ selected }) =>
                `px-4 py-2 text-sm font-medium border-b-2 -mb-px focus:outline-none ${
                  selected
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`
              }
            >
              {tab}
            </Tab>
          ))}
        </Tab.List>
        <Tab.Panels className="mt-4 space-y-6">
          <Tab.Panel className="space-y-4">
            <LogsFilterBar
              level={level}
              startDate={startDate}
              endDate={endDate}
              pageSize={limit}
              onLevelChange={setLevel}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              onPageSizeChange={handlePageSizeChange}
              onApplyFilters={handleFilterApply}
            />

            <LogsTable
              entries={entries}
              isLoading={isLoading}
              error={error}
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              onSelectEntry={setSelectedLog}
            />
          </Tab.Panel>
          <Tab.Panel className="space-y-4">
            <LogSearchForm onSelectEntry={setSelectedLog} />
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>

      <LogDownloadPanel />

      <LogDetailModal
        entry={selectedLog}
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
};

export default AdminLogsPage;
