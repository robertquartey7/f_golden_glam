"use client";

import { useEffect, useState } from "react";

type SettingsForm = {
  businessName: string;
  studioLabel: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  cashAppDetails: string;
  zelleDetails: string;
  instagramHandle: string;
  depositPercent: number;
};

const EMPTY: SettingsForm = {
  businessName: "",
  studioLabel: "",
  address: "",
  contactPhone: "",
  contactEmail: "",
  cashAppDetails: "",
  zelleDetails: "",
  instagramHandle: "",
  depositPercent: 50,
};

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsForm>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        const s = data.settings;
        setForm({
          businessName: s.businessName ?? "",
          studioLabel: s.studioLabel ?? "",
          address: s.address ?? "",
          contactPhone: s.contactPhone ?? "",
          contactEmail: s.contactEmail ?? "",
          cashAppDetails: s.cashAppDetails ?? "",
          zelleDetails: s.zelleDetails ?? "",
          instagramHandle: s.instagramHandle ?? "",
          depositPercent: s.depositPercent ?? 50,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not save settings");
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-style-body-sm text-on-surface-variant">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-style-headline-md text-on-surface">Settings</h1>
        <p className="text-style-body-sm text-on-surface-variant">
          Business contact information, offline deposit details, and the required deposit amount.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <fieldset className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
          <legend className="text-style-title-sm text-on-surface px-1">Business Info</legend>
          <Field label="Business Name">
            <input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="input"
            />
          </Field>
          <Field label="Studio Label">
            <input
              value={form.studioLabel}
              onChange={(e) => setForm({ ...form, studioLabel: e.target.value })}
              className="input"
            />
          </Field>
          <Field label="Address">
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input"
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Contact Phone">
              <input
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="input"
              />
            </Field>
            <Field label="Contact Email">
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="input"
              />
            </Field>
          </div>
          <Field label="Instagram Handle (no @)">
            <input
              value={form.instagramHandle}
              onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
              className="input"
            />
          </Field>
        </fieldset>

        <fieldset className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
          <legend className="text-style-title-sm text-on-surface px-1">Offline Deposit Details</legend>
          <p className="text-style-body-sm text-on-surface-variant">
            These details appear as plain text on the reservation page. Customers pay you directly outside the app; no payment is collected here.
          </p>
          <Field label="Cash App Details">
            <textarea
              rows={2}
              placeholder="$Cashtag or other instructions"
              value={form.cashAppDetails}
              onChange={(e) => setForm({ ...form, cashAppDetails: e.target.value })}
              className="input"
            />
          </Field>
          <Field label="Zelle Details">
            <textarea
              rows={2}
              placeholder="Name and phone number or email associated with Zelle"
              value={form.zelleDetails}
              onChange={(e) => setForm({ ...form, zelleDetails: e.target.value })}
              className="input"
            />
          </Field>
        </fieldset>

        <fieldset className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
          <legend className="text-style-title-sm text-on-surface px-1">Deposit Policy</legend>
          <Field label="Deposit Percent (%)">
            <input
              type="number"
              min={0}
              max={100}
              value={form.depositPercent}
              onChange={(e) => setForm({ ...form, depositPercent: Number(e.target.value) })}
              className="input"
            />
          </Field>
        </fieldset>

        {error && <p className="text-style-body-sm text-error">{error}</p>}
        {saved && <p className="text-style-body-sm text-primary">Settings saved.</p>}

        <div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-primary-container via-primary to-secondary text-on-primary text-style-label-md uppercase font-semibold disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-style-label-sm text-on-surface-variant uppercase">
      {label}
      {children}
    </label>
  );
}
