import { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Search, Edit2, Eye, X } from 'lucide-react';

const emptyCustomer = {
  companyName: '',
  address: '',
  city: '',
  state: '',
  country: 'India',
  postalCode: '',
  gstin: '',
  contactNumber: '',
  contacts: [{ name: '', phone: '', email: '' }],
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [historyModal, setHistoryModal] = useState(null);
  const [form, setForm] = useState(emptyCustomer);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const fetchCustomers = async () => {
    const res = await api.get('/customers', { params: { search: search || undefined } });
    setCustomers(res.data);
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const openAdd = () => {
    setForm(emptyCustomer);
    setEditingId(null);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setForm({
      companyName: c.companyName,
      address: c.address,
      city: c.city,
      state: c.state,
      country: c.country,
      postalCode: c.postalCode,
      gstin: c.gstin || '',
      contactNumber: c.contactNumber || '',
      contacts:
        c.contacts && c.contacts.length > 0
          ? c.contacts.map((ct) => ({ name: ct.name || '', phone: ct.phone || '', email: ct.email || '' }))
          : [{ name: '', phone: c.contactNumber || '', email: '' }],
    });
    setEditingId(c._id);
    setError('');
    setModalOpen(true);
  };

  const viewHistory = async (id) => {
    const res = await api.get(`/customers/${id}`);
    setHistoryModal(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form);
      } else {
        await api.post('/customers', form);
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save customer');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Customers</h1>
          <p className="text-sm text-neutral-500">Manage customer records and quotation history</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-950 text-yellow-400 hover:bg-neutral-800 rounded-md text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search by company name, city, or GSTIN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-white border border-neutral-300 rounded-md text-sm"
        />
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 shadow-xs overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3">Company Name</th>
              <th className="px-4 py-3">City / State</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">GSTIN</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {customers.map((c) => (
              <tr key={c._id} className="hover:bg-neutral-50">
                <td className="px-4 py-3 font-semibold text-neutral-900">{c.companyName}</td>
                <td className="px-4 py-3 text-neutral-600">
                  {c.city}, {c.state}
                </td>
                <td className="px-4 py-3 text-neutral-600">{c.country}</td>
                <td className="px-4 py-3 text-neutral-600">{c.gstin || '—'}</td>
                <td className="px-4 py-3 text-neutral-600">{c.contactNumber || '—'}</td>
                <td className="px-4 py-3 text-right space-x-3">
                  <button
                    onClick={() => viewHistory(c._id)}
                    className="text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    title="View History"
                  >
                    <Eye className="w-4 h-4 inline" />
                  </button>
                  <button
                    onClick={() => openEdit(c)}
                    className="text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    title="Edit"
                  >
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
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-neutral-950 text-white flex items-center justify-between">
              <h2 className="font-bold">{editingId ? 'Edit Customer' : 'Add Customer'}</h2>
              <button onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                  Customer / Company Name *
                </label>
                <input
                  required
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                  Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    State *
                  </label>
                  <input
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    Country *
                  </label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    Postal Code *
                  </label>
                  <input
                    required
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    GSTIN / Tax Reg No *
                  </label>
                  <input
                    required
                    maxLength={15}
                    pattern="^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$"
                    title="15-character GSTIN (e.g. 33AACCK7292H1ZF)"
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    placeholder="33AACCK7292H1ZF"
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm uppercase"
                  />
                </div>
                <div className="md:col-span-2 pt-2 border-t border-neutral-200">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold uppercase text-neutral-600">
                      Contact Persons
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          contacts: [...(form.contacts || []), { name: '', phone: '', email: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-800 hover:text-neutral-950 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Contact Person
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(form.contacts || []).map((ct, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          placeholder="Contact Person Name"
                          value={ct.name}
                          onChange={(e) => {
                            const updated = [...form.contacts];
                            updated[idx] = { ...updated[idx], name: e.target.value };
                            setForm({ ...form, contacts: updated });
                          }}
                          className="sm:col-span-4 px-3 py-2 border border-neutral-300 rounded text-sm"
                        />
                        <input
                          placeholder="Contact Number"
                          value={ct.phone}
                          onChange={(e) => {
                            const updated = [...form.contacts];
                            updated[idx] = { ...updated[idx], phone: e.target.value };
                            setForm({
                              ...form,
                              contacts: updated,
                              contactNumber: idx === 0 ? e.target.value : form.contactNumber,
                            });
                          }}
                          className="sm:col-span-3 px-3 py-2 border border-neutral-300 rounded text-sm"
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          value={ct.email || ''}
                          onChange={(e) => {
                            const updated = [...form.contacts];
                            updated[idx] = { ...updated[idx], email: e.target.value };
                            setForm({ ...form, contacts: updated });
                          }}
                          className="sm:col-span-4 px-3 py-2 border border-neutral-300 rounded text-sm"
                        />
                        {form.contacts.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = form.contacts.filter((_, i) => i !== idx);
                              setForm({ ...form, contacts: updated });
                            }}
                            className="sm:col-span-1 text-neutral-400 hover:text-red-600 flex justify-center cursor-pointer"
                            title="Remove"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 rounded text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold cursor-pointer"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {historyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg">{historyModal.customer.companyName} — History</h3>
              <button onClick={() => setHistoryModal(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {historyModal.quotations.length === 0 ? (
              <p className="text-sm text-neutral-500">No quotations found for this customer.</p>
            ) : (
              <div className="divide-y text-sm max-h-64 overflow-y-auto">
                {historyModal.quotations.map((q) => (
                  <div key={q._id} className="py-2 flex justify-between">
                    <div>
                      <span className="font-semibold">{q.quotationId || 'DRAFT'}</span>
                      <span className="ml-2 text-xs text-neutral-500">
                        {new Date(q.quotationDate).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <div className="font-semibold">
                      ₹ {Number(q.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
