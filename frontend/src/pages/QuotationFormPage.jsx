import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Layers, Search, X, Save, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function QuotationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [salespersons, setSalespersons] = useState([]);
  const [taxes, setTaxes] = useState([]);
  const [companyState, setCompanyState] = useState('Tamil Nadu');
  const [quotationStatus, setQuotationStatus] = useState('draft');
  const [nextQuotationId, setNextQuotationId] = useState('');

  const [quotationDate, setQuotationDate] = useState(new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [salespersonId, setSalespersonId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customerSnapshot, setCustomerSnapshot] = useState({
    companyName: '',
    address: '',
    city: '',
    state: 'Tamil Nadu',
    country: 'India',
    postalCode: '',
    gstin: '',
    contactPerson: '',
    contactNumber: '',
    contactEmail: '',
  });
  const [items, setItems] = useState([]);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [breakupModalIdx, setBreakupModalIdx] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/customers'),
      api.get('/products', { params: { status: 'active' } }),
      api.get('/salespersons', { params: { status: 'active' } }),
      api.get('/taxes', { params: { status: 'active' } }),
      api.get('/company-settings'),
      !id ? api.get('/quotations/next-id') : Promise.resolve({ data: null }),
    ]).then(([cRes, pRes, sRes, tRes, csRes, nextIdRes]) => {
      setCustomers(cRes.data);
      setProducts(pRes.data);
      setSalespersons(sRes.data);
      setTaxes(tRes.data);
      if (csRes.data?.state) setCompanyState(csRes.data.state);
      if (!id && csRes.data?.defaultValidityDays) {
        const days = Number(csRes.data.defaultValidityDays);
        setValidUntil(new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
      }
      if (nextIdRes?.data?.nextQuotationId) setNextQuotationId(nextIdRes.data.nextQuotationId);
    });
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/quotations/${id}`).then((res) => {
      const q = res.data;
      setQuotationStatus(q.status || 'draft');
      setQuotationDate(new Date(q.quotationDate).toISOString().slice(0, 10));
      setValidUntil(new Date(q.validUntil).toISOString().slice(0, 10));
      setSalespersonId(q.salespersonId || '');
      setCustomerId(q.customerId || '');
      if (q.customerSnapshot) setCustomerSnapshot(q.customerSnapshot);
      setItems(q.items || []);
    });
  }, [id]);

  const handleSelectCustomer = (cid) => {
    setCustomerId(cid);
    const found = customers.find((c) => c._id === cid);
    if (found) {
      const firstContact = found.contacts?.[0];
      setCustomerSnapshot({
        companyName: found.companyName,
        address: found.address,
        city: found.city,
        state: found.state,
        country: found.country,
        postalCode: found.postalCode,
        gstin: found.gstin || '',
        contactPerson: firstContact?.name || '',
        contactNumber: firstContact?.phone || found.contactNumber || '',
        contactEmail: firstContact?.email || '',
      });
    }
  };

  const selectedCustomerContacts = useMemo(() => {
    const found = customers.find((c) => c._id === customerId);
    return found?.contacts?.filter((ct) => ct.name || ct.phone) || [];
  }, [customers, customerId]);

  // Live tax calculation matching backend logic
  const applicableTaxes = useMemo(() => {
    const country = (customerSnapshot.country || 'India').trim().toLowerCase();
    if (country === 'india') {
      const isIntra =
        (customerSnapshot.state || '').trim().toLowerCase() === companyState.trim().toLowerCase();
      const app = isIntra ? 'intra_state' : 'inter_state';
      return taxes.filter(
        (t) => t.country.toLowerCase() === 'india' && t.applicability === app
      );
    }
    return taxes.filter((t) => t.country.toLowerCase() === country);
  }, [taxes, customerSnapshot.country, customerSnapshot.state, companyState]);

  const totalTaxRate = applicableTaxes.reduce((s, t) => s + Number(t.taxPercentage || 0), 0);
  const taxLabel =
    applicableTaxes.length > 0
      ? customerSnapshot.country?.toLowerCase() === 'india'
        ? `GST ${totalTaxRate}%`
        : `${applicableTaxes[0].taxName} ${totalTaxRate}%`
      : 'Tax 0%';

  const untaxedAmount = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
        0
      ),
    [items]
  );

  const taxBreakdown = applicableTaxes.map((t) => ({
    ...t,
    taxAmount: Math.round(((untaxedAmount * Number(t.taxPercentage)) / 100 + Number.EPSILON) * 100) / 100,
  }));

  const totalTaxAmount = taxBreakdown.reduce((s, t) => s + t.taxAmount, 0);
  const finalTotal = untaxedAmount + totalTaxAmount;

  const addProductToQuotation = (p) => {
    setItems((prev) => [
      ...prev,
      {
        productId: p._id,
        productName: p.name,
        description: p.description || p.name,
        drgNumber: p.drgNumber || '',
        hsnCode: p.hsnCode || '',
        quantity: 1,
        unitPrice: Number(p.sellingPrice),
        showBreakup: false,
        breakupComponents: (p.breakupComponents || []).map((b) => ({
          componentName: b.componentName,
          componentDescription: b.componentDescription || '',
          componentPrice: Number(b.componentPrice),
        })),
      },
    ]);
    setProductModalOpen(false);
    setProductSearch('');
  };

  const updateItem = (idx, field, val) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  const saveQuotation = async (finalizeAfter = false) => {
    setError('');
    if (!customerSnapshot.companyName || !salespersonId) {
      setError('Please select/fill Customer and Salesperson.');
      return;
    }
    const gstin = (customerSnapshot.gstin || '').trim().toUpperCase();
    if (!gstin || !GSTIN_REGEX.test(gstin)) {
      setError('Valid 15-character Customer GSTIN is required (e.g. 33AACCK7292H1ZF).');
      return;
    }
    if (items.length === 0) {
      setError('Please add at least one product.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        quotationDate,
        validUntil,
        customerId: customerId || null,
        customerSnapshot,
        salespersonId,
        items,
      };

      let saved;
      if (id && quotationStatus === 'finalized') {
        const res = await api.put(`/quotations/${id}/finalized`, payload);
        saved = res.data;
      } else if (id) {
        const res = await api.put(`/quotations/${id}/draft`, payload);
        saved = res.data;
      } else {
        const res = await api.post('/quotations/draft', payload);
        saved = res.data;
      }

      if (finalizeAfter && quotationStatus !== 'finalized') {
        await api.post(`/quotations/${saved._id}/finalize`);
      }

      navigate(`/quotations/${saved._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save quotation');
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      (p.drgNumber || '').toLowerCase().includes(productSearch.toLowerCase()) ||
      (p.hsnCode || '').toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              {id
                ? quotationStatus === 'finalized'
                  ? 'Edit Finalized Quotation'
                  : 'Edit Quotation Draft'
                : 'Create Quotation'}
            </h1>
            <p className="text-sm text-neutral-500">
              Prepared By: <span className="font-semibold text-neutral-800">{user?.name}</span>
              {!id && nextQuotationId && (
                <span className="ml-4">
                  Next Quotation ID:{' '}
                  <span className="font-mono font-semibold text-neutral-900 bg-yellow-100 px-2 py-0.5 rounded">
                    {nextQuotationId}
                  </span>
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            {quotationStatus === 'finalized' ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => saveQuotation(false)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 text-yellow-400 hover:bg-neutral-800 rounded-md text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveQuotation(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-300 bg-white hover:bg-neutral-50 rounded-md text-sm font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveQuotation(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-950 text-yellow-400 hover:bg-neutral-800 rounded-md text-sm font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Finalize &amp; Preview
                </button>
              </>
            )}
          </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md">
          {error}
        </div>
      )}

      {/* Section A: Quotation Information */}
      <div className="bg-white p-5 rounded-lg border border-neutral-200 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-700 border-b pb-2">
          A. Quotation Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Quotation Date *
            </label>
            <input
              type="date"
              value={quotationDate}
              onChange={(e) => setQuotationDate(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Valid Until *
            </label>
            <input
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Salesperson *
            </label>
            <select
              value={salespersonId}
              onChange={(e) => setSalespersonId(e.target.value)}
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            >
              <option value="">Select Salesperson</option>
              {salespersons.map((sp) => (
                <option key={sp._id} value={sp._id}>
                  {sp.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Prepared By
            </label>
            <input
              disabled
              value={user?.name || ''}
              className="w-full px-3 py-2 border border-neutral-200 bg-neutral-100 rounded text-sm text-neutral-700 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Section B: Customer Information */}
      <div className="bg-white p-5 rounded-lg border border-neutral-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-700">
            B. Customer Information
          </h2>
          <select
            value={customerId}
            onChange={(e) => handleSelectCustomer(e.target.value)}
            className="px-3 py-1.5 border border-neutral-300 rounded text-sm bg-neutral-50"
          >
            <option value="">-- Select Existing Customer --</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.companyName} ({c.city})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Customer / Company Name *
            </label>
            <input
              value={customerSnapshot.companyName}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, companyName: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Address *
            </label>
            <input
              value={customerSnapshot.address}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, address: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              City *
            </label>
            <input
              value={customerSnapshot.city}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, city: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              State *
            </label>
            <input
              value={customerSnapshot.state}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, state: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Country *
            </label>
            <input
              value={customerSnapshot.country}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, country: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Postal Code *
            </label>
            <input
              value={customerSnapshot.postalCode}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, postalCode: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              GSTIN *
            </label>
            <input
              required
              maxLength={15}
              placeholder="33AACCK7292H1ZF"
              value={customerSnapshot.gstin}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, gstin: e.target.value.toUpperCase() })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Contact Person
            </label>
            {selectedCustomerContacts.length > 0 ? (
              <select
                value={customerSnapshot.contactPerson || ''}
                onChange={(e) => {
                  const selectedName = e.target.value;
                  const match = selectedCustomerContacts.find((ct) => ct.name === selectedName);
                  setCustomerSnapshot({
                    ...customerSnapshot,
                    contactPerson: selectedName,
                    contactNumber: match ? match.phone : customerSnapshot.contactNumber,
                    contactEmail: match ? match.email || '' : customerSnapshot.contactEmail,
                  });
                }}
                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm bg-white"
              >
                <option value="">-- Select Contact Person --</option>
                {selectedCustomerContacts.map((ct, idx) => (
                  <option key={idx} value={ct.name}>
                    {ct.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={customerSnapshot.contactPerson || ''}
                onChange={(e) =>
                  setCustomerSnapshot({ ...customerSnapshot, contactPerson: e.target.value })
                }
                placeholder="Contact person name"
                className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Contact Number
            </label>
            <input
              value={customerSnapshot.contactNumber}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, contactNumber: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
              Contact Email
            </label>
            <input
              type="email"
              value={customerSnapshot.contactEmail || ''}
              onChange={(e) =>
                setCustomerSnapshot({ ...customerSnapshot, contactEmail: e.target.value })
              }
              className="w-full px-3 py-2 border border-neutral-300 rounded text-sm"
            />
          </div>
        </div>
      </div>

      {/* Section C: Quotation Product Table */}
      <div className="bg-white p-5 rounded-lg border border-neutral-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-700">
            C. Products &amp; Price Breakup
          </h2>
          <button
            type="button"
            onClick={() => setProductModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-950 text-yellow-400 rounded text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-neutral-900 text-white uppercase">
              <tr>
                <th className="p-2.5 border border-neutral-700">Product</th>
                <th className="p-2.5 border border-neutral-700">Description</th>
                <th className="p-2.5 border border-neutral-700">DRG No</th>
                <th className="p-2.5 border border-neutral-700">HSN Code</th>
                <th className="p-2.5 border border-neutral-700 text-right">Quantity</th>
                <th className="p-2.5 border border-neutral-700 text-right">Unit Price</th>
                <th className="p-2.5 border border-neutral-700 text-right">Taxes</th>
                <th className="p-2.5 border border-neutral-700 text-right">Amount</th>
                <th className="p-2.5 border border-neutral-700 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-neutral-500 border">
                    No products added yet. Click "Add Product" to select from the catalogue.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => {
                  const lineAmount = Number(item.quantity || 0) * Number(item.unitPrice || 0);
                  return (
                    <tr key={idx} className="border-b hover:bg-neutral-50">
                      <td className="p-2 border font-semibold">{item.productName}</td>
                      <td className="p-2 border">
                        <input
                          value={item.description}
                          onChange={(e) => updateItem(idx, 'description', e.target.value)}
                          className="w-full px-2 py-1 border rounded text-xs"
                        />
                        {item.showBreakup && item.breakupComponents?.length > 0 && (
                          <div className="mt-1.5 pl-2 border-l-2 border-yellow-400 text-[11px] text-neutral-600 space-y-0.5">
                            {item.breakupComponents.map((b, bIdx) => (
                              <div key={bIdx}>
                                • {b.componentName} – ₹{Number(b.componentPrice).toFixed(2)}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="p-2 border">{item.drgNumber}</td>
                      <td className="p-2 border">{item.hsnCode}</td>
                      <td className="p-2 border text-right">
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={item.quantity}
                          onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                          className="w-20 px-2 py-1 border rounded text-right text-xs"
                        />
                      </td>
                      <td className="p-2 border text-right">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unitPrice}
                          onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                          disabled={!isAdmin}
                          className="w-24 px-2 py-1 border rounded text-right text-xs disabled:bg-neutral-100"
                        />
                      </td>
                      <td className="p-2 border text-right whitespace-nowrap">{taxLabel}</td>
                      <td className="p-2 border text-right font-semibold whitespace-nowrap">
                        ₹ {lineAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-2 border text-center space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setBreakupModalIdx(idx)}
                          className="px-2 py-1 bg-yellow-100 hover:bg-yellow-200 text-yellow-900 rounded text-[11px] font-semibold cursor-pointer"
                          title="View Price Breakup"
                        >
                          <Layers className="w-3 h-3 inline mr-1" />
                          Breakup
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Live Quotation Summary */}
        <div className="flex justify-end pt-4">
          <div className="w-full max-w-sm border border-neutral-300 rounded overflow-hidden text-sm">
            <div className="flex justify-between px-4 py-2 bg-neutral-50 border-b">
              <span className="font-semibold">Untaxed Amount</span>
              <span className="font-semibold">
                ₹ {untaxedAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            {taxBreakdown.map((t, i) => (
              <div key={i} className="flex justify-between px-4 py-2 bg-neutral-100 border-b text-xs">
                <span>
                  {t.taxName} ({t.taxPercentage}%)
                </span>
                <span>₹ {t.taxAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            ))}
            <div className="flex justify-between px-4 py-2.5 bg-neutral-950 text-yellow-400 font-bold text-base">
              <span>Total</span>
              <span>₹ {finalTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Selection Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="px-6 py-4 bg-neutral-950 text-white flex justify-between items-center">
              <h3 className="font-bold">Select Product from Catalogue</h3>
              <button onClick={() => setProductModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                <input
                  autoFocus
                  placeholder="Search by name, DRG No, HSN..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border rounded text-sm"
                />
              </div>
            </div>
            <div className="overflow-y-auto divide-y flex-1">
              {filteredProducts.map((p) => (
                <div
                  key={p._id}
                  onClick={() => addProductToQuotation(p)}
                  className="p-4 hover:bg-yellow-50 cursor-pointer flex justify-between items-center"
                >
                  <div>
                    <div className="font-semibold text-sm">{p.name}</div>
                    <div className="text-xs text-neutral-500">
                      DRG: {p.drgNumber || '—'} | HSN: {p.hsnCode || '—'}
                    </div>
                  </div>
                  <div className="font-bold text-sm">
                    ₹ {Number(p.sellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Breakup Modal */}
      {breakupModalIdx !== null && items[breakupModalIdx] && (
        <BreakupModal
          item={items[breakupModalIdx]}
          onClose={() => setBreakupModalIdx(null)}
          onSave={(updatedItem) => {
            setItems((prev) => {
              const copy = [...prev];
              copy[breakupModalIdx] = updatedItem;
              return copy;
            });
            setBreakupModalIdx(null);
          }}
        />
      )}
    </div>
  );
}

function BreakupModal({ item, onClose, onSave }) {
  const [showBreakup, setShowBreakup] = useState(item.showBreakup);
  const [components, setComponents] = useState(item.breakupComponents || []);

  const sum = components.reduce((s, c) => s + Number(c.componentPrice || 0), 0);
  const diff = Number(item.unitPrice || 0) - sum;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 bg-neutral-950 text-white flex justify-between items-center">
          <h3 className="font-bold">Price Breakup — {item.productName}</h3>
          <button onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={showBreakup}
              onChange={(e) => setShowBreakup(e.target.checked)}
            />
            Display Price Breakup in Quotation
          </label>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {components.map((c, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center">
                <input
                  placeholder="Component"
                  value={c.componentName}
                  onChange={(e) => {
                    const copy = [...components];
                    copy[i] = { ...copy[i], componentName: e.target.value };
                    setComponents(copy);
                  }}
                  className="col-span-5 px-2 py-1.5 border rounded text-xs"
                />
                <input
                  placeholder="Description"
                  value={c.componentDescription}
                  onChange={(e) => {
                    const copy = [...components];
                    copy[i] = { ...copy[i], componentDescription: e.target.value };
                    setComponents(copy);
                  }}
                  className="col-span-4 px-2 py-1.5 border rounded text-xs"
                />
                <input
                  type="number"
                  step="0.01"
                  value={c.componentPrice}
                  onChange={(e) => {
                    const copy = [...components];
                    copy[i] = { ...copy[i], componentPrice: e.target.value };
                    setComponents(copy);
                  }}
                  className="col-span-2 px-2 py-1.5 border rounded text-xs text-right"
                />
                <button
                  type="button"
                  onClick={() => setComponents(components.filter((_, idx) => idx !== i))}
                  className="col-span-1 text-red-500 flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setComponents([
                ...components,
                { componentName: '', componentDescription: '', componentPrice: 0 },
              ])
            }
            className="text-xs font-semibold text-neutral-900 hover:underline"
          >
            + Add Custom Component
          </button>

          {Math.abs(diff) > 0.01 && (
            <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Breakup total (₹{sum.toFixed(2)}) differs from Unit Price (₹
                {Number(item.unitPrice).toFixed(2)}) by ₹{diff.toFixed(2)}.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button onClick={onClose} className="px-4 py-2 border rounded text-sm">
              Cancel
            </button>
            <button
              onClick={() => onSave({ ...item, showBreakup, breakupComponents: components })}
              className="px-4 py-2 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold"
            >
              Apply to Quotation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
