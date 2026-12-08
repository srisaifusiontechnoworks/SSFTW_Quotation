import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Plus, Eye, Edit2, Copy, Ban } from 'lucide-react';

export default function QuotationsListPage() {
  const [quotations, setQuotations] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  const load = async () => {
    const res = await api.get('/quotations', {
      params: { search: search || undefined, status: status || undefined },
    });
    setQuotations(res.data);
  };

  useEffect(() => {
    load();
  }, [search, status]);

  const handleDuplicate = async (id) => {
    const res = await api.post(`/quotations/${id}/duplicate`);
    navigate(`/quotations/${res.data._id}/edit`);
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this quotation?')) return;
    await api.post(`/quotations/${id}/cancel`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">All Quotations</h1>
          <p className="text-sm text-neutral-500">Search, filter, and manage quotations</p>
        </div>
        <Link
          to="/quotations/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-950 text-yellow-400 rounded-md text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Create Quotation
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
          <input
            placeholder="Search by Quotation ID (e.g. SSFTW00001) or Customer Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-neutral-300 rounded-md text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 bg-white border border-neutral-300 rounded-md text-sm"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="finalized">Finalized</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b">
            <tr>
              <th className="px-4 py-3">Quotation ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Salesperson</th>
              <th className="px-4 py-3 text-right">Total Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {quotations.map((q) => (
              <tr key={q._id} className="hover:bg-neutral-50">
                <td className="px-4 py-3 font-semibold">{q.quotationId || 'DRAFT'}</td>
                <td className="px-4 py-3">{q.customerSnapshot?.companyName}</td>
                <td className="px-4 py-3 text-neutral-500">
                  {new Date(q.quotationDate).toLocaleDateString('en-IN')}
                </td>
                <td className="px-4 py-3">{q.salespersonSnapshot?.name}</td>
                <td className="px-4 py-3 text-right font-semibold">
                  ₹ {Number(q.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                      q.status === 'finalized'
                        ? 'bg-emerald-100 text-emerald-800'
                        : q.status === 'cancelled'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {q.status}
                  </span>
                  {q.editedAt && (
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      Edited: {new Date(q.editedAt).toLocaleDateString('en-IN')} ({q.editedBy?.name})
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <Link
                    to={`/quotations/${q._id}`}
                    className="text-neutral-600 hover:text-black"
                    title="View"
                  >
                    <Eye className="w-4 h-4 inline" />
                  </Link>
                  {q.status !== 'cancelled' && (
                    <Link
                      to={`/quotations/${q._id}/edit`}
                      className="text-neutral-600 hover:text-black"
                      title={q.status === 'draft' ? 'Edit Draft' : 'Edit Quotation'}
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </Link>
                  )}
                  <button
                    onClick={() => handleDuplicate(q._id)}
                    className="text-neutral-600 hover:text-black cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4 inline" />
                  </button>
                  {q.status !== 'cancelled' && (
                    <button
                      onClick={() => handleCancel(q._id)}
                      className="text-red-500 hover:text-red-700 cursor-pointer"
                      title="Cancel"
                    >
                      <Ban className="w-4 h-4 inline" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
