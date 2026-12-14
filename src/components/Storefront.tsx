"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  LocateFixed,
  MapPin,
  Minus,
  Percent,
  Plus,
  Search,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Store,
  UserCog,
  X,
} from "lucide-react";
import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuItem,
  STORE_INFO,
} from "@/data/menu";
import {
  DeliveryProvider,
  DeliveryQuote,
  estimateMelakaDelivery,
  formatRM,
} from "@/lib/pricing";

interface CartLine {
  key: string;
  item: MenuItem;
  quantity: number;
  notes?: string;
}

interface AddressSuggestion {
  address: string;
  lat: string;
  lng: string;
  distanceKm: number;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface LiveMenuItem extends MenuItem {
  available?: boolean;
}

const DELIVERY_OPTIONS: {
  id: DeliveryProvider;
  title: string;
  subtitle: string;
  icon: "bike" | "car" | "store";
}[] = [
  {
    id: "lalamove_bike",
    title: "Lalamove Motorcycle",
    subtitle: "Fastest · From RM 5.00 + RM 0.70/km",
    icon: "bike",
  },
  {
    id: "lalamove_car",
    title: "Lalamove Car",
    subtitle: "Large orders · From RM 8.00",
    icon: "car",
  },
  {
    id: "grab_express",
    title: "GrabExpress Bike",
    subtitle: "Alternative · From RM 4.50 + RM 0.80/km",
    icon: "bike",
  },
  {
    id: "pickup",
    title: "Self-Pickup",
    subtitle: "Free · Taman Merdeka, Melaka",
    icon: "store",
  },
];

function getCategoryLabel(categoryId: string): string {
  return (
    MENU_CATEGORIES.find((c) => c.id === categoryId)?.label ?? "Zellis Menu"
  );
}

export default function Storefront() {
  const [menuItems, setMenuItems] = useState<LiveMenuItem[]>(MENU_ITEMS);
  const [storeOpen, setStoreOpen] = useState<boolean>(true);
  const [closedMessage, setClosedMessage] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [modalQty, setModalQty] = useState<number>(1);
  const [modalNotes, setModalNotes] = useState<string>("");

  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);

