import stock from "../data/stock.json";
import Gallery from "./Gallery";
import SizePicker, { type Size } from "./SizePicker";
import SheetHost from "./SheetHost";

type StockRecord = {
  sku: string;
  product_name: string;
  colorway: string;
  price: number;
  size_us_men: number;
  size_us_women: number;
  display_order: number;
  stock_quantity: number;
  stock_status: "in_stock" | "low_stock" | "sold_out";
  launch_date: string;
};

// Server Component: name, price and all 26 size buttons are in the first HTML,
// so none of them arrives late.
const records = (stock as StockRecord[]).slice().sort((a, b) => a.display_order - b.display_order);
const first = records[0];
const price = `$${first.price.toFixed(0)}`;
// Read and shown in UTC so the server's time zone can't turn Dec 10 into Dec 9.
const launch = new Date(`${first.launch_date}T00:00:00Z`);
const launchLabel = launch.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

const sizes: Size[] = records.map((r) => ({
  sku: r.sku,
  men: String(r.size_us_men),
  women: String(r.size_us_women),
  qty: r.stock_quantity,
  status: r.stock_status,
}));

const Chevron = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
);

export default function Page() {
  return (
    <div className="page">
      <header className="topbar">
        <button className="icon" type="button" aria-label="Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="right">
          <button className="icon" type="button" aria-label="Search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </button>
          <button className="icon" type="button" aria-label="Bag, 0 items">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
          </button>
        </div>
      </header>

      <main>
        {/* 1. Photo box: fixed 390px (281px on short phones), held before the photo arrives. */}
        <Gallery count={5} />

        {/* 2. Name and price: fixed 112px. */}
        <section className="info">
          <h1>{first.product_name}</h1>
          <p className="sub">{first.colorway} · Men&apos;s road running</p>
          <p className="price" data-testid="price">{price}</p>
          <p className="launch">Launches {launchLabel}</p>
        </section>

        {/* 3. Size buttons: fixed 560px. Buttons render on the server. */}
        <SizePicker sizes={sizes} price={price} launchISO={launch.toISOString()} />

        {/* 4. Tech details: fixed 232px. Rows open a bottom sheet. */}
        <section className="details" aria-labelledby="details-title">
          <h2 className="sec-head" id="details-title">Details</h2>
          <button className="row" type="button" data-sheet="Cushioning and feel">Cushioning and feel<Chevron /></button>
          <button className="row" type="button" data-sheet="Fit and upper">Fit and upper<Chevron /></button>
          <button className="row" type="button" data-sheet="Specs">Specs<Chevron /></button>
        </section>

        {/* 5. Reviews: fixed 560px. Empty state until launch. */}
        <section className="reviews" aria-labelledby="reviews-title">
          <h2 className="sec-head" id="reviews-title">Reviews (0)</h2>
          <div className="fit">
            <p>How it fits</p>
            <div className="bar" role="img" aria-label="No fit ratings yet" />
            <div className="meter"><span>Runs small</span><span>True to size</span><span>Runs large</span></div>
          </div>
          <div className="empty">
            <b>Be the first to review</b>
            <span>Reviews open after launch on Dec 10.</span>
          </div>
          <button className="outline-btn" type="button" data-sheet="Write a review">Write a review</button>
        </section>

        <div className="spacer" aria-hidden="true" />
      </main>

      <SheetHost />
    </div>
  );
}
