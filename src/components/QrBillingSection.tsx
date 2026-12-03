import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  MessageSquare,
  Plus,
  Printer,
  QrCode,
  Settings2,
  Sparkles,
  Square,
  Trash2,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import {
  buildBillWhatsAppText,
  copyShareText,
  openWhatsAppShare,
} from '../vaani/whatsappShare';
import type {
  AccountProfile,
  BillLineItem,
  BillPaymentStatus,
  BillType,
  GeneratedBill,
  LanguageCode,
} from '../types/vaani';
import { SmartInput } from './SmartInput';

interface QrBillingSectionProps {
  language: LanguageCode;
  account: AccountProfile;
  bills: GeneratedBill[];
  speakingId: string | null;
  onCreateBillAndSettle: (bill: GeneratedBill, settlement: 'upi_galla' | 'khata') => void;
  onUpdateBillStatus: (billId: string, status: BillPaymentStatus) => void;
  onOpenAccountModal: () => void;
  onSpeak: (id: string, text: string) => void;
}

const BILL_TYPES: BillType[] = ['Retail Bill', 'Farm Direct Sale', 'Wholesale Invoice'];
const ITEM_UNITS: BillLineItem['unit'][] = ['Kg', 'Crate', 'Quintal', 'Bag', 'Piece'];

