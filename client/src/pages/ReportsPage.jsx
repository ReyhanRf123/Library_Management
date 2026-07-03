import { useState, useEffect, useCallback } from 'react';
import { FiDownload, FiFilter, FiBook, FiCheckCircle } from 'react-icons/fi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Table, Pagination } from '../components/ui/Table';
import { reportService } from '../services/dashboardService';
import { useToast } from '../context/ToastContext';
import { formatDate, formatRupiah } from '../utils/dateUtils';

const TABS = [
  { key: 'borrow', label: 'Borrow Report', icon: <FiBook size={15} /> },
  { key: 'return', label: 'Return Report', icon: <FiCheckCircle size={15} /> },
];

export default function ReportsPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('borrow');
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = activeTab === 'borrow'
        ? await reportService.getBorrowReport(params)
        : await reportService.getReturnReport(params);

      setData(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to fetch report');
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, startDate, endDate]);

  useEffect(() => { fetchReport(); }, [fetchReport]);
  useEffect(() => { setPage(1); }, [activeTab, startDate, endDate]);

  const handleClearFilter = () => {
    setStartDate('');
    setEndDate('');
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      // Ambil SEMUA data sesuai filter aktif (bukan cuma 1 halaman)
      const params = { page: 1, limit: 10000 };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = activeTab === 'borrow'
        ? await reportService.getBorrowReport(params)
        : await reportService.getReturnReport(params);

      const rows = res.data.data;
      if (rows.length === 0) {
        toast.error('No data to export');
        return;
      }

      const doc = new jsPDF();
      const title = activeTab === 'borrow' ? 'Borrow Report' : 'Return Report';

      doc.setFontSize(14);
      doc.text('Faculty of Science and Technology Library', 14, 15);
      doc.setFontSize(11);
      doc.text(title, 14, 22);
      doc.setFontSize(9);
      const rangeText = startDate || endDate
        ? `Period: ${startDate ? formatDate(startDate) : '...'} - ${endDate ? formatDate(endDate) : '...'}`
        : 'Period: All time';
      doc.text(rangeText, 14, 28);
      doc.text(`Generated: ${new Date().toLocaleString('id-ID')}`, 14, 33);

      const head = activeTab === 'borrow'
        ? [['No', 'Member', 'Student ID', 'Book', 'Borrow Date', 'Due Date', 'Status']]
        : [['No', 'Member', 'Student ID', 'Book', 'Borrow Date', 'Return Date', 'Fine']];

      const body = rows.map((row, idx) => {
        if (activeTab === 'borrow') {
          const overdue = new Date() > new Date(row.dueDate);
          return [
            idx + 1,
            row.member?.name || '-',
            row.member?.studentId || '-',
            row.book?.title || '-',
            formatDate(row.borrowDate),
            formatDate(row.dueDate),
            overdue ? 'Overdue' : 'Active',
          ];
        }
        return [
          idx + 1,
          row.member?.name || '-',
          row.member?.studentId || '-',
          row.book?.title || '-',
          formatDate(row.borrowDate),
          formatDate(row.returnDate),
          row.fine > 0 ? formatRupiah(row.fine) : '-',
        ];
      });

      autoTable(doc, {
        startY: 38,
        head,
        body,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [37, 99, 235] },
      });

      const fileName = `${activeTab}-report-${new Date().toISOString().slice(0, 10)}.pdf`;
      doc.save(fileName);
      toast.success('Report exported successfully');
    } catch (err) {
      toast.error('Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  const borrowColumns = [
    {
      key: 'no',
      label: 'No',
      width: '50px',
      render: (_, idx) => (pagination ? (pagination.page - 1) * pagination.limit + idx + 1 : idx + 1),
    },
    {
      key: 'member',
      label: 'Member',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.member?.name}</p>
          <p className="text-xs text-secondary-500">{row.member?.studentId} · {row.member?.department}</p>
        </div>
      ),
    },
    {
      key: 'book',
      label: 'Book',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.book?.title}</p>
          <p className="text-xs text-secondary-500">{row.book?.author}</p>
        </div>
      ),
    },
    { key: 'borrowDate', label: 'Borrow Date', render: (row) => formatDate(row.borrowDate) },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (row) => (
        <span className={new Date() > new Date(row.dueDate) ? 'text-red-600 font-medium' : ''}>
          {formatDate(row.dueDate)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const overdue = new Date() > new Date(row.dueDate);
        return overdue
          ? <span className="badge-overdue">Overdue</span>
          : <span className="badge-borrowed">Active</span>;
      },
    },
  ];

  const returnColumns = [
    {
      key: 'no',
      label: 'No',
      width: '50px',
      render: (_, idx) => (pagination ? (pagination.page - 1) * pagination.limit + idx + 1 : idx + 1),
    },
    {
      key: 'member',
      label: 'Member',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.member?.name}</p>
          <p className="text-xs text-secondary-500">{row.member?.studentId} · {row.member?.department}</p>
        </div>
      ),
    },
    {
      key: 'book',
      label: 'Book',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.book?.title}</p>
          <p className="text-xs text-secondary-500">{row.book?.author}</p>
        </div>
      ),
    },
    { key: 'borrowDate', label: 'Borrow Date', render: (row) => formatDate(row.borrowDate) },
    { key: 'returnDate', label: 'Return Date', render: (row) => formatDate(row.returnDate) },
    {
      key: 'fine',
      label: 'Fine',
      render: (row) => (
        <span className={row.fine > 0 ? 'text-red-600 font-semibold' : 'text-secondary-500'}>
          {row.fine > 0 ? formatRupiah(row.fine) : '—'}
        </span>
      ),
    },
    { key: 'status', label: 'Status', render: () => <span className="badge-returned">Returned</span> },
  ];

  const columnsWithIndex = (columns) =>
    columns.map((col) =>
      col.key === 'no'
        ? { ...col, render: (row) => data.indexOf(row) + 1 + (pagination ? (pagination.page - 1) * pagination.limit : 0) }
        : col
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-secondary-800">Reports</h2>
          <p className="text-sm text-secondary-500">View borrow and return transaction history</p>
        </div>
        <button onClick={handleExportPDF} disabled={exporting} className="btn-secondary flex items-center gap-2">
          <FiDownload size={16} /> {exporting ? 'Exporting...' : 'Export PDF'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div
          className={`card cursor-pointer border-2 transition-all ${activeTab === 'borrow' ? 'border-primary-500 bg-primary-50' : 'border-secondary-200 hover:border-secondary-300'}`}
          onClick={() => setActiveTab('borrow')}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${activeTab === 'borrow' ? 'bg-primary-600' : 'bg-secondary-100'}`}>
              <FiBook size={18} className={activeTab === 'borrow' ? 'text-white' : 'text-secondary-500'} />
            </div>
            <div>
              <p className="text-sm font-medium text-secondary-700">Borrow Report</p>
              <p className="text-xs text-secondary-500">Active borrowings</p>
            </div>
          </div>
        </div>

        <div
          className={`card cursor-pointer border-2 transition-all ${activeTab === 'return' ? 'border-accent-500 bg-accent-50' : 'border-secondary-200 hover:border-secondary-300'}`}
          onClick={() => setActiveTab('return')}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${activeTab === 'return' ? 'bg-accent-500' : 'bg-secondary-100'}`}>
              <FiCheckCircle size={18} className={activeTab === 'return' ? 'text-white' : 'text-secondary-500'} />
            </div>
            <div>
              <p className="text-sm font-medium text-secondary-700">Return Report</p>
              <p className="text-xs text-secondary-500">Completed returns</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-4 pt-4 border-b border-secondary-200">
          <div className="flex items-center justify-between flex-wrap gap-3 pb-3">
            <div className="flex gap-1 bg-secondary-100 rounded-lg p-1">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors
                    ${activeTab === tab.key ? 'bg-white text-secondary-800 shadow-sm' : 'text-secondary-500 hover:text-secondary-700'}`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <FiFilter size={14} className="text-secondary-400" />
              <input
                type="date"
                className="form-input text-xs py-1.5 w-36"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder="From"
              />
              <span className="text-secondary-400 text-sm">—</span>
              <input
                type="date"
                className="form-input text-xs py-1.5 w-36"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder="To"
              />
              {(startDate || endDate) && (
                <button onClick={handleClearFilter} className="text-xs text-secondary-500 hover:text-secondary-700 underline">
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <Table
          columns={columnsWithIndex(activeTab === 'borrow' ? borrowColumns : returnColumns)}
          data={data}
          loading={loading}
          emptyMessage={`No ${activeTab} records found`}
        />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>
    </div>
  );
}