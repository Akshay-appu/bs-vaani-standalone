import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  MessageSquare,
  Printer,
  ReceiptText,
  Square,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import {
  buildPattiWhatsAppText,
  copyShareText,
  openWhatsAppShare,
} from '../vaani/whatsappShare';
import type { LanguageCode, PattiDraft, SavedRecord } from '../types/vaani';
import { UI_LABELS_BY_LANG } from '../vaani/languages';
import { SmartInput } from './SmartInput';

interface RecordsAndPattiSectionProps {
  language: LanguageCode;
  incomingPattiDraft: PattiDraft | null;
  defaultLocationName: string;
  upiId: string;
  speakingId: string | null;
  onSavePattiToGalla: (patti: {
    buyerName: string;
    sellerName: string;
    cropOrItem: string;
    quantity: number;
    unit: SavedRecord['unit'];
    rate: number;
    commissionPct: number;
    hamaliDeduction: number;
    weighingDeduction: number;
    transportDeduction: number;
    grossAmount: number;
    commissionAmount: number;
    netPayable: number;
    marketLocation: string;
    notes: string;
  }) => void;
  onSavePattiToKhata: (patti: {
    buyerName: string;
    sellerName: string;
    cropOrItem: string;
    quantity: number;
    unit: SavedRecord['unit'];
    rate: number;
    commissionPct: number;
    hamaliDeduction: number;
    weighingDeduction: number;
    transportDeduction: number;
    grossAmount: number;
    commissionAmount: number;
    netPayable: number;
    marketLocation: string;
    notes: string;
  }) => void;
  onSpeak: (id: string, text: string) => void;
}

const UNITS: SavedRecord['unit'][] = ['Kg', 'Crate', 'Quintal', 'Bag'];