  const [cart, setCart] = useState<CartLine[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Delivery & Checkout state
  const [provider, setProvider] = useState<DeliveryProvider>("lalamove_bike");
  const [distanceKm, setDistanceKm] = useState<number>(5);
  const [quote, setQuote] = useState<DeliveryQuote>(() =>
    estimateMelakaDelivery("lalamove_bike", 5)
  );
  const [isQuoting, setIsQuoting] = useState<boolean>(false);

  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [addressUnit, setAddressUnit] = useState<string>("");
  const [dropoffCoords, setDropoffCoords] = useState<{
    lat: string;
    lng: string;
  } | null>(null);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] = useState<boolean>(false);
  const skipSearchRef = useRef<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationNote, setLocationNote] = useState<string>("");
  const [checkoutError, setCheckoutError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const categoryBarRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);

  const updateScrollButtons = useCallback(() => {
    const el = categoryBarRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [updateScrollButtons]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  useEffect(() => {
    fetch("/api/menu")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: LiveMenuItem[] } | null) => {
        if (data?.items?.length) {
          setMenuItems(data.items);
        }
      })
      .catch(() => {});

    fetch("/api/store-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isOpen?: boolean; closedMessage?: string } | null) => {
        if (data && typeof data.isOpen === "boolean") {
          setStoreOpen(data.isOpen);
          setClosedMessage(data.closedMessage ?? "");
        }
      })
      .catch(() => {});
  }, []);

  async function handleInstallApp() {
    if (installPrompt) {
      await installPrompt.prompt();
      setInstallPrompt(null);
    } else {
      setShowInstallModal(true);
    }
  }

  function scrollCategories(direction: "left" | "right") {
    const el = categoryBarRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -260 : 260,
      behavior: "smooth",
    });
  }

  function selectCategory(
    id: string,
    buttonEl?: HTMLButtonElement | null
  ) {
    setActiveCategory(id);
    buttonEl?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (item.available === false) return false;
      const matchesCategory =
        activeCategory === "all" || item.categories.includes(activeCategory);
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, activeCategory, searchQuery]);

  const cartCount = useMemo(
    () => cart.reduce((sum, line) => sum + line.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.item.price * line.quantity, 0),
    [cart]
  );

  const isDeliveryReady = provider === "pickup" || dropoffCoords !== null;

  const grandTotal =
    subtotal + (cart.length > 0 && isDeliveryReady ? quote.fee : 0);

  useEffect(() => {
    if (provider !== "pickup" && !dropoffCoords) {
      return;
    }

    let cancelled = false;
    async function fetchQuote() {
      setIsQuoting(true);
      try {
        const res = await fetch("/api/delivery/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            distanceKm,
            dropoffAddress: address || undefined,
            dropoffLat: dropoffCoords?.lat,
            dropoffLng: dropoffCoords?.lng,
          }),
        });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as DeliveryQuote;
          setQuote(data);
        }
      } catch {
        if (!cancelled) {
          setQuote(estimateMelakaDelivery(provider, distanceKm));
        }
      } finally {
        if (!cancelled) setIsQuoting(false);
      }
    }
    fetchQuote();
    return () => {
      cancelled = true;
    };
  }, [provider, distanceKm, address, dropoffCoords]);

  useEffect(() => {
    if (provider === "pickup") {
      return;
    }
    if (skipSearchRef.current) {
      skipSearchRef.current = false;
      return;
    }
    const q = address.trim();
    if (q.length < 4) {
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingAddress(true);
      try {
        const res = await fetch(
          `/api/geocode/search?q=${encodeURIComponent(q)}`
        );
        if (res.ok) {
          const data = (await res.json()) as {
            results: AddressSuggestion[];
          };
          setSuggestions(data.results ?? []);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearchingAddress(false);
      }
    }, 550);

    return () => clearTimeout(timer);
  }, [address, provider]);

  function selectAddressSuggestion(s: AddressSuggestion) {
    skipSearchRef.current = true;
    setAddress(s.address);
    setDistanceKm(s.distanceKm);
    setDropoffCoords({ lat: s.lat, lng: s.lng });
    setSuggestions([]);
    setLocationNote(
      `Address verified · ${s.distanceKm} km from Taman Merdeka (add unit/house no. below if needed)`
    );
  }

  function handleDetectLocation() {
    setLocationNote("");
    if (!navigator.geolocation) {
      setLocationNote("GPS is not supported on this browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const res = await fetch("/api/geocode/reverse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lat, lng }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              address: string;
              distanceKm: number;
              lat: string;
              lng: string;
            };
            skipSearchRef.current = true;
            setAddress(data.address);
            setSuggestions([]);
            setDistanceKm(data.distanceKm);
            setDropoffCoords({ lat: data.lat, lng: data.lng });
            setLocationNote(
              `GPS detected · ${data.distanceKm} km from Taman Merdeka (add unit/house no. below if needed)`
            );
          } else {
            setLocationNote("Could not look up street address.");
          }
        } catch {
          setLocationNote("Network error while resolving GPS address.");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationNote(
            "Location permission denied. Please allow GPS or type your address."
          );
        } else {
          setLocationNote(
            "Unable to get GPS fix. Make sure location is turned on."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function openItemModal(item: MenuItem) {
    setSelectedItem(item);
    setModalQty(1);
    setModalNotes("");
  }

  function addToCart(item: MenuItem, quantity: number, notes?: string) {
    const cleanNotes = notes?.trim() || "";
    const key = `${item.id}::${cleanNotes}`;
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: l.quantity + quantity } : l
        );
      }
      return [...prev, { key, item, quantity, notes: cleanNotes }];
    });
    setToastMessage(`Added ${quantity}× ${item.name} to cart`);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(""), 2600);
  }

  function updateQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) =>
          l.key === key ? { ...l, quantity: l.quantity + delta } : l
        )
        .filter((l) => l.quantity > 0)
    );
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError("");

    if (cart.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setCheckoutError("Please enter your name and phone number.");
      return;
    }
    if (provider !== "pickup" && !address.trim()) {
      setCheckoutError("Please enter your delivery address in Melaka.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/checkout/billplz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          address:
            provider === "pickup"
              ? STORE_INFO.address
              : [addressUnit.trim(), address.trim()].filter(Boolean).join(", "),
          provider: quote.label,
          deliveryFee: quote.fee,
          items: cart.map((line) => ({
            id: line.item.id,
            name: line.item.name,
            price: line.item.price,
            quantity: line.quantity,
            notes: line.notes,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.error || "Checkout failed.");
        return;
      }
      window.location.href = data.paymentUrl;
    } catch {
      setCheckoutError("Network error while creating checkout.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#FFFDF5] text-[#3E2723]">
      {/* Sticky Header (Mobile-friendly) */}
      <header className="sticky top-0 z-30 min-h-[60px] border-b border-amber-200/80 bg-[#FFFDF5]/95 py-2 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <a href="#home" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img
              src="/images/zellis-logo.png"
              alt="Zellis Coffee"
              className="h-10 w-10 shrink-0 rounded-full border border-amber-300/60 bg-black object-cover shadow-sm sm:h-11 sm:w-11"
            />
            <div className="min-w-0">
              <span className="block truncate text-sm font-extrabold tracking-tight text-[#3E2723] sm:text-lg">
                {STORE_INFO.shortName}
              </span>
              <span className="block truncate text-[11px] font-medium text-[#6D4C41] sm:text-xs">
                Taman Merdeka, Melaka
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-[#5D4037] md:flex">
            <a href="#home" className="transition hover:text-amber-600">
              Home
            </a>
            <a href="#menu" className="transition hover:text-amber-600">
              Menu
            </a>
            <a href="#promo" className="transition hover:text-amber-600">
              Promo
            </a>
            <a href="#contact" className="transition hover:text-amber-600">
              Contact
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleInstallApp}
              className="hidden items-center gap-1.5 rounded-full bg-[#3E2723] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#5D4037] sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span>Install Zellis Coffee App</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-95 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
            >
              <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Cart</span>
              <span className="tabular-nums rounded-full bg-[#3E2723] px-1.5 py-0.5 text-[11px] font-extrabold text-white sm:px-2 sm:text-xs">
                {cartCount}
              </span>
            </button>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#3E2723] shadow-sm transition hover:border-[#F59E0B] sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <UserCog className="h-3.5 w-3.5 text-[#C27838] sm:h-4 sm:w-4" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Install App Bar (below header) */}
      <div className="border-b border-amber-200/70 bg-[#FEF3C7]/75 px-3 py-2 sm:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          <span className="truncate text-xs font-bold text-[#3E2723]">
            Get 1-tap ordering on your phone
          </span>
          <button
            type="button"
            onClick={handleInstallApp}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3E2723] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#5D4037]"
          >
            <Download className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>Install Zellis Coffee App</span>
          </button>
        </div>
      </div>

      {/* Emergency Closed Store Banner */}
      {!storeOpen && (
        <div className="border-b border-red-200 bg-red-600 px-4 py-2.5 text-center text-xs font-bold text-white sm:text-sm">
          Store Temporarily Closed: {closedMessage || "Back soon!"}
        </div>
      )}

      {/* Contained Hero Banner with Blackflorest CafeLatte Video */}
      <section className="mx-auto w-full max-w-6xl px-3 pt-4 sm:px-6 sm:pt-5">
        <div className="relative flex min-h-[340px] items-center overflow-hidden rounded-3xl bg-[#3E2723] shadow-xl sm:h-[420px]">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover opacity-85"
            src="/videos/blackflorest-banner.mp4"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2A1814]/95 via-[#3E2723]/80 to-[#3E2723]/30" />

          <div className="relative z-10 flex flex-col justify-center p-5 py-7 sm:p-10">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-[#2A1814]/70 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-sm sm:px-3.5 sm:text-xs">
                <Sparkles className="h-3 w-3 shrink-0 text-[#FBBF24] sm:h-3.5 sm:w-3.5" />
                <span>Direct Order · Lalamove &amp; Billplz</span>
              </span>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-5xl">
                Welcome to{" "}
                <span className="text-[#FBBF24]">{STORE_INFO.shortName}</span>
              </h1>

              <p className="mt-2 max-w-xl text-xs font-medium leading-relaxed text-amber-50/90 sm:mt-2.5 sm:text-base">
                Specialty coffee, matcha, cream crown &amp; western sides in Taman Merdeka. Rated{" "}
                <span className="font-bold text-[#FBBF24]">
                  {STORE_INFO.rating.toFixed(1)} ★ ({STORE_INFO.ratingCount})
                </span>{" "}
                — order direct with zero markup.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3">
                <a
                  href="#menu"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#F59E0B] px-4 py-2 text-xs font-extrabold text-white shadow-md transition hover:bg-amber-600 active:scale-95 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  Order Now
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </a>
                <button
                  type="button"
                  disabled={!storeOpen}
                  onClick={() => {
                    const special = MENU_ITEMS.find(
                      (m) => m.id === "blackflorest-cafelatte"
                    );
                    if (special) addToCart(special, 1);
                  }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/25 active:scale-95 disabled:opacity-50 sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <Plus className="h-3.5 w-3.5 text-[#FBBF24] sm:h-4 sm:w-4" />
                  Blackflorest · RM 15.90
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Promo Strip (#FEF3C7) */}
        <div
          id="promo"
          className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-[#FEF3C7] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-white shadow-sm">
              <Percent className="h-4 w-4" />
            </div>
            <p className="text-xs font-semibold text-[#3E2723] sm:text-sm">
              <span className="font-extrabold">December Special:</span>{" "}
              Blackflorest CafeLatte &amp; Cream Crown Series available now for direct delivery in Melaka.
            </p>
          </div>
          <a
            href="#menu"
            className="shrink-0 text-xs font-extrabold text-amber-800 underline underline-offset-4 hover:text-[#3E2723] sm:text-sm"
          >
            View Menu →
          </a>
        </div>
      </section>

      {/* Menu Section */}
      <section
        id="menu"
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-10 sm:px-6"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#3E2723] sm:text-3xl">
              Our Menu
            </h2>
            <p className="mt-1 text-xs font-medium text-[#6D4C41] sm:text-sm">
              Tap any item to customize, or click Add to Cart to build your order.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6D4C41]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search latte, matcha, meatball..."
              className="w-full rounded-2xl border border-amber-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#3E2723] placeholder:text-[#6D4C41]/60 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Pills with Left/Right Scroll Arrows */}
        <div className="sticky top-[69px] z-20 -mx-4 mt-4 border-y border-amber-200/70 bg-[#FFFDF5]/95 px-2 py-2.5 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
          <div className="relative flex items-center">
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollCategories("left")}
                aria-label="Scroll categories left"
                className="z-10 mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-200 bg-white text-[#3E2723] shadow-sm transition hover:border-[#F59E0B]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            <div
              ref={categoryBarRef}
              onScroll={updateScrollButtons}
              className="flex flex-1 gap-2 overflow-x-auto px-1 py-0.5 no-scrollbar"
            >
              <button
                type="button"
                onClick={(e) => selectCategory("all", e.currentTarget)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                  activeCategory === "all"
                    ? "bg-[#3E2723] text-white shadow-sm"
                    : "border border-amber-200 bg-white text-[#5D4037] hover:border-[#F59E0B]"
                }`}
              >
                All Menu ({menuItems.filter((i) => i.available !== false).length})
              </button>
              {MENU_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={(e) => selectCategory(cat.id, e.currentTarget)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                    activeCategory === cat.id
                      ? "bg-[#3E2723] text-white shadow-sm"
                      : "border border-amber-200 bg-white text-[#5D4037] hover:border-[#F59E0B]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollCategories("right")}
                aria-label="Scroll categories right"
                className="z-10 ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-200 bg-white text-[#3E2723] shadow-sm transition hover:border-[#F59E0B]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 2 / 3 / 4 Column Square Product Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-amber-100 bg-white p-12 text-center shadow-sm">
            <p className="text-lg font-extrabold text-[#3E2723]">
              No matching menu items
            </p>
            <p className="mt-1 text-sm text-[#6D4C41]">
              Try clearing your search or selecting another category.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-sm transition hover:shadow-md"
              >
                <div
                  onClick={() => openItemModal(item)}
                  className="cursor-pointer"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-amber-50">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-500/95 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                      {item.badge ?? "Available"}
                    </span>
                  </div>

                  <div className="p-3.5 sm:p-4">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      {getCategoryLabel(item.categories[0])}
                    </span>
                    <h3 className="mt-1 line-clamp-1 text-sm font-extrabold leading-snug text-[#3E2723] sm:text-base">
                      {item.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6D4C41]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="border-t border-amber-100 px-3.5 pb-3.5 pt-2.5 sm:px-4 sm:pb-4">
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums text-base font-extrabold text-[#3E2723] sm:text-lg">
                      {formatRM(item.price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!storeOpen}
                    onClick={() => addToCart(item, 1)}
                    className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-600 active:scale-95 disabled:bg-stone-300 disabled:text-stone-600 sm:py-2.5 sm:text-sm"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    {storeOpen ? "Add to Cart" : "Store Closed"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PWA Install Banner (#FEF3C7) */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-amber-200 bg-[#FEF3C7] p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#F59E0B] shadow-sm">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#3E2723]">
                Install Zellis Coffee App on Your Phone
              </h3>
              <p className="text-xs text-[#5D4037] sm:text-sm">
                Order faster with 1-tap access from your home screen — works on Android &amp; iPhone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstallApp}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-600 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            Install App
          </button>
        </div>
      </section>

      {/* Contact & Outlet Info Section */}
      <section
        id="contact"
        className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6"
      >
        <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-extrabold text-[#3E2723]">
                  Contact {STORE_INFO.shortName}
                </h2>
                <p className="mt-1 text-sm text-[#6D4C41]">
                  Direct ordering &amp; pickup from Taman Merdeka, Batu Berendam, Melaka.
                </p>
              </div>

              <div className="space-y-2.5 text-sm text-[#5D4037]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>{STORE_INFO.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>{STORE_INFO.hoursSummary}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Star className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span>
                    Rated {STORE_INFO.rating.toFixed(1)} / 5 ({STORE_INFO.ratingCount} GrabFood reviews)
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-[#FEF3C7]/60 p-5">
              <h3 className="text-base font-extrabold text-[#3E2723]">
                Delivery &amp; Payment Ready
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5D4037] sm:text-sm">
                Use GPS or type any Melaka street address in your cart. Delivery charges auto-calculate before you proceed to Billplz FPX / Card payment.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#3E2723] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#5D4037] sm:text-sm"
              >
                <ShoppingBag className="h-4 w-4 text-[#FBBF24]" />
                Open Cart ({cartCount})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Espresso Footer */}
      <footer className="mt-auto bg-[#3E2723] text-amber-50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
          <div>
            <span className="text-base font-extrabold text-[#FBBF24]">
              {STORE_INFO.shortName}
            </span>
            <p className="mt-0.5 text-xs text-amber-100/80">
              Taman Merdeka, Batu Berendam · Melaka
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-semibold text-amber-100/90">
            <a href="#home" className="hover:text-[#FBBF24]">
              Home
            </a>
            <a href="#menu" className="hover:text-[#FBBF24]">
              Menu
            </a>
            <a href="#promo" className="hover:text-[#FBBF24]">
              Promo
            </a>
            <a href="#contact" className="hover:text-[#FBBF24]">
              Contact
            </a>
          </div>

          <p className="text-xs text-amber-200/70">
            © 2026 {STORE_INFO.shortName}. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Added-to-cart Toast */}
      {toastMessage && !isCartOpen && (
        <div className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#3E2723] px-4 py-2.5 text-xs font-bold text-white shadow-xl sm:bottom-6">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage("");
              setIsCartOpen(true);
            }}
            className="rounded-full bg-[#F59E0B] px-3 py-1 text-[11px] font-extrabold text-white hover:bg-amber-600"
          >
            View Cart ({cartCount})
          </button>
        </div>
      )}

      {/* Sticky Mobile Cart Bar */}
      {cartCount > 0 && !isCartOpen && (
        <div className="sticky bottom-3 z-30 mx-auto w-full max-w-md px-4 sm:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-[#3E2723] px-5 py-3.5 text-white shadow-xl"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              <ShoppingBag className="h-4 w-4 text-[#FBBF24]" />
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </span>
            <span className="tabular-nums text-sm font-extrabold text-[#FBBF24]">
              {formatRM(isDeliveryReady ? grandTotal : subtotal)} · Cart
            </span>
          </button>
        </div>
      )}

      {/* Item Customization Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            <div className="relative h-56 bg-amber-50">
              <img
                src={selectedItem.image}
                alt={selectedItem.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close item modal"
                className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-[#3E2723] shadow hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-xl font-extrabold text-[#3E2723]">
                  {selectedItem.name}
                </h3>
                <span className="tabular-nums shrink-0 text-lg font-extrabold text-[#F59E0B]">
                  {formatRM(selectedItem.price)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#6D4C41]">
                {selectedItem.description}
              </p>

              <div className="mt-4">
                <label className="block text-xs font-bold uppercase tracking-wide text-[#6D4C41]">
                  Special Instructions (optional)
                </label>
                <input
                  type="text"
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="e.g. Less ice, less sweet, extra sauce"
                  className="mt-1.5 w-full rounded-xl border border-amber-200 px-3 py-2 text-sm text-[#3E2723] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 rounded-full border border-amber-200 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="rounded-full p-1.5 text-[#3E2723] hover:bg-amber-50"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="tabular-nums w-6 text-center text-sm font-extrabold">
                    {modalQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalQty((q) => q + 1)}
                    className="rounded-full p-1.5 text-[#3E2723] hover:bg-amber-50"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(selectedItem, modalQty, modalNotes);
                    setSelectedItem(null);
                  }}
                  className="flex-1 rounded-full bg-[#F59E0B] py-3 text-sm font-extrabold text-white shadow transition hover:bg-amber-600 active:scale-95"
                >
                  Add to Cart · {formatRM(selectedItem.price * modalQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PWA Install Guide Modal (iOS / Desktop Fallback) */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#3E2723]">
                Install Zellis Coffee App
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="rounded-full p-1.5 text-[#6D4C41] hover:bg-amber-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#5D4037] sm:text-sm">
              <p>
                <strong>iPhone (Safari):</strong> Tap the{" "}
                <strong>Share</strong> button at the bottom, then choose{" "}
                <strong>Add to Home Screen</strong>.
              </p>
              <p>
                <strong>Android (Chrome):</strong> Tap the{" "}
                <strong>⋮ menu</strong> at top-right, then choose{" "}
                <strong>Install app</strong>.
              </p>
              <p>
                <strong>Desktop (Chrome / Edge):</strong> Click the{" "}
                <strong>Install icon</strong> in the address bar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInstallModal(false)}
              className="mt-5 w-full rounded-full bg-[#3E2723] py-2.5 text-sm font-extrabold text-white"
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* Slide-over Cart & Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="flex h-full w-full max-w-lg flex-col bg-[#FFFDF5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-amber-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#3E2723]">
                  Your Cart &amp; Checkout
                </h2>
                <p className="text-xs text-[#6D4C41]">
                  Zellis Coffee · Taman Merdeka, Melaka
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="rounded-full p-2 text-[#6D4C41] hover:bg-amber-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="rounded-2xl border border-amber-100 bg-white p-8 text-center">
                  <ShoppingBag className="mx-auto h-8 w-8 text-[#F59E0B]" />
                  <p className="mt-2 font-bold text-[#3E2723]">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-xs text-[#6D4C41]">
                    Pick a coffee, matcha, or loaded fries from the menu.
                  </p>
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cart.map((line) => (
                      <div
                        key={line.key}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-amber-100 bg-white p-3.5 shadow-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#3E2723]">
                            {line.item.name}
                          </p>
                          {line.notes && (
                            <p className="truncate text-xs text-[#6D4C41]">
                              Note: {line.notes}
                            </p>
                          )}
                          <p className="tabular-nums mt-0.5 text-xs font-extrabold text-[#F59E0B]">
                            {formatRM(line.item.price * line.quantity)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 rounded-full border border-amber-200 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateQty(line.key, -1)}
                            className="rounded-full p-1 text-[#3E2723] hover:bg-amber-50"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="tabular-nums w-5 text-center text-xs font-extrabold">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(line.key, 1)}
                            className="rounded-full p-1 text-[#3E2723] hover:bg-amber-50"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Provider */}
                  <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#3E2723]">
                        Delivery Method
                      </h3>
                      <span className="rounded-full border border-amber-200 bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#3E2723]">
                        {!isDeliveryReady
                          ? "Awaiting address"
                          : isQuoting
                            ? "Quoting..."
                            : quote.mode === "live"
                              ? "Live API"
                              : "Melaka Estimate"}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2">
                      {DELIVERY_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setProvider(opt.id);
                            if (opt.id === "pickup") setSuggestions([]);
                          }}
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                            provider === opt.id
                              ? "border-[#F59E0B] bg-[#FEF3C7]/50"
                              : "border-amber-100 hover:border-amber-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            {opt.icon === "bike" && (
                              <Bike className="h-4 w-4 text-[#F59E0B]" />
                            )}
                            {opt.icon === "car" && (
                              <Car className="h-4 w-4 text-[#F59E0B]" />
                            )}
                            {opt.icon === "store" && (
                              <Store className="h-4 w-4 text-emerald-600" />
                            )}
                            <div>
                              <p className="text-xs font-bold text-[#3E2723]">
                                {opt.title}
                              </p>
                              <p className="text-[11px] text-[#6D4C41]">
                                {opt.subtitle}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {provider !== "pickup" && (
                      <div className="mt-3 border-t border-amber-100 pt-3">
                        {isDeliveryReady ? (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            {distanceKm} km from Taman Merdeka · {quote.note} · ETA {quote.etaMinutes}
                          </p>
                        ) : (
                          <p className="text-[11px] text-[#6D4C41]">
                            Enter or detect your delivery address below to calculate{" "}
                            {DELIVERY_OPTIONS.find((d) => d.id === provider)?.title}{" "}
                            fee.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Customer & Delivery Details */}
                  <form
                    id="checkout-form"
                    onSubmit={handleCheckout}
                    className="space-y-3 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm"
                  >
                    <h3 className="text-sm font-extrabold text-[#3E2723]">
                      Customer &amp; Delivery Details
                    </h3>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name *"
                      className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Phone (+6012...) *"
                        className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
                      />
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Email (receipt)"
                        className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
                      />
                    </div>
                    {provider !== "pickup" && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#6D4C41]">
                            Delivery Address *
                          </span>
                          <button
                            type="button"
                            onClick={handleDetectLocation}
                            disabled={isLocating}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/50 bg-[#FEF3C7] px-3 py-1 text-xs font-bold text-[#3E2723] transition hover:bg-[#F59E0B] hover:text-white disabled:opacity-60"
                          >
                            <LocateFixed className="h-3.5 w-3.5" />
                            {isLocating
                              ? "Detecting GPS..."
                              : "Use My Current Location"}
                          </button>
                        </div>

                        <textarea
                          rows={2}
                          required
                          value={address}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAddress(val);
                            setDropoffCoords(null);
                            setLocationNote("");
                            if (val.trim().length < 4) setSuggestions([]);
                          }}
                          placeholder="Search street / taman (e.g. Ayer Keroh, Cheng), paste Google Maps pin, or tap Use My Current Location *"
                          className="w-full rounded-xl border border-amber-200 px-3 py-2 text-sm focus:border-[#F59E0B] focus:outline-none"
                        />

                        <input
                          type="text"
                          value={addressUnit}
                          onChange={(e) => setAddressUnit(e.target.value)}
                          placeholder="House / Unit / Floor / Recipient note (optional)"
                          className="w-full rounded-xl border border-amber-200 px-3 py-2 text-xs focus:border-[#F59E0B] focus:outline-none"
                        />

                        {isSearchingAddress && (
                          <p className="text-[11px] text-[#6D4C41]">
                            Searching Melaka addresses...
                          </p>
                        )}

                        {suggestions.length > 0 && (
                          <div className="max-h-40 divide-y divide-amber-100 overflow-y-auto rounded-xl border border-amber-200 bg-[#FFFDF5]">
                            {suggestions.map((s, idx) => (
                              <button
                                key={`${s.lat}-${s.lng}-${idx}`}
                                type="button"
                                onClick={() => selectAddressSuggestion(s)}
                                className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-white"
                              >
                                <span className="line-clamp-2 text-[#3E2723]">
                                  {s.address}
                                </span>
                                <span className="shrink-0 font-bold text-[#F59E0B]">
                                  {s.distanceKm} km
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {locationNote && (
                          <p className="text-[11px] font-semibold text-emerald-700">
                            {locationNote}
                          </p>
                        )}
                      </div>
                    )}

                    {checkoutError && (
                      <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                        {checkoutError}
                      </p>
                    )}
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-amber-200 bg-white p-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6D4C41]">
                    <span>Items Subtotal</span>
                    <span className="tabular-nums font-semibold">
                      {formatRM(subtotal)}
                    </span>
                  </div>
                  {isDeliveryReady ? (
                    <>
                      <div className="flex justify-between text-[#6D4C41]">
                        <span>Delivery ({quote.label})</span>
                        <span className="tabular-nums font-semibold">
                          {formatRM(quote.fee)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-amber-100 pt-2 text-base font-extrabold text-[#3E2723]">
                        <span>Total</span>
                        <span className="tabular-nums">
                          {formatRM(grandTotal)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between border-t border-amber-100 pt-2 text-xs text-[#6D4C41]">
                      <span>Delivery &amp; Total</span>
                      <span>Confirm address above to calculate</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting || !isDeliveryReady}
                  className="mt-4 w-full rounded-full bg-[#F59E0B] py-3.5 text-sm font-extrabold text-white shadow transition hover:bg-amber-600 disabled:opacity-50"
                >
                  {!isDeliveryReady
                    ? "Select or Detect Address to Continue"
                    : isSubmitting
                      ? "Connecting to Billplz..."
                      : `Proceed to Payment · ${formatRM(grandTotal)}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
