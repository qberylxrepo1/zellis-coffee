import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, Coffee } from "lucide-react";

interface SuccessPageProps {
  searchParams: Promise<{
    orderId?: string;
    total?: string;
    provider?: string;
    items?: string;
    mode?: string;
  }>;
}

async function OrderReceipt({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  const orderId = params.orderId ?? "ZC-LOCAL";
  const total = params.total ?? "0.00";
  const provider = params.provider ?? "Lalamove Motorcycle";
  const items = params.items ?? "";
  const mode = params.mode ?? "sandbox";

  return (
    <div className="mt-5 space-y-2 rounded-2xl border border-amber-200 bg-[#FFFDF5] p-4 text-left text-sm">
      <div className="flex justify-between">
        <span className="text-[#6D4C41]">Order ID</span>
        <span className="font-extrabold text-[#3E2723]">{orderId}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#6D4C41]">Delivery</span>
        <span className="font-bold text-[#3E2723]">{provider}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#6D4C41]">Total Paid</span>
        <span className="tabular-nums font-extrabold text-[#F59E0B]">
          RM {total}
        </span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#6D4C41]">Payment Mode</span>
        <span className="rounded-full border border-amber-200 bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#3E2723]">
          {mode === "billplz" ? "Billplz" : "Local Sandbox"}
        </span>
      </div>
      {items && (
        <div className="border-t border-amber-200 pt-2 text-xs text-[#6D4C41]">
          <strong className="text-[#3E2723]">Items:</strong> {items}
        </div>
      )}
    </div>
  );
}

export default function OrderSuccessPage({ searchParams }: SuccessPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FFFDF5] p-4">
      <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-7 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h1 className="mt-4 text-2xl font-extrabold text-[#3E2723]">
          Order Confirmed
        </h1>
        <p className="mt-1 text-sm text-[#6D4C41]">
          Thank you for ordering from Zellis Coffee - Taman Merdeka.
        </p>

        <Suspense
          fallback={
            <div className="mt-5 h-32 animate-pulse rounded-2xl bg-amber-50" />
          }
        >
          <OrderReceipt searchParams={searchParams} />
        </Suspense>

        <Link
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-5 py-3 text-sm font-extrabold text-white shadow transition hover:bg-amber-600"
        >
          <Coffee className="h-4 w-4" />
          Back to Zellis Coffee Menu
        </Link>
      </div>
    </main>
  );
}
