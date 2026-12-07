"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { formatSek } from "@/lib/format";

type ServiceRow = {
  id: string;
  name: string;
  description: string;
  priceSek: number;
  durationLabel: string;
  durationMin: number;
  imageUrl: string | null;
  badge: string | null;
  featured: boolean;
  active: boolean;
  sortOrder: number;
};

type AddOnRow = {
  id: string;
  name: string;
  description: string;
  priceSek: number;
  active: boolean;
  sortOrder: number;
};

const EMPTY_SERVICE = {
  name: "",
  description: "",
  priceSek: 0,
  durationLabel: "",
  durationMin: 60,
  imageUrl: "",
  badge: "",
  featured: false,
  active: true,
  sortOrder: 0,
};

const EMPTY_ADDON = { name: "", description: "", priceSek: 0, active: true, sortOrder: 0 };

export default function AdminServicesPage() {
  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-style-headline-md text-on-surface">Services &amp; Add-ons</h1>
        <p className="text-style-body-sm text-on-surface-variant">
          What clients see and book from the home page.
        </p>
      </div>
      <ServiceManager />
      <AddOnManager />
    </div>
  );
}

function ServiceManager() {
  const [services, setServices] = useState<ServiceRow[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [creating, setCreating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/services")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setServices(data.services);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function startEdit(service: ServiceRow) {
    setEditingId(service.id);
    setCreating(false);
    setForm({
      name: service.name,
      description: service.description,
      priceSek: service.priceSek,
      durationLabel: service.durationLabel,
      durationMin: service.durationMin,
      imageUrl: service.imageUrl ?? "",
      badge: service.badge ?? "",
      featured: service.featured,
      active: service.active,
      sortOrder: service.sortOrder,
    });
  }

  function startCreate() {
    setCreating(true);
    setEditingId(null);
    setForm(EMPTY_SERVICE);
  }

  async function uploadImage(file: File) {
    setError(null);
    if (file.size > 5 * 1024 * 1024) {
      setError("Images must be 5 MB or smaller.");
      return;
    }

    setUploadingImage(true);
    const body = new FormData();
    body.set("image", file);
    try {
      const res = await fetch("/api/admin/services/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not upload image");
        return;
      }
      setForm((current) => ({ ...current, imageUrl: data.imageUrl }));
    } catch {
      setError("Could not upload image. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  }

  function cancel() {
    setEditingId(null);
    setCreating(false);
    setError(null);
  }

  async function save() {
    setError(null);
    const url = editingId ? `/api/admin/services/${editingId}` : "/api/admin/services";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not save service");
      return;
    }
    cancel();
    reload();
  }

  async function toggleActive(service: ServiceRow) {
    await fetch(`/api/admin/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !service.active }),
    });
    reload();
  }

  async function remove(service: ServiceRow) {
    if (!confirm(`Delete "${service.name}"? This can't be undone.`)) return;
    const res = await fetch(`/api/admin/services/${service.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    reload();
  }

  const showForm = creating || editingId !== null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-style-title-md text-on-surface">Services</h2>
        {!showForm && (
          <button
            onClick={startCreate}
            className="text-style-label-sm text-primary uppercase hover:underline"
          >
            + Add Service
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <TextField
              label="Badge (optional)"
              value={form.badge}
              onChange={(v) => setForm({ ...form, badge: v })}
            />
            <NumberField
              label="Price (SEK)"
              value={form.priceSek}
              onChange={(v) => setForm({ ...form, priceSek: v })}
            />
            <TextField
              label="Duration Label"
              value={form.durationLabel}
              onChange={(v) => setForm({ ...form, durationLabel: v })}
              placeholder="e.g. 2h 30m"
            />
            <NumberField
              label="Duration (minutes)"
              value={form.durationMin}
              onChange={(v) => setForm({ ...form, durationMin: v })}
            />
            <NumberField
              label="Sort Order"
              value={form.sortOrder}
              onChange={(v) => setForm({ ...form, sortOrder: v })}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative h-28 w-28 overflow-hidden rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
              {form.imageUrl ? (
                <Image
                  src={form.imageUrl}
                  alt={form.name ? `${form.name} service preview` : "Service image preview"}
                  fill
                  sizes="112px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <span className="material-symbols-outlined text-[32px]">image</span>
              )}
            </div>
            <div className="flex flex-col items-start gap-2">
              <label className="text-style-label-sm text-on-surface-variant uppercase">
                Service Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    if (file) void uploadImage(file);
                    event.currentTarget.value = "";
                  }}
                  className="mt-1 block max-w-full text-style-body-sm normal-case file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-on-primary"
                />
              </label>
              <p className="text-style-body-sm text-on-surface-variant">JPG, PNG, or WebP up to 5 MB.</p>
              {form.imageUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, imageUrl: "" })}
                  className="text-style-label-sm text-error uppercase hover:underline"
                >
                  Remove Image
                </button>
              )}
              {uploadingImage && (
                <p className="text-style-body-sm text-on-surface-variant">Uploading image…</p>
              )}
            </div>
          </div>
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-style-body-sm text-on-surface">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="accent-primary"
              />
              Featured (large card)
            </label>
            <label className="flex items-center gap-2 text-style-body-sm text-on-surface">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-primary"
              />
              Active
            </label>
          </div>
          {error && <p className="text-style-body-sm text-error">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={save}
              disabled={uploadingImage}
              className="px-4 py-2 rounded-full bg-primary text-on-primary text-style-label-sm uppercase"
            >
              Save
            </button>
            <button
              onClick={cancel}
              className="px-4 py-2 rounded-full bg-surface-container-high text-on-surface text-style-label-sm uppercase"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {services?.map((service) => (
          <div key={service.id} className="bg-surface-container rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
                {service.imageUrl ? (
                  <Image src={service.imageUrl} alt="" fill sizes="56px" unoptimized className="object-cover" />
                ) : (
                  <span className="material-symbols-outlined">image</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-style-title-sm text-on-surface">
                  {service.name} {!service.active && <span className="text-on-surface-variant">(inactive)</span>}
                </p>
                <p className="text-style-body-sm text-on-surface-variant">
                  {formatSek(service.priceSek)} • {service.durationLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleActive(service)}
                className="px-3 py-1.5 rounded-full bg-surface-container-high text-style-label-sm uppercase"
              >
                {service.active ? "Deactivate" : "Activate"}
              </button>
              <button
                onClick={() => startEdit(service)}
                className="px-3 py-1.5 rounded-full bg-surface-container-high text-style-label-sm uppercase"
              >
                Edit
              </button>
              <button
                onClick={() => remove(service)}
                className="px-3 py-1.5 rounded-full bg-error-container/20 text-error text-style-label-sm uppercase"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function AddOnManager() {
  const [addOns, setAddOns] = useState<AddOnRow[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_ADDON);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/addons")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setAddOns(data.addOns);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function startEdit(addOn: AddOnRow) {
    setEditingId(addOn.id);
    setCreating(false);
    setForm({
      name: addOn.name,
      description: addOn.description,
      priceSek: addOn.priceSek,
      active: addOn.active,
      sortOrder: addOn.sortOrder,
    });
  }

  function cancel() {
    setEditingId(null);
    setCreating(false);
    setError(null);
  }

  async function save() {
    setError(null);
    const url = editingId ? `/api/admin/addons/${editingId}` : "/api/admin/addons";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not save add-on");
      return;
    }
    cancel();
    setForm(EMPTY_ADDON);
    reload();
  }

  async function remove(addOn: AddOnRow) {
    if (!confirm(`Delete "${addOn.name}"?`)) return;
    const res = await fetch(`/api/admin/addons/${addOn.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      return;
    }
    reload();
  }

  const showForm = creating || editingId !== null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-style-title-md text-on-surface">Add-ons</h2>
        {!showForm && (
          <button
            onClick={() => {
              setCreating(true);
              setForm(EMPTY_ADDON);
            }}
            className="text-style-label-sm text-primary uppercase hover:underline"
          >
            + Add Add-on
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-surface-container rounded-xl p-4 flex flex-col gap-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <TextField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <NumberField
              label="Price (SEK)"
              value={form.priceSek}
              onChange={(v) => setForm({ ...form, priceSek: v })}
            />
          </div>
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
          />
          {error && <p className="text-style-body-sm text-error">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={save}
              className="px-4 py-2 rounded-full bg-primary text-on-primary text-style-label-sm uppercase"
            >
              Save
            </button>
            <button
              onClick={cancel}
              className="px-4 py-2 rounded-full bg-surface-container-high text-on-surface text-style-label-sm uppercase"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {addOns?.map((addOn) => (
          <div key={addOn.id} className="bg-surface-container rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-style-title-sm text-on-surface">{addOn.name}</p>
              <p className="text-style-body-sm text-on-surface-variant">{formatSek(addOn.priceSek)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => startEdit(addOn)}
                className="px-3 py-1.5 rounded-full bg-surface-container-high text-style-label-sm uppercase"
              >
                Edit
              </button>
              <button
                onClick={() => remove(addOn)}
                className="px-3 py-1.5 rounded-full bg-error-container/20 text-error text-style-label-sm uppercase"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-style-label-sm text-on-surface-variant uppercase">
      {label}
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface-container-low text-on-surface text-style-body-md normal-case px-3 py-2 rounded-lg"
      />
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-style-label-sm text-on-surface-variant uppercase">
      {label}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="bg-surface-container-low text-on-surface text-style-body-md normal-case px-3 py-2 rounded-lg"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-style-label-sm text-on-surface-variant uppercase">
      {label}
      <textarea
        value={value}
        rows={2}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface-container-low text-on-surface text-style-body-md normal-case px-3 py-2 rounded-lg resize-none"
      />
    </label>
  );
}
