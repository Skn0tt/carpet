interface ShippingParams {
  width: number;
  length: number;
  weight: number;
  address: string;
}

interface ShippingQuote {
  cost: number;
  carrier: string;
  estimatedDays: number;
}

let isColdStart = true;

export async function fetchShippingCost(
  params: ShippingParams
): Promise<ShippingQuote> {
  // Simulate third-party shipping provider API call
  // with cold-start on first call (3s), then warm (1s)
  const latency = isColdStart ? 3000 : 1000;
  isColdStart = false;

  await new Promise((resolve) => setTimeout(resolve, latency));

  // Calculate cost based on dimensions, weight, and distance
  const area = params.width * params.length;
  const volumetricWeight = area * 0.8;
  const effectiveWeight = Math.max(params.weight, volumetricWeight);

  // Base rate + per-lb rate + oversized surcharge for large carpets
  const baseRate = 12.99;
  const perLbRate = 1.45;
  const oversizedSurcharge = area > 80 ? 35.0 : 0;

  const cost =
    Math.round(
      (baseRate + effectiveWeight * perLbRate + oversizedSurcharge) * 100
    ) / 100;

  return {
    cost,
    carrier: "CarpetExpress Freight",
    estimatedDays: area > 80 ? 7 : 5,
  };
}
