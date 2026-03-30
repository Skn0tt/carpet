import express from "express";
import cors from "cors";
import { fetchShippingCost } from "./shipping.js";

const app = express();
app.use(cors());
app.use(express.json());

interface Carpet {
  id: string;
  name: string;
  description: string;
  price: number;
  width: number;
  length: number;
  weight: number;
  color: string;
  pattern: string;
}

const carpets: Carpet[] = [
  {
    id: "persian-royal",
    name: "Persian Royal Heritage",
    description:
      "Hand-knotted silk and wool blend with intricate medallion design. A true masterpiece of Persian craftsmanship.",
    price: 4299.0,
    width: 12,
    length: 15,
    weight: 68,
    color: "#8B1A1A",
    pattern: "medallion",
  },
  {
    id: "moroccan-atlas",
    name: "Moroccan Atlas Weave",
    description:
      "Plush hand-woven Berber carpet with geometric diamond patterns. Naturally dyed with saffron and indigo.",
    price: 2149.0,
    width: 8,
    length: 10,
    weight: 35,
    color: "#C4956A",
    pattern: "geometric",
  },
  {
    id: "turkish-oushak",
    name: "Turkish Oushak Garden",
    description:
      "Soft pastel floral motifs on an ivory base. Light and elegant, perfect for living spaces.",
    price: 3599.0,
    width: 10,
    length: 14,
    weight: 52,
    color: "#D4A574",
    pattern: "floral",
  },
  {
    id: "indian-jaipur",
    name: "Indian Jaipur Silk",
    description:
      "Pure silk carpet with over 400 knots per square inch. Rich jewel tones with a luminous sheen.",
    price: 6750.0,
    width: 9,
    length: 12,
    weight: 28,
    color: "#1B3A5C",
    pattern: "ornate",
  },
  {
    id: "afghan-kilim",
    name: "Afghan Tribal Kilim",
    description:
      "Flat-woven tribal carpet with bold geometric patterns. Durable and vibrant, a nomadic tradition.",
    price: 1299.0,
    width: 6,
    length: 9,
    weight: 18,
    color: "#A0522D",
    pattern: "tribal",
  },
  {
    id: "chinese-imperial",
    name: "Chinese Imperial Dragon",
    description:
      "Luxurious hand-tufted carpet with traditional dragon and cloud motifs. Museum-quality artistry.",
    price: 8900.0,
    width: 14,
    length: 18,
    weight: 95,
    color: "#2F1B14",
    pattern: "dragon",
  },
];

app.get("/api/carpets", (_req, res) => {
  res.json(carpets);
});

interface CheckoutRequest {
  carpetId: string;
  address: string;
}

interface CheckoutResponse {
  carpetName: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  carrier: string;
  estimatedDays: number;
}

app.post("/api/checkout", async (req, res) => {
  const { carpetId, address } = req.body as CheckoutRequest;

  const carpet = carpets.find((c) => c.id === carpetId);
  if (!carpet) {
    res.status(404).json({ error: "Carpet not found" });
    return;
  }

  // Simulate order processing delay (inventory check, payment validation, etc.)
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const result: CheckoutResponse = {
    carpetName: carpet.name,
    subtotal: carpet.price,
    shippingCost: 0,
    total: carpet.price,
    carrier: "",
    estimatedDays: 0,
  };

  // BUG: missing `await` — fetchShippingCost returns a Promise,
  // but .then() runs asynchronously after we've already returned `result`
  fetchShippingCost({
    width: carpet.width,
    length: carpet.length,
    weight: carpet.weight,
    address,
  }).then((quote) => {
    result.shippingCost = quote.cost;
    result.total = carpet.price + quote.cost;
    result.carrier = quote.carrier;
    result.estimatedDays = quote.estimatedDays;
  });

  res.json(result);
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
