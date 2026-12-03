import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  QrCode,
  Save,
  Trash2,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import type { AccountProfile, LanguageCode, QrBillingMode } from '../types/vaani';
import { SmartInput } from './SmartInput';

interface AccountModalProps {
  isOpen: boolean;
  account: AccountProfile;
  language: LanguageCode;
  backendSynced: boolean;
  onClose: () => void;
  onSaveAccount: (updated: AccountProfile) => Promise<boolean>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  account,
  language,
  backendSynced,
  onClose,
  onSaveAccount,
}) => {
  const [ownerName, setOwnerName] = useState(account.ownerName);
  const [businessName, setBusinessName] = useState(account.businessName);
  const [phone, setPhone] = useState(account.phone);
  const [location, setLocation] = useState(account.location);
  const [gstin, setGstin] = useState(account.gstin);
  const [upiId, setUpiId] = useState(account.upiId);
  const [upiPayeeName, setUpiPayeeName] = useState(account.upiPayeeName);
  const [phonePeQrDataUrl, setPhonePeQrDataUrl] = useState(account.phonePeQrDataUrl);
  const [qrMode, setQrMode] = useState<QrBillingMode>(account.qrMode);
  const [leadHoursStr, setLeadHoursStr] = useState(String(account.defaultAlertLeadHours));
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const qrInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setOwnerName(account.ownerName);
    setBusinessName(account.businessName);
    setPhone(account.phone);
    setLocation(account.location);
    setGstin(account.gstin);
    setUpiId(account.upiId);
    setUpiPayeeName(account.upiPayeeName);
    setPhonePeQrDataUrl(account.phonePeQrDataUrl);
    setQrMode(account.qrMode);
    setLeadHoursStr(String(account.defaultAlertLeadHours));
    setSavedMsg(null);
  }, [isOpen, account]);

  if (!isOpen) return null;

  const handleQrFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSavedMsg('Please select a PNG, JPG, or WEBP QR code image.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setSavedMsg('QR image must be under 4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      setPhonePeQrDataUrl(result);
      setQrMode('uploaded_qr');
      setSavedMsg('PhonePe / Merchant QR loaded. Tap Save Profile to persist to data/db.json.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    const updated: AccountProfile = {
      ...account,
      ownerName: ownerName.trim() || 'Farmer Owner',
      businessName: businessName.trim() || 'Bhoomi Shakti Farm',
      phone: phone.trim(),
      location: location.trim(),
      gstin: gstin.trim(),
      upiId: upiId.trim() || 'bhoomishakti@ybl',
      upiPayeeName: upiPayeeName.trim() || businessName.trim() || 'Bhoomi Shakti',
      phonePeQrDataUrl,
      qrMode,
      defaultAlertLeadHours: Math.max(1, Number(leadHoursStr) || 12),
    };
    const ok = await onSaveAccount(updated);
    setSaving(false);
    setSavedMsg(
      ok
        ? 'Account & PhonePe QR saved to local backend (data/db.json) and synced.'
        : 'Saved locally (backend offline).',
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Account Profile and PhonePe UPI QR Setup"
    >
      <div className="my-4 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between bg-[#0F5132] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <UserCircle2 className="h-6 w-6" />
            <div>
              <h2 className="text-base font-extrabold">Account Profile &amp; PhonePe / UPI QR Setup</h2>
              <p className="text-xs text-emerald-100">
                Persisted to local Node backend (data/db.json) for PC &amp; mobile LAN sync
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Account Modal"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="max-h-[82vh] overflow-y-auto p-5 space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#0F5132]">
              <Cloud className="h-4 w-4" />
              Backend Sync Status: {backendSynced ? 'Connected to data/db.json' : 'Local Fallback Mode'}
            </span>
            <span className="text-[11px] font-semibold text-slate-600">
              All fields voice-enabled
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <SmartInput
              id="acc-owner"
              label="Owner Name"
              value={ownerName}
              onChange={setOwnerName}
              language={language}
              placeholder="Manjunath Reddy"
            />
            <SmartInput
              id="acc-business"
              label="Farm / Shop / Mandi Name"
              value={businessName}
              onChange={setBusinessName}
              language={language}
              placeholder="Bhoomi Shakti Farm & Agro Mart"
            />
            <SmartInput
              id="acc-phone"
              label="Phone Number"
              value={phone}
              onChange={setPhone}
              language={language}
              placeholder="98450-12345"
            />
            <SmartInput
              id="acc-location"
              label="Location / Market (GPS & Voice)"
              value={location}
              onChange={setLocation}
              language={language}
              enableLocation
              placeholder="Kolar / Bangarapet, Karnataka"
            />
            <SmartInput
              id="acc-upi-id"
              label="PhonePe / UPI ID (VPA)"
              value={upiId}
              onChange={setUpiId}
              language={language}
              placeholder="bhoomishakti@ybl"
            />
            <SmartInput
              id="acc-upi-payee"
              label="UPI Payee Name"
              value={upiPayeeName}
              onChange={setUpiPayeeName}
              language={language}
              placeholder="Bhoomi Shakti Farm"
            />
            <SmartInput
              id="acc-gstin"
              label="GSTIN (Optional)"
              value={gstin}
              onChange={setGstin}
              language={language}
              placeholder="29ABCDE1234F1Z5"
            />
            <SmartInput
              id="acc-lead-hours"
              label="Default Harvest Alert Lead (Hours)"
              value={leadHoursStr}
              onChange={setLeadHoursStr}
              language={language}
              numericOnly
              placeholder="12"
            />
          </div>

          {/* QR Billing Mode Toggle */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800">
              <QrCode className="h-4 w-4 text-[#0F5132]" />
              QR Billing Mode
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setQrMode('dynamic_upi')}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  qrMode === 'dynamic_upi'
                    ? 'border-[#0F5132] bg-emerald-50 ring-2 ring-[#0F5132]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-extrabold text-slate-900">
                  Dynamic Amount-Locked UPI QR
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Auto-generates scannable QR with exact bill ₹ prefilled in PhonePe/GPay.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setQrMode('uploaded_qr')}
                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  qrMode === 'uploaded_qr'
                    ? 'border-[#0F5132] bg-emerald-50 ring-2 ring-[#0F5132]/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-extrabold text-slate-900">
                  Uploaded PhonePe Merchant QR
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Prints your uploaded PhonePe / GPay / BharatPe standee QR directly on bills.
                </p>
              </button>
            </div>

            {/* Drag-and-Drop / Picker PhonePe Merchant QR Uploader */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleQrFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                dragActive
                  ? 'border-[#0F5132] bg-emerald-50'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {phonePeQrDataUrl ? (
                <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between sm:text-left">
                  <div className="flex items-center gap-3">
                    <img
                      src={phonePeQrDataUrl}
                      alt="Uploaded PhonePe Merchant QR Preview"
                      className="h-24 w-24 rounded-xl border border-slate-200 object-contain bg-white p-1"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#0F5132]">
                        PhonePe / Merchant QR Uploaded
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Ready to print on every generated bill when Uploaded QR mode is active.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => qrInputRef.current?.click()}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhonePeQrDataUrl('');
                        setQrMode('dynamic_upi');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 py-2">
                  <Upload className="mx-auto h-6 w-6 text-[#0F5132]" />
                  <p className="text-xs font-bold text-slate-800">
                    Drag &amp; drop your PhonePe / GPay / BharatPe Merchant QR image here
                  </p>
                  <button
                    type="button"
                    onClick={() => qrInputRef.current?.click()}
                    className="rounded-lg border border-[#0F5132] bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-[#0F5132] hover:bg-[#0F5132] hover:text-white cursor-pointer"
                  >
                    Upload Merchant QR Image
                  </button>
                </div>
              )}

              <input
                ref={qrInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleQrFile(e.target.files?.[0])}
                className="hidden"
              />
            </div>
          </div>

          {savedMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#0F5132]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5132] px-5 py-2 text-xs font-bold text-white hover:bg-[#0a3b24] disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Account & QR Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
