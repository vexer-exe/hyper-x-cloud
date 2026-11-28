"use client";

import React, { useState } from "react";
import { Copy, Edit3, Plus, Trash2, Upload } from "lucide-react";
import { notifySiteSync } from "@/components/admin/AdminPlansAndPricing";
import type {
  AdminUserPublic,
  FaqItem,
  MediaItem,
  NavigationItem,
  ServerFeature,
  Testimonial,
} from "@/types/database";

export function AdminFeaturesPanel({
  features,
  onReload,
}: {
  features: ServerFeature[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<ServerFeature> | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/features", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
    notifySiteSync();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/features?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-white">Features</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({ title: "", description: "", icon: "Zap", section: "strip", is_enabled: true, sort_order: features.length + 1 })
          }
          className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Feature
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="liquid-glass-elevated p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Title"
              value={editing.title || ""}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <select
              value={editing.icon || "Zap"}
              onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            >
              {["Zap", "ShieldCheck", "Sliders", "Globe", "Headphones", "Cpu", "HardDrive", "CheckCircle2"].map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </select>
            <select
              value={editing.section || "strip"}
              onChange={(e) => setEditing({ ...editing, section: e.target.value as "strip" | "why_choose_us" })}
              className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
            >
              <option value="strip">Feature Strip</option>
              <option value="why_choose_us">Why Choose Us Checklist</option>
            </select>
          </div>
          <input
            placeholder="Description"
            value={editing.description || ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-3 py-2 text-xs text-white/60">Cancel</button>
            <button type="submit" className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Save</button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {features.map((f) => (
          <div key={f.id} className="liquid-glass p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-white">
                {f.title} <span className="text-[11px] font-mono text-white/45 ml-2">[{f.section}]</span>
              </div>
              {f.description && <p className="text-xs text-white/55">{f.description}</p>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(f)} className="p-2 rounded-lg bg-white/10 text-white cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => remove(f.id)} className="p-2 rounded-lg bg-red-500/15 text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTestimonialsPanel({
  testimonials,
  onReload,
}: {
  testimonials: Testimonial[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/testimonials", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
    notifySiteSync();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/testimonials?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-white">Testimonials</h2>
        <button
          type="button"
          onClick={() =>
            setEditing({ customer_name: "", customer_role: "", customer_image: "", review_text: "", rating: 5, is_enabled: true, sort_order: testimonials.length + 1 })
          }
          className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="liquid-glass-elevated p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Customer Name" value={editing.customer_name || ""} onChange={(e) => setEditing({ ...editing, customer_name: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
            <input placeholder="Role / Company" value={editing.customer_role || ""} onChange={(e) => setEditing({ ...editing, customer_role: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
            <input type="number" min={1} max={5} value={editing.rating ?? 5} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          </div>
          <input placeholder="Avatar Image URL" value={editing.customer_image || ""} onChange={(e) => setEditing({ ...editing, customer_image: e.target.value })} className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          <textarea required rows={2} placeholder="Review text" value={editing.review_text || ""} onChange={(e) => setEditing({ ...editing, review_text: e.target.value })} className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-3 py-2 text-xs text-white/60">Cancel</button>
            <button type="submit" className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Save</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testimonials.map((t) => (
          <div key={t.id} className="liquid-glass p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="font-bold text-white text-sm">{t.customer_name} <span className="text-xs font-normal text-white/50">• {t.customer_role}</span></div>
              <p className="text-xs text-white/70 mt-1">{t.review_text}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(t)} className="p-2 rounded-lg bg-white/10 text-white cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => remove(t.id)} className="p-2 rounded-lg bg-red-500/15 text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminFaqPanel({
  items,
  onReload,
}: {
  items: FaqItem[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<FaqItem> | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/faq", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
    notifySiteSync();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/faq?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-white">FAQ Management</h2>
        <button
          type="button"
          onClick={() => setEditing({ question: "", answer: "", is_visible: true, sort_order: items.length + 1 })}
          className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="liquid-glass-elevated p-5 space-y-3">
          <input required placeholder="Question" value={editing.question || ""} onChange={(e) => setEditing({ ...editing, question: e.target.value })} className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          <textarea required rows={3} placeholder="Answer" value={editing.answer || ""} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-white/80">
              <input type="checkbox" checked={editing.is_visible !== false} onChange={(e) => setEditing({ ...editing, is_visible: e.target.checked })} />
              Visible on website
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-3 py-2 text-xs text-white/60">Cancel</button>
              <button type="submit" className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Save FAQ</button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {items.map((item) => (
          <div key={item.id} className="liquid-glass p-4 flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-white">{item.question}</div>
              <p className="text-xs text-white/60 mt-1">{item.answer}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => setEditing(item)} className="p-2 rounded-lg bg-white/10 text-white cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => remove(item.id)} className="p-2 rounded-lg bg-red-500/15 text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminNavigationPanel({
  items,
  onReload,
}: {
  items: NavigationItem[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Partial<NavigationItem> | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await fetch("/api/admin/navigation", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setEditing(null);
    await onReload();
    notifySiteSync();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/navigation?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
    notifySiteSync();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-white">Navigation & Footer Links</h2>
        <button
          type="button"
          onClick={() => setEditing({ label: "", href: "#", placement: "header", is_enabled: true, sort_order: items.length + 1 })}
          className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Link
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="liquid-glass-elevated p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
          <input required placeholder="Label" value={editing.label || ""} onChange={(e) => setEditing({ ...editing, label: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          <input required placeholder="Href (#pricing)" value={editing.href || ""} onChange={(e) => setEditing({ ...editing, href: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
          <select value={editing.placement || "header"} onChange={(e) => setEditing({ ...editing, placement: e.target.value as NavigationItem["placement"] })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white">
            <option value="header">Header</option>
            <option value="hosting_dropdown">Hosting Dropdown</option>
            <option value="footer_nav">Footer Navigation</option>
            <option value="footer_hosting">Footer Hosting</option>
            <option value="footer_legal">Footer Legal</option>
          </select>
          <button type="submit" className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Save Link</button>
        </form>
      )}

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="liquid-glass p-3.5 flex items-center justify-between gap-3 text-sm">
            <div>
              <span className="font-semibold text-white">{item.label}</span>
              <span className="text-xs text-white/45 ml-2">{item.href}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white/70 ml-2">{item.placement}</span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(item)} className="p-1.5 rounded-lg bg-white/10 text-white cursor-pointer"><Edit3 className="w-3.5 h-3.5" /></button>
              <button type="button" onClick={() => remove(item.id)} className="p-1.5 rounded-lg bg-red-500/15 text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminMediaPanel({
  media,
  onReload,
}: {
  media: MediaItem[];
  onReload: () => Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    await fetch("/api/admin/media", { method: "POST", body: fd });
    setUploading(false);
    await onReload();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white">Media Library</h2>
          <p className="text-xs text-white/60">Upload server images, logos, and avatars (max 5 MB).</p>
        </div>
        <label className="hx-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {media.map((m) => (
          <div key={m.id} className="liquid-glass p-3 space-y-2">
            <img src={m.url} alt={m.filename} className="w-full h-28 object-cover rounded-xl bg-black/40" />
            <div className="text-xs font-medium text-white truncate">{m.filename}</div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(m.url)}
                className="text-[11px] px-2 py-1 rounded bg-white/10 text-white/80 flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" /> Copy URL
              </button>
              <button
                type="button"
                onClick={() => remove(m.id)}
                className="p-1.5 rounded bg-red-500/15 text-red-200 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {media.length === 0 && (
          <div className="col-span-full liquid-glass p-8 text-center text-xs text-white/50">
            No uploaded media yet. Upload an image above to use in plans, logos, or testimonials.
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminUsersPanel({
  users,
  onReload,
}: {
  users: AdminUserPublic[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState({ email: "", full_name: "", role: "admin", password: "" });
  const [error, setError] = useState("");

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const j = (await res.json()) as { error?: string };
      setError(j.error || "Failed to create user");
      return;
    }
    setForm({ email: "", full_name: "", role: "admin", password: "" });
    await onReload();
  };

  const toggleActive = async (u: AdminUserPublic) => {
    await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
    });
    await onReload();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onReload();
  };

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-extrabold text-white">User Management</h2>
      <form onSubmit={createUser} className="liquid-glass-elevated p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
        <input required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white">
          <option value="admin">Admin</option>
          <option value="editor">Editor</option>
          <option value="superadmin">Superadmin</option>
        </select>
        <input required type="password" minLength={8} placeholder="Password (8+ chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm text-white" />
        <button type="submit" className="hx-btn-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Add User</button>
      </form>
      {error && <div className="text-xs text-red-300">{error}</div>}

      <div className="space-y-2.5">
        {users.map((u) => (
          <div key={u.id} className="liquid-glass p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-white">{u.full_name} <span className="text-xs font-normal text-white/55">({u.email})</span></div>
              <div className="text-[11px] text-white/50 uppercase tracking-wider">{u.role} • {u.is_active ? "Active" : "Suspended"}</div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => toggleActive(u)} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white cursor-pointer">
                {u.is_active ? "Disable" : "Enable"}
              </button>
              <button type="button" onClick={() => remove(u.id)} className="p-2 rounded-lg bg-red-500/15 text-red-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
