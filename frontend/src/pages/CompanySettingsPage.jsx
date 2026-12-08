import { useEffect, useState } from 'react';
import api from '../services/api';
import { Save, Upload } from 'lucide-react';

export default function CompanySettingsPage() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/company-settings').then((res) => setForm(res.data));
  }, []);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, logoData: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await api.put('/company-settings', form);
      setForm(res.data);
      setMessage('Company settings saved successfully.');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="p-6 text-sm text-neutral-500">Loading settings...</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company Settings</h1>
        <p className="text-sm text-neutral-500">
          Manage company details, logo, and default quotation terms & conditions
        </p>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-neutral-200 space-y-5">
        <div className="flex items-center gap-6 pb-4 border-b">
          <div className="w-36 h-20 border rounded flex items-center justify-center bg-neutral-50 p-2">
            {form.logoData ? (
              <img src={form.logoData} alt="Logo" className="max-h-full max-w-full object-contain" />
            ) : (
              <span className="text-xs text-neutral-400">No Logo</span>
            )}
          </div>
          <div>
            <label className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-900 text-yellow-400 rounded text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Company Logo
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
            <p className="text-xs text-neutral-500 mt-1">PNG or JPG recommended</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Company Name</label>
            <input
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">GSTIN</label>
            <input
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Address Line 1</label>
            <input
              value={form.addressLine1}
              onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Address Line 2</label>
            <input
              value={form.addressLine2}
              onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">City</label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Postal Code</label>
            <input
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">State</label>
            <input
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase mb-1">Default Validity (Days)</label>
            <input
              type="number"
              value={form.defaultValidityDays}
              onChange={(e) => setForm({ ...form, defaultValidityDays: Number(e.target.value) })}
              className="w-full px-3 py-2 border rounded text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase mb-1">
            Terms & Conditions (One per line)
          </label>
          <textarea
            rows={8}
            value={(form.termsAndConditions || []).join('\n')}
            onChange={(e) =>
              setForm({ ...form, termsAndConditions: e.target.value.split('\n') })
            }
            className="w-full px-3 py-2 border rounded text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase mb-1">Final Statement</label>
          <input
            value={form.finalStatement}
            onChange={(e) => setForm({ ...form, finalStatement: e.target.value })}
            className="w-full px-3 py-2 border rounded text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