export const RecordsAndPattiSection: React.FC<RecordsAndPattiSectionProps> = ({
  language,
  incomingPattiDraft,
  defaultLocationName,
  upiId,
  speakingId,
  onSavePattiToGalla,
  onSavePattiToKhata,
  onSpeak,
}) => {
  const uiLabels = UI_LABELS_BY_LANG[language];
  const [copiedPatti, setCopiedPatti] = useState(false);

  const [buyerName, setBuyerName] = useState('Sri Venkateswara Mandi Traders');
  const [sellerName, setSellerName] = useState('Manjunath Reddy (Farmer)');
  const [cropOrItem, setCropOrItem] = useState('Tomato (Hybrid A-Grade)');
  const [bagCountStr, setBagCountStr] = useState('16');
  const [kgPerBagStr, setKgPerBagStr] = useState('25');
  const [unit, setUnit] = useState<SavedRecord['unit']>('Kg');
  const [manualQtyStr, setManualQtyStr] = useState('400');
  const [rateStr, setRateStr] = useState('28.8');
  const [commissionStr, setCommissionStr] = useState('5');
  const [hamaliStr, setHamaliStr] = useState('160');
  const [weighingStr, setWeighingStr] = useState('40');
  const [transportStr, setTransportStr] = useState('250');
  const [marketLocation, setMarketLocation] = useState(defaultLocationName);
  const [notes, setNotes] = useState('Morning auction Lot #18 · Grade-A crates');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  useEffect(() => {
    if (!incomingPattiDraft) return;
    if (incomingPattiDraft.buyerName) setBuyerName(incomingPattiDraft.buyerName);
    if (incomingPattiDraft.sellerName) setSellerName(incomingPattiDraft.sellerName);
    setCropOrItem(incomingPattiDraft.cropOrItem);
    setUnit(incomingPattiDraft.unit);
    setManualQtyStr(String(incomingPattiDraft.quantity));
    if (incomingPattiDraft.bagCount) setBagCountStr(String(incomingPattiDraft.bagCount));
    if (incomingPattiDraft.kgPerBag) setKgPerBagStr(String(incomingPattiDraft.kgPerBag));
    setRateStr(String(incomingPattiDraft.rate));
    setCommissionStr(String(incomingPattiDraft.commissionPct));
    setHamaliStr(String(incomingPattiDraft.hamaliDeduction));
    if (typeof incomingPattiDraft.weighingDeduction === 'number') {
      setWeighingStr(String(incomingPattiDraft.weighingDeduction));
    }
    if (typeof incomingPattiDraft.transportDeduction === 'number') {
      setTransportStr(String(incomingPattiDraft.transportDeduction));
    }
    if (incomingPattiDraft.marketLocation) {
      setMarketLocation(incomingPattiDraft.marketLocation);
    }
  }, [incomingPattiDraft]);

  const handleBagCalcChange = (nextBags: string, nextKgPerBag: string) => {
    setBagCountStr(nextBags);
    setKgPerBagStr(nextKgPerBag);
    const bags = Number(nextBags) || 0;
    const perBag = Number(nextKgPerBag) || 0;
    if (bags > 0 && perBag > 0) {
      if (unit === 'Kg') setManualQtyStr(String(bags * perBag));
      else if (unit === 'Quintal') setManualQtyStr(String(Math.round((bags * perBag) / 10) / 10));
      else setManualQtyStr(String(bags));
    }
  };

  const calc = useMemo(() => {
    const qty = Number(manualQtyStr) || 0;
    const rate = Number(rateStr) || 0;
    const commPct = Number(commissionStr) || 0;
    const hamali = Number(hamaliStr) || 0;
    const weighing = Number(weighingStr) || 0;
    const transport = Number(transportStr) || 0;
    const totalWeightKg = (Number(bagCountStr) || 0) * (Number(kgPerBagStr) || 0);

    const grossAmount = Math.round(qty * rate * 100) / 100;
    const commissionAmount = Math.round(((grossAmount * commPct) / 100) * 100) / 100;
    const totalDeductions = Math.round((commissionAmount + hamali + weighing + transport) * 100) / 100;
    const netPayable = Math.max(0, Math.round((grossAmount - totalDeductions) * 100) / 100);

    return {
      qty,
      rate,
      commPct,
      hamali,
      weighing,
      transport,
      totalWeightKg,
      grossAmount,
      commissionAmount,
      totalDeductions,
      netPayable,
    };
  }, [manualQtyStr, rateStr, commissionStr, hamaliStr, weighingStr, transportStr, bagCountStr, kgPerBagStr]);

  const buildPayload = () => ({
    buyerName: buyerName.trim() || 'Mandi Buyer',
    sellerName: sellerName.trim() || 'Farmer Seller',
    cropOrItem: cropOrItem.trim() || 'Produce Lot',
    quantity: calc.qty,
    unit,
    rate: calc.rate,
    commissionPct: calc.commPct,
    hamaliDeduction: calc.hamali,
    weighingDeduction: calc.weighing,
    transportDeduction: calc.transport,
    grossAmount: calc.grossAmount,
    commissionAmount: calc.commissionAmount,
    netPayable: calc.netPayable,
    marketLocation: marketLocation.trim() || defaultLocationName,
    notes: notes.trim(),
  });

  const triggerFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveGalla = () => {
    onSavePattiToGalla(buildPayload());
    triggerFeedback(`Saved Patti ₹${calc.netPayable.toLocaleString('en-IN')} to Galla Cash Box & Diary.`);
  };

  const handleSaveKhata = () => {
    onSavePattiToKhata(buildPayload());
    triggerFeedback(`Saved Patti ₹${calc.netPayable.toLocaleString('en-IN')} to Khata (${buyerName}) & Diary.`);
  };

  const handleDownloadSlip = () => {
    const slipText = [
      '========================================',
      '        BS VAANI — MANDI PATTI SLIP     ',
      '========================================',
      `Date:       ${new Date().toLocaleString('en-IN')}`,
      `Market:     ${marketLocation}`,
      `Seller:     ${sellerName}`,
      `Buyer:      ${buyerName}`,
      '----------------------------------------',
      `Produce:    ${cropOrItem}`,
      `Weight:     ${bagCountStr} Bags/Crates x ${kgPerBagStr} kg = ${calc.totalWeightKg} kg`,
      `Billing:    ${calc.qty} ${unit} x Rs.${calc.rate}`,
      `Gross Amt:  Rs.${calc.grossAmount.toLocaleString('en-IN')}`,
      '----------------------------------------',
      `Commission (${calc.commPct}%): -Rs.${calc.commissionAmount.toLocaleString('en-IN')}`,
      `Hamali:              -Rs.${calc.hamali.toLocaleString('en-IN')}`,
      `Weighing Fee:        -Rs.${calc.weighing.toLocaleString('en-IN')}`,
      `Transport:           -Rs.${calc.transport.toLocaleString('en-IN')}`,
      '========================================',
      `NET PAYABLE:         Rs.${calc.netPayable.toLocaleString('en-IN')}`,
      '========================================',
      `Notes: ${notes}`,
    ].join('\n');

    const blob = new Blob([slipText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bs-vaani-patti-slip-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pattiSpeakId = 'quick-patti-total-speech';
  const isSpeaking = speakingId === pattiSpeakId;
  const pattiSpeech = `Mandi Patti Slip for ${cropOrItem} between ${sellerName} and ${buyerName}: ${calc.qty} ${unit} at rupees ${calc.rate} equals gross rupees ${calc.grossAmount}. After total deductions of rupees ${calc.totalDeductions}, Net Payable is rupees ${calc.netPayable}.`;

  return (
    <section
      id="records-patti"
      className="scroll-mt-32 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#0F5132] border border-emerald-200/70">
            <ReceiptText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              {uiLabels.pattiHeading}
            </h2>
            <p className="text-xs text-slate-500">{uiLabels.pattiSubtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSpeak(pattiSpeakId, pattiSpeech)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              isSpeaking
                ? 'bg-red-600 text-white'
                : 'border border-emerald-200 bg-emerald-50 text-[#0F5132] hover:bg-[#0F5132] hover:text-white'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop Patti Audio
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                Speak Patti Total
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowPrintModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save Slip
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Left: Voice-Enabled Patti Form */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <SmartInput
              id="patti-seller"
              label="Seller / Farmer Name"
              value={sellerName}
              onChange={setSellerName}
              language={language}
              placeholder="Farmer Name"
            />
            <SmartInput
              id="patti-buyer"
              label="Buyer / Mandi Trader Name"
              value={buyerName}
              onChange={setBuyerName}
              language={language}
              placeholder="Buyer / Trader Name"
            />
            <div className="sm:col-span-2">
              <SmartInput
                id="patti-crop"
                label="Crop / Variety"
                value={cropOrItem}
                onChange={setCropOrItem}
                language={language}
                clearable
              />
            </div>

            {/* Bag / Crate Weight Calculator */}
            <SmartInput
              id="patti-bags"
              label="Bags / Crates Count"
              value={bagCountStr}
              onChange={(v) => handleBagCalcChange(v, kgPerBagStr)}
              language={language}
              numericOnly
              helperText={`Total Weight: ${calc.totalWeightKg} kg`}
            />
            <SmartInput
              id="patti-kg-per-bag"
              label="Kg per Bag / Crate"
              value={kgPerBagStr}
              onChange={(v) => handleBagCalcChange(bagCountStr, v)}
              language={language}
              numericOnly
              helperText="Auto-updates billing quantity"
            />

            <div className="flex gap-2">
              <div className="flex-1">
                <SmartInput
                  id="patti-qty"
                  label="Billing Quantity"
                  value={manualQtyStr}
                  onChange={setManualQtyStr}
                  language={language}
                  numericOnly
                />
              </div>
              <div className="w-28">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Unit</label>
                <select
                  aria-label="Patti Billing Unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as SavedRecord['unit'])}
                  className="h-11 w-full rounded-xl border border-slate-300/90 bg-white px-2.5 text-sm font-semibold text-slate-800 cursor-pointer"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <SmartInput
              id="patti-rate"
              label={`Rate (₹ per ${unit})`}
              value={rateStr}
              onChange={setRateStr}
              language={language}
              numericOnly
            />

            <SmartInput
              id="patti-comm"
              label="Mandi Commission (%)"
              value={commissionStr}
              onChange={setCommissionStr}
              language={language}
              numericOnly
            />
            <SmartInput
              id="patti-hamali"
              label="Hamali / Loading (₹)"
              value={hamaliStr}
              onChange={setHamaliStr}
              language={language}
              numericOnly
            />
            <SmartInput
              id="patti-weighing"
              label="Weighing / Market Cess (₹)"
              value={weighingStr}
              onChange={setWeighingStr}
              language={language}
              numericOnly
            />
            <SmartInput
              id="patti-transport"
              label="Transport / Tempo Deduction (₹)"
              value={transportStr}
              onChange={setTransportStr}
              language={language}
              numericOnly
            />

            <div className="sm:col-span-2">
              <SmartInput
                id="patti-location"
                label="Mandi / Market Yard (GPS & Voice)"
                value={marketLocation}
                onChange={setMarketLocation}
                language={language}
                enableLocation
              />
            </div>
            <div className="sm:col-span-2">
              <SmartInput
                id="patti-notes"
                label="Slip Notes / Vehicle / Lot Number"
                value={notes}
                onChange={setNotes}
                language={language}
                multiline
                rows={2}
              />
            </div>
          </div>
        </div>

        {/* Right: Live Printable Patti Preview Card */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#0F5132]/25 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#0F5132]">
                  BS Vaani Digital Mandi Patti
                </p>
                <p className="text-xs text-slate-500">{marketLocation}</p>
              </div>
              <Calculator className="h-5 w-5 text-[#0F5132]" />
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Seller (Farmer):</span>
                <span className="font-bold text-slate-900">{sellerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Buyer (Trader):</span>
                <span className="font-bold text-slate-900">{buyerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Produce &amp; Weight:</span>
                <span className="font-bold text-slate-900">
                  {cropOrItem} ({calc.totalWeightKg} kg)
                </span>
              </div>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
              <div className="flex justify-between font-bold text-slate-900">
                <span>
                  Gross ({calc.qty} {unit} × ₹{calc.rate})
                </span>
                <span>₹{calc.grossAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Commission ({calc.commPct}%)</span>
                <span>-₹{calc.commissionAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Hamali &amp; Weighing</span>
                <span>-₹{(calc.hamali + calc.weighing).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Transport Deduction</span>
                <span>-₹{calc.transport.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-2.5 text-base font-extrabold text-[#0F5132]">
                <span>Net Payable</span>
                <span>₹{calc.netPayable.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {feedback && (
              <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0F5132]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSaveGalla}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F5132] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <Wallet className="h-3.5 w-3.5" />
                Save to Galla
              </button>
              <button
                type="button"
                onClick={handleSaveKhata}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#0F5132] bg-emerald-50 px-3 py-2.5 text-xs font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white transition-colors cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                Save to Khata
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  openWhatsAppShare(
                    buildPattiWhatsAppText({
                      language,
                      sellerName,
                      buyerName,
                      cropOrItem,
                      quantity: calc.qty,
                      unit,
                      rate: calc.rate,
                      grossAmount: calc.grossAmount,
                      totalDeductions: calc.totalDeductions,
                      netPayable: calc.netPayable,
                      marketLocation,
                      upiId,
                    }),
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
                    buildPattiWhatsAppText({
                      language,
                      sellerName,
                      buyerName,
                      cropOrItem,
                      quantity: calc.qty,
                      unit,
                      rate: calc.rate,
                      grossAmount: calc.grossAmount,
                      totalDeductions: calc.totalDeductions,
                      netPayable: calc.netPayable,
                      marketLocation,
                      upiId,
                    }),
                  );
                  setCopiedPatti(true);
                  window.setTimeout(() => setCopiedPatti(false), 2000);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedPatti ? <Check className="h-3.5 w-3.5 text-[#0F5132]" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                {copiedPatti ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadSlip}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Save .txt
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Clean Receipt Modal */}
      {showPrintModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Printable Mandi Patti Slip"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 print:border-black">
              <div>
                <h3 className="text-base font-extrabold text-[#0F5132]">
                  BS Vaani — Mandi Patti Receipt
                </h3>
                <p className="text-xs text-slate-500">
                  {marketLocation} · {new Date().toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 print:hidden cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Seller / Farmer:</span>
                <span className="font-bold text-slate-900">{sellerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Buyer / Trader:</span>
                <span className="font-bold text-slate-900">{buyerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Commodity:</span>
                <span className="font-bold text-slate-900">{cropOrItem}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Crate / Bag Weight:</span>
                <span className="font-bold text-slate-900">
                  {bagCountStr} × {kgPerBagStr} kg = {calc.totalWeightKg} kg
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-2">
                <span className="font-semibold text-slate-700">
                  Gross ({calc.qty} {unit} × ₹{calc.rate})
                </span>
                <span className="font-bold text-slate-900">
                  ₹{calc.grossAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Commission ({calc.commPct}%)</span>
                <span>-₹{calc.commissionAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Hamali + Weighing + Transport</span>
                <span>
                  -₹{(calc.hamali + calc.weighing + calc.transport).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between border-t-2 border-slate-900 pt-2.5 text-base font-extrabold text-[#0F5132]">
                <span>NET PAYABLE</span>
                <span>₹{calc.netPayable.toLocaleString('en-IN')}</span>
              </div>
              {notes && (
                <p className="pt-2 text-[11px] italic text-slate-500">Notes: {notes}</p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 print:hidden">
              <button
                type="button"
                onClick={handleDownloadSlip}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Save File
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
