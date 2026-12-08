import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, Edit2, PowerOff, Layers, X, Trash2 } from 'lucide-react';

const emptyProduct = {
  name: '',
  description: '',
  sellingPrice: '',
  drgNumber: '',
  hsnCode: '',
  breakupComponents: [],
  allowIncompleteBreakup: false,
  status: 'active',
};

export default function ProductsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    const res = await api.get('/products', {
      params: { search: search || undefined, status: statusFilter || undefined },
    });
    setProducts(res.data);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, statusFilter]);

  const openAdd = () => {
    setForm(emptyProduct);
    setEditingId(null);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description || '',
      sellingPrice: p.sellingPrice,
      drgNumber: p.drgNumber || '',
      hsnCode: p.hsnCode || '',
      breakupComponents: p.breakupComponents || [],
      allowIncompleteBreakup: p.allowIncompleteBreakup || false,
      status: p.status,
    });
    setEditingId(p._id);
    setError('');
    setModalOpen(true);
  };

  const addBreakupRow = () => {
    setForm((prev) => ({
      ...prev,
      breakupComponents: [
        ...prev.breakupComponents,
        { componentName: '', componentDescription: '', componentPrice: 0 },
      ],
    }));
  };

  const updateBreakupRow = (idx, field, val) => {
    setForm((prev) => {
      const updated = [...prev.breakupComponents];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, breakupComponents: updated };
    });
  };

  const removeBreakupRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      breakupComponents: prev.breakupComponents.filter((_, i) => i !== idx),
    }));
  };

  const breakupSum = form.breakupComponents.reduce(
    (sum, c) => sum + Number(c.componentPrice || 0),
    0
  );
  const sellingPriceNum = Number(form.sellingPrice || 0);
  const breakupDiff = sellingPriceNum - breakupSum;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
      } else {
        await api.post('/products', form);
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this product?')) return;
    await api.delete(`/products/${id}`);
    fetchProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Products Catalogue</h1>
          <p className="text-sm text-neutral-500">
            Manage master products and optional constituent price breakups
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-neutral-950 text-yellow-400 hover:bg-neutral-800 rounded-md text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by product name, DRG No, or HSN Code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-neutral-300 rounded-md text-sm"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-neutral-200 shadow-xs overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
            <tr>
              <th className="px-4 py-3">Product Name</th>
              <th className="px-4 py-3">DRG No</th>
              <th className="px-4 py-3">HSN Code</th>
              <th className="px-4 py-3 text-right">Selling Price</th>
              <th className="px-4 py-3">Breakup</th>
              <th className="px-4 py-3">Status</th>
              {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <div className="font-semibold text-neutral-900">{p.name}</div>
                  {p.description && (
                    <div className="text-xs text-neutral-500 truncate max-w-xs">{p.description}</div>
                  )}
                </td>
                <td className="px-4 py-3 text-neutral-600">{p.drgNumber || '—'}</td>
                <td className="px-4 py-3 text-neutral-600">{p.hsnCode || '—'}</td>
                <td className="px-4 py-3 text-right font-semibold">
                  ₹ {Number(p.sellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-3">
                  {p.breakupComponents?.length > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-yellow-100 text-yellow-900 text-xs font-medium">
                      <Layers className="w-3 h-3" />
                      {p.breakupComponents.length} parts
                    </span>
                  ) : (
                    <span className="text-xs text-neutral-400">None</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                      p.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                {isAdmin && (
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="text-neutral-600 hover:text-neutral-900 cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </button>
                    {p.status === 'active' && (
                      <button
                        onClick={() => handleDeactivate(p._id)}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                        title="Deactivate"
                      >
                        <PowerOff className="w-4 h-4 inline" />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-neutral-950 text-white flex items-center justify-between">
              <h2 className="font-bold text-base">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    DRG Number
                  </label>
                  <input
                    value={form.drgNumber}
                    onChange={(e) => setForm({ ...form, drgNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                    HSN Code
                  </label>
                  <input
                    value={form.hsnCode}
                    onChange={(e) => setForm({ ...form, hsnCode: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                  Product Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
                />
              </div>

              {/* Price Breakup Section */}
              <div className="border-t border-neutral-200 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-neutral-900">
                      Product Price Breakup (Optional)
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Constituent components that make up the selling price. Never added on top of selling price.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addBreakupRow}
                    className="px-3 py-1.5 bg-neutral-900 text-yellow-400 text-xs font-semibold rounded cursor-pointer"
                  >
                    + Add Component
                  </button>
                </div>

                {form.breakupComponents.length > 0 && (
                  <div className="space-y-2 mt-3">
                    {form.breakupComponents.map((c, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          placeholder="Component Name"
                          required
                          value={c.componentName}
                          onChange={(e) => updateBreakupRow(idx, 'componentName', e.target.value)}
                          className="col-span-4 px-2.5 py-1.5 border border-neutral-300 rounded text-xs"
                        />
                        <input
                          placeholder="Description (optional)"
                          value={c.componentDescription}
                          onChange={(e) =>
                            updateBreakupRow(idx, 'componentDescription', e.target.value)
                          }
                          className="col-span-4 px-2.5 py-1.5 border border-neutral-300 rounded text-xs"
                        />
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="Price"
                          required
                          value={c.componentPrice}
                          onChange={(e) => updateBreakupRow(idx, 'componentPrice', e.target.value)}
                          className="col-span-3 px-2.5 py-1.5 border border-neutral-300 rounded text-xs text-right"
                        />
                        <button
                          type="button"
                          onClick={() => removeBreakupRow(idx)}
                          className="col-span-1 text-red-500 hover:text-red-700 flex justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className="font-semibold">
                        Breakup Total: ₹ {breakupSum.toFixed(2)} / ₹ {sellingPriceNum.toFixed(2)}
                      </span>
                      {Math.abs(breakupDiff) > 0.01 && (
                        <span className="text-amber-700 font-semibold">
                          Difference: ₹ {breakupDiff.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {Math.abs(breakupDiff) > 0.01 && (
                      <label className="flex items-center gap-2 text-xs text-neutral-700 mt-1">
                        <input
                          type="checkbox"
                          checked={form.allowIncompleteBreakup}
                          onChange={(e) =>
                            setForm({ ...form, allowIncompleteBreakup: e.target.checked })
                          }
                        />
                        Allow saving incomplete breakup (business rule override)
                      </label>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
