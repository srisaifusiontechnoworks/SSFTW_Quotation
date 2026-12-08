import { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Edit2, X } from 'lucide-react';

export default function TaxSettingsPage() {
  const [taxes, setTaxes] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    country: 'India',
    taxName: '',
    taxPercentage: '',
    taxType: 'CGST',
    applicability: 'intra_state',
    status: 'active',
  });

  const load = async () => {
    const res = await api.get('/taxes');
    setTaxes(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm({
      country: 'India',
      taxName: '',
      taxPercentage: '',
      taxType: 'CGST',
      applicability: 'intra_state',
      status: 'active',
    });
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setForm({
      country: t.country,
      taxName: t.taxName,
      taxPercentage: t.taxPercentage,
      taxType: t.taxType,
      applicability: t.applicability,
      status: t.status,
    });
    setEditingId(t._id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) await api.put(`/taxes/${editingId}`, form);
    else await api.post('/taxes', form);
    setModalOpen(false);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Tax Settings</h1>
          <p className="text-sm text-neutral-500">
            Configure country-specific tax rules (India CGST/SGST/IGST, Singapore GST, UAE VAT)
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 text-yellow-400 rounded-md text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Tax Rule
        </button>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b">
            <tr>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Tax Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Applicability</th>
              <th className="px-4 py-3 text-right">Rate (%)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {taxes.map((t) => (
              <tr key={t._id}>
                <td className="px-4 py-3 font-semibold">{t.country}</td>
                <td className="px-4 py-3">{t.taxName}</td>
                <td className="px-4 py-3">{t.taxType}</td>
                <td className="px-4 py-3 text-xs uppercase text-neutral-600">{t.applicability}</td>
                <td className="px-4 py-3 text-right font-semibold">{t.taxPercentage}%</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                      t.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(t)} className="text-neutral-600 hover:text-black">
                    <Edit2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 bg-neutral-950 text-white flex justify-between items-center">
              <h2 className="font-bold">{editingId ? 'Edit Tax Rule' : 'Add Tax Rule'}</h2>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Country *</label>
                <input
                  required
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full px-3 py-2 border rounded text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Tax Name *</label>
                  <input
                    required
                    value={form.taxName}
                    onChange={(e) => setForm({ ...form, taxName: e.target.value })}
                    className="w-full px-3 py-2 border rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Rate (%) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.taxPercentage}
                    onChange={(e) => setForm({ ...form, taxPercentage: e.target.value })}
                    className="w-full px-3 py-2 border rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Tax Type *</label>
                  <select
                    value={form.taxType}
                    onChange={(e) => setForm({ ...form, taxType: e.target.value })}
                    className="w-full px-3 py-2 border rounded text-sm"
                  >
                    <option value="CGST">CGST</option>
                    <option value="SGST">SGST</option>
                    <option value="IGST">IGST</option>
                    <option value="GST">GST</option>
                    <option value="VAT">VAT</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase mb-1">Applicability</label>
                  <select
                    value={form.applicability}
                    onChange={(e) => setForm({ ...form, applicability: e.target.value })}
                    className="w-full px-3 py-2 border rounded text-sm"
                  >
                    <option value="intra_state">Intra-State</option>
                    <option value="inter_state">Inter-State</option>
                    <option value="all">All</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 border rounded text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border rounded text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
