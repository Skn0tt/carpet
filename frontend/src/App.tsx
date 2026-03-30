import { useState, useEffect } from "react";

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

interface CheckoutResult {
  carpetName: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  carrier: string;
  estimatedDays: number;
}

function CarpetPattern({ color, pattern }: { color: string; pattern: string }) {
  const patternStyles: Record<string, React.CSSProperties> = {
    medallion: {
      background: `radial-gradient(ellipse at center, ${color}22 0%, ${color} 50%, ${color}dd 70%, ${color} 100%)`,
    },
    geometric: {
      background: `repeating-conic-gradient(${color} 0% 25%, ${color}bb 0% 50%) 50% / 40px 40px`,
    },
    floral: {
      background: `radial-gradient(circle at 30% 30%, ${color}88 10%, transparent 30%), radial-gradient(circle at 70% 60%, ${color}88 10%, transparent 30%), radial-gradient(circle at 50% 50%, ${color}44 20%, ${color} 60%)`,
    },
    ornate: {
      background: `linear-gradient(45deg, ${color} 25%, ${color}cc 25%, ${color}cc 50%, ${color} 50%, ${color} 75%, ${color}cc 75%) 0 0 / 30px 30px`,
    },
    tribal: {
      background: `linear-gradient(135deg, ${color} 33%, ${color}aa 33%, ${color}aa 66%, ${color} 66%) 0 0 / 20px 20px`,
    },
    dragon: {
      background: `radial-gradient(circle at 50% 40%, #c8a96e33 0%, transparent 40%), linear-gradient(180deg, ${color}ee, ${color})`,
    },
  };

  return (
    <div
      className="carpet-pattern"
      style={patternStyles[pattern] || { backgroundColor: color }}
    >
      <div className="carpet-fringe top" />
      <div className="carpet-fringe bottom" />
    </div>
  );
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export default function App() {
  const [carpets, setCarpets] = useState<Carpet[]>([]);
  const [modalCarpet, setModalCarpet] = useState<Carpet | null>(null);
  const [address, setAddress] = useState("");
  const [checkoutResult, setCheckoutResult] = useState<CheckoutResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/carpets")
      .then((r) => r.json())
      .then(setCarpets);
  }, []);

  function openModal(carpet: Carpet) {
    setModalCarpet(carpet);
    setAddress("");
    setCheckoutResult(null);
  }

  function closeModal() {
    setModalCarpet(null);
    setAddress("");
    setCheckoutResult(null);
  }

  async function handleCalculateShipping() {
    if (!modalCarpet || !address) return;
    setLoading(true);
    setCheckoutResult(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carpetId: modalCarpet.id, address }),
    });
    const data = await res.json();
    setCheckoutResult(data);
    setLoading(false);
  }

  return (
    <div className="app">
      <header>
        <div className="header-inner">
          <h1>Luxe Carpets</h1>
          <p className="tagline">Handcrafted rugs from around the world</p>
        </div>
      </header>

      <main>
        <section className="catalog">
          <h2>Our Collection</h2>
          <div className="carpet-grid">
            {carpets.map((carpet) => (
              <div key={carpet.id} className="carpet-card">
                <CarpetPattern color={carpet.color} pattern={carpet.pattern} />
                <div className="carpet-info">
                  <h3>{carpet.name}</h3>
                  <p className="carpet-desc">{carpet.description}</p>
                  <div className="carpet-specs">
                    <span>{carpet.width}' x {carpet.length}'</span>
                    <span>{carpet.weight} lbs</span>
                  </div>
                  <div className="carpet-card-footer">
                    <p className="carpet-price">{formatPrice(carpet.price)}</p>
                    <button
                      className="buy-btn"
                      onClick={() => openModal(carpet)}
                    >
                      Buy
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {modalCarpet && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-label={`Buy ${modalCarpet.name}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={closeModal} aria-label="Close">
              &times;
            </button>
            <div className="modal-header">
              <CarpetPattern color={modalCarpet.color} pattern={modalCarpet.pattern} />
            </div>
            <div className="modal-body">
              <h2>{modalCarpet.name}</h2>
              <p className="modal-desc">{modalCarpet.description}</p>
              <div className="carpet-specs">
                <span>{modalCarpet.width}' x {modalCarpet.length}'</span>
                <span>{modalCarpet.weight} lbs</span>
              </div>
              <p className="modal-price">{formatPrice(modalCarpet.price)}</p>

              <div className="address-field">
                <label htmlFor="address">Shipping Address</label>
                <input
                  id="address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your shipping address"
                />
              </div>

              <button
                className="calculate-btn"
                onClick={handleCalculateShipping}
                disabled={loading || !address}
              >
                {loading ? (
                  <>
                    <span className="spinner" />
                    Calculating...
                  </>
                ) : (
                  "Calculate Shipping"
                )}
              </button>

              {checkoutResult && (
                <div className="order-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(checkoutResult.subtotal)}</span>
                  </div>
                  <div className="summary-row shipping">
                    <span>Shipping</span>
                    <span
                      className={
                        checkoutResult.shippingCost === 0 ? "free-shipping" : ""
                      }
                    >
                      {checkoutResult.shippingCost === 0
                        ? "FREE"
                        : formatPrice(checkoutResult.shippingCost)}
                    </span>
                  </div>
                  {checkoutResult.carrier && (
                    <div className="summary-row carrier">
                      <span>Carrier</span>
                      <span>
                        {checkoutResult.carrier} ({checkoutResult.estimatedDays} days)
                      </span>
                    </div>
                  )}
                  <div className="summary-row total">
                    <span>Total</span>
                    <span>{formatPrice(checkoutResult.total)}</span>
                  </div>
                  <button className="buy-now-btn">Buy Now</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <footer>
        <p>Luxe Carpets &mdash; Since 1987</p>
      </footer>
    </div>
  );
}
