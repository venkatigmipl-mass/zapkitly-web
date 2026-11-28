import { useState } from 'react';
import { Sparkles, Printer, Plus, Trash2 } from 'lucide-react';

interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export function InvoicePdfTool() {
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-001');
  const [clientName, setClientName] = useState('Acme Corporation');
  const [currency, setCurrency] = useState('$');
  const [taxRate, setTaxRate] = useState(10);
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: 'Full-Stack Software Engineering (Sprint 1)', qty: 40, rate: 125 },
    { id: '2', description: 'UI/UX Design & Figma Prototyping', qty: 15, rate: 100 },
  ]);

  const subtotal = items.reduce((sum, i) => sum + i.qty * i.rate, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount;

  const handleAddItem = () => {
    setItems((prev) => [...prev, { id: `${Date.now()}`, description: 'New service item', qty: 1, rate: 100 }]);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Professional Freelance &amp; Small Business Invoice Generator
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setInvoiceNo('INV-2026-999');
              setClientName('Global Ventures LLC');
              setItems([
                { id: 's1', description: 'Cloud Architecture Migration', qty: 30, rate: 150 },
                { id: 's2', description: 'Security Audit & Penetration Testing', qty: 10, rate: 200 },
              ]);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Load Sample Data</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Invoice Details</h2>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Invoice Number</label>
            <input
              type="text"
              value={invoiceNo}
              onChange={(e) => setInvoiceNo(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Client Name</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="₹">INR (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Tax Rate (%)</label>
              <input
                type="number"
                value={taxRate}
                onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Line Items Preview</h3>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Item</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => {
                    const val = e.target.value;
                    setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, description: val } : it));
                  }}
                  className="col-span-6 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <input
                  type="number"
                  value={item.qty}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, qty: val } : it));
                  }}
                  className="col-span-2 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <input
                  type="number"
                  value={item.rate}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0;
                    setItems((prev) => prev.map((it) => it.id === item.id ? { ...it, rate: val } : it));
                  }}
                  className="col-span-3 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                  className="col-span-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 text-right space-y-1 font-mono text-xs dark:border-slate-800">
            <p>Subtotal: {currency}{subtotal.toFixed(2)}</p>
            <p>Tax ({taxRate}%): {currency}{taxAmount.toFixed(2)}</p>
            <p className="text-base font-bold text-indigo-600">Total Due: {currency}{total.toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