function parseVoiceToBillInput(raw: string): {
  customerName?: string;
  items: BillLineItem[];
} {
  let working = raw.trim();
  let customerName: string | undefined;

  const forMatch = working.match(/\bfor\s+([A-Za-z][A-Za-z\s]{1,28})$/i);
  if (forMatch?.[1]) {
    customerName = forMatch[1].trim();
    working = working.slice(0, forMatch.index).trim();
  }

  const segments = working
    .split(/,|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsedItems: BillLineItem[] = [];
  for (const seg of segments) {
    // e.g. "5 kg tomato 40" or "3 crate onion at 750"
    const m = seg.match(
      /(\d+(?:\.\d+)?)\s*(kg|kilo|crate|crates|quintal|bag|bags|piece|pcs)?\s+([a-zA-Z\s]+?)\s+(?:at\s+|@\s*|rs\.?\s*)?(\d+(?:\.\d+)?)/i,
    );
    if (m) {
      const qty = Number(m[1]) || 1;
      const unitRaw = (m[2] ?? 'kg').toLowerCase();
      const unit: BillLineItem['unit'] = unitRaw.startsWith('crate')
        ? 'Crate'
        : unitRaw.startsWith('quintal')
          ? 'Quintal'
          : unitRaw.startsWith('bag')
            ? 'Bag'
            : unitRaw.startsWith('p')
              ? 'Piece'
              : 'Kg';
      const itemName = m[3]
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const rate = Number(m[4]) || 0;
      parsedItems.push({
        id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        item: itemName || 'Produce',
        quantity: qty,
        unit,
        rate,
      });
    }
  }

  return { customerName, items: parsedItems };
}

export const QrBillingSection: React.FC<QrBillingSectionProps> = ({
  language,
  account,
  bills,
  speakingId,
  onCreateBillAndSettle,
  onUpdateBillStatus,
  onOpenAccountModal,
  onSpeak,
}) => {
  const [voiceBillText, setVoiceBillText] = useState('');
  const [voiceParseNote, setVoiceParseNote] = useState<string | null>(null);
  const [billType, setBillType] = useState<BillType>('Retail Bill');
  const [customerName, setCustomerName] = useState('Suresh Fresh Mart');
  const [customerPhone, setCustomerPhone] = useState('98801-55442');
  const [items, setItems] = useState<BillLineItem[]>([
    { id: 'init-1', item: 'Tomato (Hybrid A-Grade)', quantity: 5, unit: 'Kg', rate: 40 },
    { id: 'init-2', item: 'Onion (Bellary Red)', quantity: 3, unit: 'Kg', rate: 35 },
  ]);
  const [discountStr, setDiscountStr] = useState('0');
  const [transportStr, setTransportStr] = useState('0');
  const [gstStr, setGstStr] = useState('0');
  const [billNumberSeed, setBillNumberSeed] = useState(() => 102 + bills.length);
  const [dynamicQrDataUrl, setDynamicQrDataUrl] = useState<string>('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [copiedBill, setCopiedBill] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const billNo = `BSV-${new Date().getFullYear()}-${billNumberSeed}`;

  const totals = useMemo(() => {
    const subtotal = Math.round(
      items.reduce((sum, li) => sum + li.quantity * li.rate, 0) * 100,
    ) / 100;
    const discount = Math.max(0, Number(discountStr) || 0);
    const transport = Math.max(0, Number(transportStr) || 0);
    const gstPct = Math.max(0, Number(gstStr) || 0);
    const taxable = Math.max(0, subtotal - discount + transport);
    const gstAmount = Math.round(((taxable * gstPct) / 100) * 100) / 100;
    const grandTotal = Math.round((taxable + gstAmount) * 100) / 100;
    return { subtotal, discount, transport, gstPct, gstAmount, grandTotal };
  }, [items, discountStr, transportStr, gstStr]);

  const upiUri = useMemo(() => {
    const pa = encodeURIComponent(account.upiId || 'bhoomishakti@ybl');
    const pn = encodeURIComponent(account.upiPayeeName || account.businessName || 'BS Vaani');
    const am = totals.grandTotal.toFixed(2);
    const tn = encodeURIComponent(`${billNo} ${customerName || 'Bill'}`);
    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&tn=${tn}&cu=INR`;
  }, [account.upiId, account.upiPayeeName, account.businessName, totals.grandTotal, billNo, customerName]);

  useEffect(() => {
    let cancelled = false;
    void QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 1,
      color: { dark: '#0F5132', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setDynamicQrDataUrl(url);
      })
      .catch(() => {
        // Keep previous QR preview visible on transient error (zero flicker)
      });
    return () => {
      cancelled = true;
    };
  }, [upiUri]);

  const activeQrSrc =
    account.qrMode === 'uploaded_qr' && account.phonePeQrDataUrl
      ? account.phonePeQrDataUrl
      : dynamicQrDataUrl;

  const handleApplyVoiceBill = () => {
    if (!voiceBillText.trim()) return;
    const parsed = parseVoiceToBillInput(voiceBillText);
    if (parsed.customerName) setCustomerName(parsed.customerName);
    if (parsed.items.length > 0) {
      setItems(parsed.items);
      setVoiceParseNote(
        `Added ${parsed.items.length} itemized row(s)${parsed.customerName ? ` for ${parsed.customerName}` : ''}.`,
      );
      setVoiceBillText('');
    } else {
      setVoiceParseNote('Try format: "5 kg tomato 40, 3 kg onion 35 for Suresh"');
    }
  };

  const handleAddRow = () => {
    setItems((prev) => [
      ...prev,
      { id: `li-${Date.now()}`, item: '', quantity: 1, unit: 'Kg', rate: 0 },
    ]);
  };

  const handleUpdateRow = (id: string, patch: Partial<BillLineItem>) => {
    setItems((prev) => prev.map((li) => (li.id === id ? { ...li, ...patch } : li)));
  };

  const handleRemoveRow = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((li) => li.id !== id) : prev));
  };

  const handleSettle = (mode: 'upi_galla' | 'khata') => {
    const cleanItems = items.filter((i) => i.item.trim() && i.quantity > 0);
    if (!cleanItems.length || totals.grandTotal <= 0) {
      setStatusFeedback('Add at least one valid line item with rate > 0.');
      return;
    }

    const nowIso = new Date().toISOString();
    const generated: GeneratedBill = {
      id: `bill-${Date.now()}`,
      billNo,
      billType,
      customerName: customerName.trim() || 'Walk-in Buyer',
      customerPhone: customerPhone.trim(),
      items: cleanItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      transport: totals.transport,
      gstPct: totals.gstPct,
      gstAmount: totals.gstAmount,
      grandTotal: totals.grandTotal,
      upiUri,
      qrModeUsed: account.qrMode,
      paymentStatus: mode === 'upi_galla' ? 'Paid via UPI' : 'Khata Credit',
      paidAt: mode === 'upi_galla' ? nowIso : undefined,
      createdAt: nowIso,
    };

    onCreateBillAndSettle(generated, mode);
    setBillNumberSeed((n) => n + 1);
    setStatusFeedback(
      mode === 'upi_galla'
        ? `Bill ${generated.billNo} (₹${generated.grandTotal.toLocaleString('en-IN')}) marked Paid via PhonePe/UPI & credited to Galla!`
        : `Bill ${generated.billNo} (₹${generated.grandTotal.toLocaleString('en-IN')}) posted to Party Khata for ${generated.customerName}!`,
    );
    window.setTimeout(() => setStatusFeedback(null), 4500);
  };

  const speakId = 'qr-bill-total-speech';
  const isSpeaking = speakingId === speakId;
  const billSpeechText = `Bill ${billNo} for ${customerName || 'customer'}: ${items
    .filter((i) => i.item.trim())
    .map((i) => `${i.quantity} ${i.unit} ${i.item} at rupees ${i.rate}`)
    .join(', ')}. Grand total payable is rupees ${totals.grandTotal}. Scan the PhonePe UPI QR code to pay.`;

  return (
    <section
      id="bill-qr"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Instant Bill &amp; PhonePe / UPI QR Generator
            </h2>
            <p className="text-xs text-slate-500">
              Voice-to-bill itemization, amount-locked scannable UPI QR or uploaded PhonePe merchant standee QR
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAccountModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#0F5132] hover:text-[#0F5132] cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Configure UPI / Upload QR
          </button>
          <button
            type="button"
            onClick={() => onSpeak(speakId, billSpeechText)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              isSpeaking
                ? 'bg-red-600 text-white'
                : 'bg-[#0F5132] text-white hover:bg-[#0a3b24]'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop Audio
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                Speak Bill Total
              </>
            )}
          </button>
        </div>
      </div>

      {/* Voice-to-Bill Quick Dictation Bar */}
      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <SmartInput
              id="voice-to-bill-input"
              label="Voice-to-Bill Dictation (Speak items, quantities, rates & buyer)"
              value={voiceBillText}
              onChange={setVoiceBillText}
              language={language}
              clearable
              onEnterPress={handleApplyVoiceBill}
              placeholder='Try: "5 kg tomato 40, 3 kg onion 35 for Suresh"'
            />
          </div>
          <button
            type="button"
            onClick={handleApplyVoiceBill}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-4 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Parse to Bill
          </button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              const sample = '5 kg tomato 40, 3 kg onion 35 for Suresh';
              setVoiceBillText(sample);
              const parsed = parseVoiceToBillInput(sample);
              if (parsed.customerName) setCustomerName(parsed.customerName);
              if (parsed.items.length) setItems(parsed.items);
              setVoiceParseNote('Loaded sample voice bill for Suresh.');
            }}
            className="text-[11px] font-bold text-[#0F5132] underline cursor-pointer"
          >
            Load Demo: &quot;5 kg tomato 40, 3 kg onion 35 for Suresh&quot;
          </button>
          {voiceParseNote && (
            <span className="text-[11px] font-semibold text-[#0F5132]">{voiceParseNote}</span>
          )}
        </div>
      </div>

      {/* Main Split: Left Bill Form | Right Live QR Bill Preview */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 lg:col-span-7">
          {/* Bill Type & Buyer Info */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Invoice Details ({billNo})
            </span>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
              {BILL_TYPES.map((bt) => (
                <button
                  key={bt}
                  type="button"
                  onClick={() => setBillType(bt)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                    billType === bt ? 'bg-[#0F5132] text-white' : 'text-slate-600'
                  }`}
                >
                  {bt}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SmartInput
              id="bill-customer-name"
              label="Customer / Buyer Name"
              value={customerName}
              onChange={setCustomerName}
              language={language}
              placeholder="Suresh Fresh Mart"
            />
            <SmartInput
              id="bill-customer-phone"
              label="Customer Phone"
              value={customerPhone}
              onChange={setCustomerPhone}
              language={language}
              placeholder="98801-55442"
            />
          </div>

          {/* Dynamic Line Items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Itemized Produce / Goods</span>
              <button
                type="button"
                onClick={handleAddRow}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </button>
            </div>

            {items.map((li, idx) => (
              <div
                key={li.id}
                className="grid gap-2 rounded-xl border border-slate-200 bg-white p-2.5 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-5">
                  <SmartInput
                    id={`bill-item-${li.id}`}
                    label={idx === 0 ? 'Item Name' : undefined}
                    value={li.item}
                    onChange={(v) => handleUpdateRow(li.id, { item: v })}
                    language={language}
                    placeholder="Tomato"
                    inputClassName="!h-9 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <SmartInput
                    id={`bill-qty-${li.id}`}
                    label={idx === 0 ? 'Qty' : undefined}
                    value={String(li.quantity)}
                    onChange={(v) => handleUpdateRow(li.id, { quantity: Number(v) || 0 })}
                    language={language}
                    numericOnly
                    inputClassName="!h-9 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  {idx === 0 && (
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">Unit</label>
                  )}
                  <select
                    aria-label="Item unit"
                    value={li.unit}
                    onChange={(e) =>
                      handleUpdateRow(li.id, { unit: e.target.value as BillLineItem['unit'] })
                    }
                    className="h-9 w-full rounded-xl border border-slate-300 bg-white px-2 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    {ITEM_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <SmartInput
                    id={`bill-rate-${li.id}`}
                    label={idx === 0 ? 'Rate ₹' : undefined}
                    value={String(li.rate)}
                    onChange={(v) => handleUpdateRow(li.id, { rate: Number(v) || 0 })}
                    language={language}
                    numericOnly
                    inputClassName="!h-9 text-xs"
                  />
                </div>
                <div className="flex items-center justify-between sm:col-span-1 sm:justify-end">
                  <span className="text-xs font-bold text-[#0F5132] sm:hidden">
                    ₹{(li.quantity * li.rate).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(li.id)}
                    aria-label="Remove item row"
                    className="flex h-9 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Discount / Transport / GST */}
          <div className="grid gap-3 sm:grid-cols-3">
            <SmartInput
              id="bill-discount"
              label="Discount (₹)"
              value={discountStr}
              onChange={setDiscountStr}
              language={language}
              numericOnly
              inputClassName="!h-9"
            />
            <SmartInput
              id="bill-transport"
              label="Transport / Packing (₹)"
              value={transportStr}
              onChange={setTransportStr}
              language={language}
              numericOnly
              inputClassName="!h-9"
            />
            <SmartInput
              id="bill-gst"
              label="GST (%) — Optional"
              value={gstStr}
              onChange={setGstStr}
              language={language}
              numericOnly
              inputClassName="!h-9"
            />
          </div>
        </div>

        {/* Right: Live Bill Preview Card + Scannable PhonePe / UPI QR */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#0F5132]/30 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-start justify-between border-b border-dashed border-slate-300 pb-3">
              <div>
                <p className="text-sm font-extrabold text-[#0F5132]">{account.businessName}</p>
                <p className="text-[11px] text-slate-500">
                  {account.ownerName} · {account.location}
                </p>
                {account.gstin && (
                  <p className="text-[10px] font-semibold text-slate-500">GSTIN: {account.gstin}</p>
                )}
              </div>
              <div className="text-right text-[11px]">
                <span className="rounded bg-emerald-100 px-2 py-0.5 font-extrabold text-[#0F5132]">
                  {billNo}
                </span>
                <p className="mt-1 text-slate-500">{billType}</p>
              </div>
            </div>

            <div className="mt-2.5 flex justify-between text-xs">
              <span className="text-slate-500">
                Billed to: <strong className="text-slate-900">{customerName || 'Walk-in'}</strong>
              </span>
              <span className="text-slate-500">{customerPhone}</span>
            </div>

            {/* Compact Itemized Preview Table */}
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <div className="space-y-1.5">
                {items
                  .filter((i) => i.item.trim())
                  .map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span className="text-slate-700">
                        {i.item} ({i.quantity} {i.unit} × ₹{i.rate})
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{(i.quantity * i.rate).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
              </div>
              <div className="mt-2 space-y-1 border-t border-slate-200 pt-2 text-[11px]">
                {totals.discount > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>Discount</span>
                    <span>-₹{totals.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {totals.transport > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Transport / Packing</span>
                    <span>+₹{totals.transport.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {totals.gstAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST ({totals.gstPct}%)</span>
                    <span>+₹{totals.gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-300 pt-1.5 text-base font-extrabold text-[#0F5132]">
                  <span>Grand Total</span>
                  <span>₹{totals.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Scannable PhonePe / UPI QR Box */}
            <div className="mt-4 flex flex-col items-center rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-center">
              {activeQrSrc ? (
                <img
                  src={activeQrSrc}
                  alt="PhonePe UPI Payment QR Code"
                  className="h-44 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xs object-contain"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
              <p className="mt-2 text-xs font-extrabold text-slate-900">
                {account.qrMode === 'uploaded_qr' && account.phonePeQrDataUrl
                  ? 'PhonePe / Merchant Standee QR'
                  : `Amount-Locked UPI QR · ₹${totals.grandTotal.toLocaleString('en-IN')}`}
              </p>
              <p className="text-[11px] font-semibold text-slate-600">
                UPI ID: {account.upiId} ({account.upiPayeeName})
              </p>
              <a
                href={upiUri}
                className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#0F5132] bg-white px-3 py-1 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
                Pay ₹{totals.grandTotal.toLocaleString('en-IN')} via UPI App (Mobile)
              </a>
            </div>

            {statusFeedback && (
              <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0F5132]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusFeedback}</span>
              </div>
            )}
          </div>

          {/* 1-Tap Settlement Buttons */}
          <div className="mt-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSettle('upi_galla')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <Wallet className="h-3.5 w-3.5" />
                Mark Paid via UPI
              </button>
              <button
                type="button"
                onClick={() => handleSettle('khata')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0F5132] bg-emerald-50 px-3 py-2.5 text-xs font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                Post to Khata
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppShare(
                    buildBillWhatsAppText({
                      language,
                      account,
                      billNo,
                      customerName,
                      items,
                      grandTotal: totals.grandTotal,
                      upiUri,
                    }),
                    customerPhone,
                  )
                }
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-[11px] font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => {
                  void copyShareText(
                    buildBillWhatsAppText({
                      language,
                      account,
                      billNo,
                      customerName,
                      items,
                      grandTotal: totals.grandTotal,
                      upiUri,
                    }),
                  );
                  setCopiedBill(true);
                  window.setTimeout(() => setCopiedBill(false), 2000);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedBill ? <Check className="h-3.5 w-3.5 text-[#0F5132]" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                {copiedBill ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={() => setShowPrintModal(true)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Bills History */}
      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
          Recent Generated Bills History ({bills.length} synced in data/db.json)
        </h3>
        <div className="mt-3 grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {bills.slice(0, 6).map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-extrabold text-slate-900">{b.billNo}</span>
                  <span className="ml-1.5 text-[11px] text-slate-500">{b.customerName}</span>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {b.items.length} item(s) · {b.billType}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#0F5132]">
                  ₹{b.grandTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    b.paymentStatus === 'Paid via UPI' || b.paymentStatus === 'Cash Paid'
                      ? 'bg-emerald-100 text-[#0F5132]'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {b.paymentStatus}
                </span>

                {b.paymentStatus !== 'Paid via UPI' && b.paymentStatus !== 'Cash Paid' && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onUpdateBillStatus(b.id, 'Paid via UPI')}
                      className="rounded-md bg-[#0F5132] px-2 py-0.5 text-[10px] font-bold text-white cursor-pointer"
                    >
                      Mark UPI Paid
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateBillStatus(b.id, 'Cash Paid')}
                      className="rounded-md border border-slate-300 px-2 py-0.5 text-[10px] font-bold text-slate-700 cursor-pointer"
                    >
                      Cash
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Print / Save PDF Bill Slip Modal */}
      {showPrintModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Printable UPI QR Bill Slip"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0F5132]">{account.businessName}</h3>
                <p className="text-xs text-slate-500">
                  {billNo} · {new Date().toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 print:hidden cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <p>
                Customer: <strong>{customerName}</strong> ({customerPhone})
              </p>
              <div className="border-y border-dashed border-slate-300 py-2 space-y-1">
                {items
                  .filter((i) => i.item.trim())
                  .map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>
                        {i.item} ({i.quantity} {i.unit} × ₹{i.rate})
                      </span>
                      <span className="font-bold">
                        ₹{(i.quantity * i.rate).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#0F5132] pt-1">
                <span>GRAND TOTAL</span>
                <span>₹{totals.grandTotal.toLocaleString('en-IN')}</span>
              </div>
              {activeQrSrc && (
                <div className="mt-3 flex flex-col items-center pt-2">
                  <img
                    src={activeQrSrc}
                    alt="Scan to pay UPI QR"
                    className="h-40 w-40 border border-slate-200 rounded-lg p-1 object-contain"
                  />
                  <p className="mt-1 text-[11px] font-semibold text-slate-600">
                    Scan with PhonePe / GPay · {account.upiId}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
