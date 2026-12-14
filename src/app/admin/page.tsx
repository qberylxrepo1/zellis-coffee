"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  Lock,
  LogOut,
  Package,
  Plus,
  Power,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/data/menu";
import type { ManagedMenuItem } from "@/lib/menu-store";
import type { OrderStatus, StoredOrder } from "@/lib/orders";
import { formatRM } from "@/lib/pricing";

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-800 border-amber-200",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  preparing: "bg-sky-100 text-sky-800 border-sky-200",
  dispatched: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-stone-200 text-stone-700 border-stone-300",
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Pending Payment",
  paid: "Paid",
  preparing: "Preparing",
  dispatched: "Dispatched (Rider)",
  completed: "Completed",
};

interface ProductFormState {
  name: string;
  price: string;
  categories: string[];
  description: string;
  image: string;
  badge: string;
  available: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  price: "",
  categories: ["coffee"],
  description: "",
  image: "",
  badge: "",
  available: true,
};

export default function AdminPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<"products" | "orders">(
    "products"
  );

  // Products state
  const [items, setItems] = useState<ManagedMenuItem[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [editingItem, setEditingItem] = useState<ManagedMenuItem | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);

  // Orders & Store settings state
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const lastOrderCountRef = useRef<number | null>(null);
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);

  const [storeOpen, setStoreOpen] = useState(true);
  const [closedMessage, setClosedMessage] = useState(
    "We are temporarily closed today. Please check back soon."
  );
  const [savingStore, setSavingStore] = useState(false);

  const playOrderChime = useCallback(() => {
    try {
      const ctx = new window.AudioContext();
      const now = ctx.currentTime;
      [880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.18, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.35);
      });
    } catch {
      // Ignore audio block before user gesture
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [menuRes, ordersRes, storeRes] = await Promise.all([
        fetch("/api/menu", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/store-settings", { cache: "no-store" }),
      ]);
      if (menuRes.ok) {
        const mData = (await menuRes.json()) as { items: ManagedMenuItem[] };
        setItems(mData.items ?? []);
      }
      if (ordersRes.ok) {
        const oData = (await ordersRes.json()) as { orders: StoredOrder[] };
        const nextOrders = oData.orders ?? [];
        lastOrderCountRef.current = nextOrders.length;
        setOrders(nextOrders);
      }
      if (storeRes.ok) {
        const sData = (await storeRes.json()) as {
          isOpen?: boolean;
          closedMessage?: string;
        };
        if (typeof sData.isOpen === "boolean") setStoreOpen(sData.isOpen);
        if (sData.closedMessage) setClosedMessage(sData.closedMessage);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // 10s auto-poll for new incoming orders + chime alert
  useEffect(() => {
    if (!unlocked) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (!res.ok) return;
        const oData = (await res.json()) as { orders: StoredOrder[] };
        const nextOrders = oData.orders ?? [];
        if (
          lastOrderCountRef.current !== null &&
          nextOrders.length > lastOrderCountRef.current &&
          soundEnabled
        ) {
          playOrderChime();
        }
        lastOrderCountRef.current = nextOrders.length;
        setOrders(nextOrders);
      } catch {
        // Ignore transient poll error
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [unlocked, soundEnabled, playOrderChime]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean; username?: string } | null) => {
        if (!active) return;
        if (data?.authenticated) {
          setUnlocked(true);
          setLoggedInUser(data.username ?? "admin");
          void loadAll();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [loadAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        username?: string;
        error?: string;
      };
      if (!res.ok) {
        setLoginError(data.error ?? "Login gagal.");
        return;
      }
      setUnlocked(true);
      setLoggedInUser(data.username ?? username);
      void loadAll();
    } catch {
      setLoginError("Ralat rangkaian semasa login.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setUnlocked(false);
    setLoggedInUser("");
    setPassword("");
  }

  function openNewProductModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setUploadError("");
    setShowCreateForm(true);
  }

  function openEditProductModal(item: ManagedMenuItem) {
    setEditingItem(item);
    setForm({
      name: item.name,
      price: String(item.price),
      categories: item.categories?.length ? item.categories : ["coffee"],
      description: item.description,
      image: item.image,
      badge: item.badge ?? "",
      available: item.available !== false,
    });
    setUploadError("");
    setShowCreateForm(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error ?? "Failed to upload image.");
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url! }));
    } catch {
      setUploadError("Network error while uploading image.");
    } finally {
      setUploadingImage(false);
    }
  }

  function toggleFormCategory(catId: string) {
    setForm((prev) => {
      const exists = prev.categories.includes(catId);
      const next = exists
        ? prev.categories.filter((c) => c !== catId)
        : [...prev.categories, catId];
      return { ...prev, categories: next };
    });
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.price || form.categories.length === 0) return;
    setSavingProduct(true);
    try {
      if (editingItem) {
        const res = await fetch(
          `/api/menu/${encodeURIComponent(editingItem.id)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: form.name.trim(),
              price: Number(form.price),
              categories: form.categories,
              description: form.description.trim(),
              image: form.image.trim() || editingItem.image,
              badge: form.badge.trim() || undefined,
              available: form.available,
            }),
          }
        );
        if (res.ok) {
          const { item } = (await res.json()) as { item: ManagedMenuItem };
          setItems((prev) => prev.map((x) => (x.id === item.id ? item : x)));
          setShowCreateForm(false);
        }
      } else {
        const res = await fetch("/api/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.trim(),
            price: Number(form.price),
            categories: form.categories,
            description: form.description.trim(),
            image: form.image.trim(),
            badge: form.badge.trim() || undefined,
            available: form.available,
          }),
        });
        if (res.ok) {
          const { item } = (await res.json()) as { item: ManagedMenuItem };
          setItems((prev) => [item, ...prev]);
          setShowCreateForm(false);
        }
      }
    } finally {
      setSavingProduct(false);
    }
  }

  async function toggleAvailability(item: ManagedMenuItem) {
    const nextAvail = item.available === false;
    const res = await fetch(`/api/menu/${encodeURIComponent(item.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: nextAvail }),
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, available: nextAvail } : x))
      );
    }
  }

  async function handleDeleteProduct(id: string) {
    const res = await fetch(`/api/menu/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
    }
  }

  async function setOrderStatus(orderId: string, status: OrderStatus) {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status } : o))
      );
    }
  }

  async function handleDispatchRider(orderId: string) {
    setDispatchingId(orderId);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderId)}/dispatch`,
        { method: "POST" }
      );
      if (res.ok) {
        const data = (await res.json()) as { order?: StoredOrder };
        if (data.order) {
          setOrders((prev) =>
            prev.map((o) => (o.orderId === orderId ? data.order! : o))
          );
        }
      }
    } finally {
      setDispatchingId(null);
    }
  }

  async function saveStoreSettings(nextOpen: boolean) {
    setSavingStore(true);
    try {
      const res = await fetch("/api/store-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOpen: nextOpen, closedMessage }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          isOpen: boolean;
          closedMessage: string;
        };
        setStoreOpen(data.isOpen);
        setClosedMessage(data.closedMessage);
      }
    } finally {
      setSavingStore(false);
    }
  }

  const filteredProducts = items.filter((item) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFDF5] p-4">
        <p className="text-sm font-bold text-[#6D4C41]">Loading Admin...</p>
      </main>
    );
  }

  if (!unlocked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFDF5] p-4">
        <div className="w-full max-w-sm rounded-3xl border border-amber-200 bg-white p-7 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3E2723] text-[#FBBF24]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-center text-xl font-extrabold text-[#3E2723]">
            Zellis Coffee Admin
          </h1>
          <p className="mt-1 text-center text-xs text-[#6D4C41]">
            Log masuk untuk tambah/ubah produk &amp; urus pesanan
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#6D4C41] mb-1">
                Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 text-sm font-semibold text-[#3E2723] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6D4C41] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-amber-200 px-3.5 py-2.5 pr-10 text-sm font-semibold text-[#3E2723] focus:border-[#F59E0B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6D4C41] hover:text-[#3E2723]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-center text-xs font-semibold text-red-600">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#F59E0B] py-2.5 text-sm font-extrabold text-white shadow transition hover:bg-amber-600 disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Login Admin"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold text-[#6D4C41] hover:text-[#3E2723]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-[#3E2723]">
      <header className="border-b border-amber-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/zellis-logo.png"
              alt="Zellis Coffee"
              className="h-10 w-10 shrink-0 rounded-full border border-amber-300/60 bg-black object-cover shadow-sm"
            />
            <div>
              <h1 className="text-lg font-extrabold">Zellis Coffee Admin</h1>
              <p className="text-xs text-[#6D4C41]">
                Signed in as <strong>{loggedInUser}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-[#FFFDF5] px-3.5 py-2 text-xs font-bold text-[#3E2723] hover:border-[#F59E0B]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3E2723] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#5D4037]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Store Open / Emergency Close + Sound Alert Bar */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              disabled={savingStore}
              onClick={() => saveStoreSettings(!storeOpen)}
              className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold shadow-sm transition ${
                storeOpen
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              {storeOpen ? "Store OPEN (Click to Close)" : "Store CLOSED (Click to Open)"}
            </button>
            <div className="flex flex-1 gap-2">
              <input
                type="text"
                value={closedMessage}
                onChange={(e) => setClosedMessage(e.target.value)}
                placeholder="Emergency closed message..."
                className="w-full rounded-xl border border-amber-200 px-3 py-1.5 text-xs focus:border-[#F59E0B] focus:outline-none"
              />
              <button
                type="button"
                disabled={savingStore}
                onClick={() => saveStoreSettings(storeOpen)}
                className="shrink-0 rounded-xl border border-amber-200 bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-[#3E2723] hover:bg-amber-200"
              >
                Save Msg
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playOrderChime();
            }}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold ${
              soundEnabled
                ? "border-amber-200 bg-[#FEF3C7] text-[#3E2723]"
                : "border-stone-200 bg-stone-100 text-stone-500"
            }`}
          >
            <Bell className="h-3.5 w-3.5" />
            {soundEnabled ? "10s Chime: ON" : "10s Chime: OFF"}
          </button>
        </div>

        {/* Admin Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-amber-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                activeTab === "products"
                  ? "bg-[#3E2723] text-white"
                  : "text-[#5D4037]"
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Products ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                activeTab === "orders"
                  ? "bg-[#3E2723] text-white"
                  : "text-[#5D4037]"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Orders ({orders.length})
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-amber-600"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          )}
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="mt-5 space-y-4">
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search products to edit..."
              className="w-full max-w-sm rounded-2xl border border-amber-200 bg-white px-4 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-xl bg-amber-50 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-extrabold text-[#3E2723]">
                          {item.name}
                        </h3>
                        <span className="tabular-nums shrink-0 text-sm font-extrabold text-[#F59E0B]">
                          {formatRM(item.price)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#6D4C41]">
                        {item.description}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {item.categories.map((catId) => (
                          <span
                            key={catId}
                            className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#3E2723]"
                          >
                            {MENU_CATEGORIES.find((c) => c.id === catId)?.label ?? catId}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-amber-100 pt-3">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(item)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        item.available !== false
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {item.available !== false ? "Available" : "Sold Out"}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditProductModal(item)}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-200 px-3 py-1 text-xs font-bold text-[#3E2723] hover:border-[#F59E0B]"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="mt-5">
            {orders.length === 0 ? (
              <div className="rounded-3xl border border-amber-200 bg-white p-12 text-center shadow-sm">
                <p className="text-base font-extrabold">No orders yet</p>
                <p className="mt-1 text-xs text-[#6D4C41]">
                  Place a test order from the storefront to see it appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {orders.map((order) => (
                  <div
                    key={order.orderId}
                    className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-sm font-extrabold text-[#3E2723]">
                            {order.orderId}
                          </span>
                          <p className="text-[11px] text-[#6D4C41]">
                            {new Date(order.createdAt).toLocaleString()} ·{" "}
                            {order.paymentMode.toUpperCase()}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[order.status]}`}
                        >
                          {STATUS_LABEL[order.status]}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 rounded-xl border border-amber-100 bg-[#FFFDF5] p-3 text-xs">
                        <p>
                          <strong>Customer:</strong> {order.customerName} (
                          {order.customerPhone})
                        </p>
                        <p>
                          <strong>Delivery:</strong> {order.provider}
                        </p>
                        <p>
                          <strong>Address:</strong> {order.address}
                        </p>
                      </div>

                      <ul className="mt-3 space-y-1 text-xs text-[#5D4037]">
                        {order.items.map((item, i) => (
                          <li
                            key={`${order.orderId}-${i}`}
                            className="flex justify-between"
                          >
                            <span>
                              {item.quantity}× {item.name}
                              {item.notes ? ` (${item.notes})` : ""}
                            </span>
                            <span className="tabular-nums font-semibold">
                              {formatRM(item.price * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 border-t border-amber-100 pt-3">
                      <div className="flex items-center justify-between text-sm font-extrabold">
                        <span>
                          Total (incl. {formatRM(order.deliveryFee)} delivery)
                        </span>
                        <span className="tabular-nums text-[#F59E0B]">
                          {formatRM(order.totalMYR)}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setOrderStatus(order.orderId, "preparing")
                          }
                          className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                        >
                          Mark Preparing
                        </button>
                        <button
                          type="button"
                          disabled={dispatchingId === order.orderId}
                          onClick={() => handleDispatchRider(order.orderId)}
                          className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-[11px] font-bold text-purple-800 hover:bg-purple-100 disabled:opacity-50"
                        >
                          <Truck className="h-3 w-3" />
                          {dispatchingId === order.orderId
                            ? "Booking..."
                            : "Dispatch Rider"}
                        </button>
                        {order.lalamoveShareLink && (
                          <a
                            href={order.lalamoveShareLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-[#FEF3C7] px-3 py-1.5 text-[11px] font-bold text-[#3E2723]"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Track Rider
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setOrderStatus(order.orderId, "completed")
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Completed
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Product Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#3E2723]">
                {editingItem ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-full p-1.5 text-[#6D4C41] hover:bg-amber-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Product Name *"
                className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
              />

              <input
                type="number"
                step="0.10"
                min="0.50"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Price (RM) *"
                className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
              />

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6D4C41]">
                    Categories * (tick 1 or more)
                  </span>
                  {form.categories.length === 0 && (
                    <span className="text-[11px] font-semibold text-red-600">
                      Pick at least 1
                    </span>
                  )}
                </div>
                <div className="grid max-h-36 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-amber-200 bg-[#FFFDF5] p-2.5">
                  {MENU_CATEGORIES.map((c) => {
                    const checked = form.categories.includes(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                          checked
                            ? "bg-[#FEF3C7] text-[#3E2723]"
                            : "text-[#6D4C41] hover:bg-white"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFormCategory(c.id)}
                          className="accent-[#F59E0B]"
                        />
                        <span className="truncate">{c.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Product Description"
                className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
              />

              <div className="rounded-2xl border border-amber-200 bg-[#FFFDF5] p-3">
                <div className="flex items-center gap-3">
                  {form.image ? (
                    <img
                      src={form.image}
                      alt={form.name || "Product preview"}
                      className="h-16 w-16 shrink-0 rounded-xl border border-amber-200 object-cover bg-white"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-amber-300 bg-white text-xs text-[#6D4C41]">
                      No photo
                    </div>
                  )}

                  <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3E2723] px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-[#5D4037]">
                      <Upload className="h-3.5 w-3.5 text-[#FBBF24]" />
                      {uploadingImage
                        ? "Uploading..."
                        : form.image
                          ? "Change Photo"
                          : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        disabled={uploadingImage}
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                    <p className="mt-1 text-[11px] text-[#6D4C41]">
                      JPG, PNG or WEBP · Max 5 MB
                    </p>
                    {uploadError && (
                      <p className="mt-1 text-[11px] font-semibold text-red-600">
                        {uploadError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 items-center gap-2">
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="Badge (e.g. Best Seller)"
                  className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
                />
                <label className="flex items-center gap-2 px-2 text-xs font-bold text-[#3E2723]">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) =>
                      setForm({ ...form, available: e.target.checked })
                    }
                    className="accent-[#F59E0B]"
                  />
                  Available for order
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProduct || uploadingImage}
                className="w-full rounded-full bg-[#F59E0B] py-3 text-sm font-extrabold text-white shadow transition hover:bg-amber-600 disabled:opacity-60"
              >
                {savingProduct
                  ? "Saving..."
                  : editingItem
                    ? "Save Changes"
                    : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
