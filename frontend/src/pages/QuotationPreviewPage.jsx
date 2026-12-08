import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FileDown, FileSpreadsheet, CheckCircle2, Edit2, Copy } from 'lucide-react';

export default function QuotationPreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [q, setQ] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get(`/quotations/${id}`)
      .then((res) => setQ(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [id]);

  const downloadFile = async (type) => {
    const res = await api.get(`/quotations/${id}/${type}`, { responseType: 'blob' });
    const ext = type === 'pdf' ? 'pdf' : 'xlsx';
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${q.quotationId || 'DRAFT'}.${ext}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleFinalize = async () => {
    if (!window.confirm('Finalize this quotation? This will assign a permanent SSFTW ID.')) return;
    await api.post(`/quotations/${id}/finalize`);
    load();
  };

  const handleDuplicate = async () => {
    const res = await api.post(`/quotations/${id}/duplicate`);
    navigate(`/quotations/${res.data._id}/edit`);
  };

  if (loading) return <div className="p-6 text-sm text-neutral-500">Loading quotation...</div>;
  if (!q) return <div className="p-6 text-sm text-red-600">Quotation not found.</div>;

  const company = q.companySnapshot || {};
  const customer = q.customerSnapshot || {};

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            Quotation {q.quotationId ? `# ${q.quotationId}` : '(Draft)'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span
              className={`inline-flex px-2.5 py-0.5 rounded text-xs font-semibold uppercase ${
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
              <span className="text-xs text-neutral-500">
                Edited on {new Date(q.editedAt).toLocaleString('en-IN')} by{' '}
                <strong className="text-neutral-800">{q.editedBy?.name}</strong>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {q.status !== 'cancelled' && (
            <Link
              to={`/quotations/${q._id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-300 bg-white rounded text-sm font-semibold"
            >
              <Edit2 className="w-4 h-4" /> {q.status === 'draft' ? 'Edit Draft' : 'Edit Quotation'}
            </Link>
          )}
          {q.status === 'draft' && (
            <button
              onClick={handleFinalize}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded text-sm font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Finalize
            </button>
          )}
          <button
            onClick={() => downloadFile('pdf')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold cursor-pointer"
          >
            <FileDown className="w-4 h-4" /> Download PDF
          </button>
          <button
            onClick={() => downloadFile('excel')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-700 text-white rounded text-sm font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Download Excel
          </button>
          <button
            onClick={() => {
              downloadFile('pdf');
              downloadFile('excel');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-900 text-neutral-900 rounded text-sm font-semibold cursor-pointer"
          >
            Generate Both
          </button>
          <button
            onClick={handleDuplicate}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-300 bg-white rounded text-sm font-semibold cursor-pointer"
          >
            <Copy className="w-4 h-4" /> Duplicate
          </button>
        </div>
      </div>

      {/* A4 Paper Preview */}
      <div className="bg-white p-8 rounded-lg border border-neutral-300 shadow-sm space-y-6 text-xs">
        <div className="flex justify-between items-start border-b pb-4">
          <div>
            {company.logoData ? (
              <img src={company.logoData} alt="Logo" className="h-14 object-contain" />
            ) : (
              <div className="text-xl font-black">
                <span className="text-amber-600">SRI SAI</span> FUSION
              </div>
            )}
          </div>
          <div className="text-right leading-relaxed">
            <div className="font-bold text-sm">{company.companyName}</div>
            <div>{company.addressLine1}</div>
            <div>{company.addressLine2}</div>
            <div>
              {company.city} {company.postalCode}
            </div>
            <div>
              {company.state} {company.stateCode}
            </div>
            <div>{company.country}</div>
            <div>GSTIN: {company.gstin}</div>
          </div>
        </div>

        <div className="text-2xl font-medium text-[#9a6b32]">
          Quotation # {q.quotationId || 'DRAFT'}
        </div>

        <div className="border border-neutral-800 p-3 leading-relaxed">
          <div className="font-bold mb-1">Customer Address</div>
          <div className="font-bold">{customer.companyName}</div>
          <div>{customer.address}</div>
          <div>
            {customer.city} - {customer.postalCode}
          </div>
          <div>{customer.state}</div>
          <div>{customer.country}</div>
          {customer.gstin && <div>GSTIN: {customer.gstin}</div>}
        </div>

        <div className="flex justify-between">
          <div>
            <span className="font-bold">Quotation Date:</span>
            <br />
            {new Date(q.quotationDate).toLocaleDateString('en-IN')}
          </div>
          <div>
            <span className="font-bold">Valid Until:</span>
            <br />
            {new Date(q.validUntil).toLocaleDateString('en-IN')}
          </div>
          <div>
            <span className="font-bold">Salesperson:</span>
            <br />
            {q.salespersonSnapshot?.name}
          </div>
        </div>

        <table className="w-full border-collapse border border-neutral-800">
          <thead>
            <tr className="bg-neutral-50">
              <th className="border border-neutral-800 p-2 text-left">PRODUCT</th>
              <th className="border border-neutral-800 p-2 text-left">DESCRIPTION</th>
              <th className="border border-neutral-800 p-2 text-left">DRG NO</th>
              <th className="border border-neutral-800 p-2 text-left">HSN CODE</th>
              <th className="border border-neutral-800 p-2 text-right">QUANTITY</th>
              <th className="border border-neutral-800 p-2 text-right">UNIT PRICE</th>
              <th className="border border-neutral-800 p-2 text-right">TAXES</th>
              <th className="border border-neutral-800 p-2 text-right">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {q.items.map((item, idx) => (
              <tr key={idx}>
                <td className="border border-neutral-800 p-2">{item.productName}</td>
                <td className="border border-neutral-800 p-2">
                  <div>{item.description}</div>
                  {item.showBreakup && item.breakupComponents?.length > 0 && (
                    <div className="mt-1 pl-2 border-l border-neutral-300 text-[11px] text-neutral-600">
                      {item.breakupComponents.map((b, i) => (
                        <div key={i}>
                          • {b.componentName} – ₹ {Number(b.componentPrice).toFixed(2)}
                        </div>
                      ))}
                    </div>
                  )}
                </td>
                <td className="border border-neutral-800 p-2">{item.drgNumber}</td>
                <td className="border border-neutral-800 p-2">{item.hsnCode}</td>
                <td className="border border-neutral-800 p-2 text-right">
                  {Number(item.quantity).toFixed(2)} Units
                </td>
                <td className="border border-neutral-800 p-2 text-right">
                  {Number(item.unitPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="border border-neutral-800 p-2 text-right">{item.taxLabel}</td>
                <td className="border border-neutral-800 p-2 text-right">
                  ₹ {Number(item.lineAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <table className="w-1/2 border-collapse border border-neutral-800">
            <tbody>
              <tr>
                <td className="border border-neutral-800 p-2 font-semibold">Untaxed Amount</td>
                <td className="border border-neutral-800 p-2 text-right">
                  ₹ {Number(q.untaxedAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
              {(q.appliedTaxes || []).map((t, i) => (
                <tr key={i} className="bg-neutral-200">
                  <td className="border border-neutral-800 p-2">
                    {t.taxName} ({t.taxPercentage}%)
                  </td>
                  <td className="border border-neutral-800 p-2 text-right">
                    ₹ {Number(t.taxAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#9a6b32] text-white font-bold">
                <td className="border border-neutral-800 p-2">Total</td>
                <td className="border border-neutral-800 p-2 text-right">
                  ₹ {Number(q.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-4 space-y-1 text-[11px] text-neutral-700">
          <div className="font-bold text-neutral-900">TERMS &amp; CONDITIONS</div>
          {(q.termsSnapshot?.termsAndConditions || []).map((line, i) => (
            <div key={i}>{line}</div>
          ))}
          {q.termsSnapshot?.finalStatement && (
            <div className="font-bold text-neutral-900 pt-2">{q.termsSnapshot.finalStatement}</div>
          )}
        </div>

        <div className="font-bold pt-2">Prepared By: {q.preparedBySnapshot?.name}</div>

        {q.editedAt && (
          <div className="mt-3 p-3 bg-neutral-50 border border-neutral-300 rounded text-[11px] space-y-1">
            <div>
              <strong>Edited On:</strong> {new Date(q.editedAt).toLocaleString('en-IN')} &nbsp;|&nbsp;{' '}
              <strong>Edited By:</strong> {q.editedBy?.name}
            </div>
            {q.editHistory?.length > 0 && (
              <div>
                <strong>Revision Details:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-neutral-700">
                  {q.editHistory[q.editHistory.length - 1].changes.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
