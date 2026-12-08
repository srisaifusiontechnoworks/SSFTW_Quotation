import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FilePlus2, FileText, CheckCircle2, Clock, Calendar } from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    drafts: 0,
    finalized: 0,
    recentQuotations: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/quotations/dashboard-stats')
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Total Quotations', value: stats.total, icon: FileText, accent: 'border-neutral-900' },
    { label: 'This Month', value: stats.thisMonth, icon: Calendar, accent: 'border-yellow-400' },
    { label: 'Draft Quotations', value: stats.drafts, icon: Clock, accent: 'border-neutral-400' },
    {
      label: 'Finalized Quotations',
      value: stats.finalized,
      icon: CheckCircle2,
      accent: 'border-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="text-sm text-neutral-500">
            Overview of quotation activity and quick actions
          </p>
        </div>
        <Link
          to="/quotations/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-950 text-yellow-400 hover:bg-neutral-800 rounded-md text-sm font-semibold transition-colors"
        >
          <FilePlus2 className="w-4 h-4" />
          Create Quotation
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`bg-white p-5 rounded-lg border border-neutral-200 border-l-4 ${c.accent} shadow-xs`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  {c.label}
                </span>
                <Icon className="w-4 h-4 text-neutral-400" />
              </div>
              <div className="mt-2 text-3xl font-bold text-neutral-900">
                {loading ? '—' : c.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="font-semibold text-neutral-900">Recent Quotations</h2>
          <Link to="/quotations" className="text-xs font-semibold text-neutral-700 hover:underline">
            View All →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3">Quotation ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3 text-right">Total Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {stats.recentQuotations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                    No quotations yet. Click "Create Quotation" to get started.
                  </td>
                </tr>
              ) : (
                stats.recentQuotations.map((q) => (
                  <tr key={q._id} className="hover:bg-neutral-50">
                    <td className="px-6 py-3 font-semibold text-neutral-900">
                      {q.quotationId || 'DRAFT'}
                    </td>
                    <td className="px-6 py-3">{q.customerSnapshot?.companyName}</td>
                    <td className="px-6 py-3 text-neutral-500">
                      {new Date(q.quotationDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-3 text-right font-medium">
                      ₹ {Number(q.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                          q.status === 'finalized'
                            ? 'bg-emerald-100 text-emerald-800'
                            : q.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {q.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Link
                        to={q.status === 'draft' ? `/quotations/${q._id}/edit` : `/quotations/${q._id}`}
                        className="text-xs font-semibold text-neutral-900 hover:text-yellow-600"
                      >
                        {q.status === 'draft' ? 'Edit Draft' : 'View'}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
