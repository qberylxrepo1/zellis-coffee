export type DeliveryProvider =
  | "lalamove_bike"
  | "lalamove_car"
  | "grab_express"
  | "pickup";

export interface DeliveryQuote {
  provider: DeliveryProvider;
  label: string;
  etaMinutes: string;
  fee: number;
  mode: "live" | "estimate";
  note: string;
}

export function formatRM(amount: number): string {
  return `RM ${amount.toFixed(2)}`;
}

/**
 * Estimates Melaka on-demand delivery charges when live API keys are not yet configured.
 */
export function estimateMelakaDelivery(
  provider: DeliveryProvider,
  distanceKm: number
): DeliveryQuote {
  const km = Math.max(1, Math.min(30, distanceKm));

  if (provider === "pickup") {
    return {
      provider,
      label: "Self-Pickup (Taman Merdeka)",
      etaMinutes: "15–20 mins",
      fee: 0,
      mode: "estimate",
      note: "No. 47, Jalan M19, Taman Merdeka, Melaka",
    };
  }

  if (provider === "lalamove_car") {
    // Melaka Car: ~RM 8.00 base (first 2 km) + ~RM 1.10/km
    const fee = 8.0 + Math.max(0, km - 2) * 1.1;
    return {
      provider,
      label: "Lalamove Car",
      etaMinutes: "25–40 mins",
      fee: Number(fee.toFixed(2)),
      mode: "estimate",
      note: "Melaka Car estimate (up to 40 kg, safest for large group orders)",
    };
  }

  if (provider === "grab_express") {
    // GrabExpress Bike: ~RM 4.50 base + ~RM 0.80/km after 1 km
    const fee = 4.5 + Math.max(0, km - 1) * 0.8;
    return {
      provider,
      label: "GrabExpress Bike",
      etaMinutes: "20–35 mins",
      fee: Number(fee.toFixed(2)),
      mode: "estimate",
      note: "GrabExpress Bike estimate (requires Grab merchant API or manual dispatch)",
    };
  }

  // Default: Lalamove Motorcycle (Melaka: from RM 5.00 base + ~RM 0.70/km after 1 km)
  const fee = 5.0 + Math.max(0, km - 1) * 0.7;
  return {
    provider: "lalamove_bike",
    label: "Lalamove Motorcycle",
    etaMinutes: "20–30 mins",
    fee: Number(fee.toFixed(2)),
    mode: "estimate",
    note: "Melaka Motorcycle estimate (up to 10 kg)",
  };
}
