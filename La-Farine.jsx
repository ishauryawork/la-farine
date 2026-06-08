import React, { useState, useEffect } from "react";
import {
  Menu as MenuIcon,
  X as CloseIcon,
  ShoppingBag,
  ChevronDown,
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Plus,
  Minus,
  Check,
  Heart,
  Award,
  Wheat,
  ChevronRight as ChevRight,
} from "lucide-react";

const InstagramIcon = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="17.5" cy="6.5" r="1.5" fill={color} stroke="none" />
  </svg>
);

const FacebookIcon = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M16 8h-2a2 2 0 0 0-2 2v10" />
    <path d="M10 12h6" />
  </svg>
);

const TwitterIcon = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4l16 16M20 4L4 20" />
  </svg>
);

const PRODUCTS = [
  { id: 1, name: "Sourdough Country Loaf", price: 8.5, category: "Breads", desc: "Naturally leavened, 24-hour fermented", img: "https://placehold.co/400x400/C8732A/FFFFFF?text=Sourdough" },
  { id: 2, name: "Almond Croissant", price: 4.75, category: "Pastries", desc: "Flaky layers, frangipane filling", img: "https://placehold.co/400x400/4A2C17/FFFFFF?text=Croissant" },
  { id: 3, name: "Dark Chocolate Tart", price: 6.25, category: "Cakes", desc: "70% Valrhona, sea salt finish", img: "https://placehold.co/400x400/1C0F07/FFFFFF?text=Choc+Tart" },
  { id: 4, name: "Lavender Earl Grey Cake", price: 38.0, category: "Cakes", desc: "Earl Grey sponge, lavender buttercream", img: "https://placehold.co/400x400/D4A847/FFFFFF?text=Lavender" },
  { id: 5, name: "Pain au Chocolat", price: 4.25, category: "Pastries", desc: "Two batons of dark chocolate", img: "https://placehold.co/400x400/C8732A/FFFFFF?text=Pain+Choc" },
  { id: 6, name: "Country Miche", price: 9.0, category: "Breads", desc: "Whole wheat, rye, and spelt blend", img: "https://placehold.co/400x400/4A2C17/FFFFFF?text=Miche" },
  { id: 7, name: "Cortado", price: 4.5, category: "Drinks", desc: "Equal parts espresso and warm milk", img: "https://placehold.co/400x400/3B1F10/FFFFFF?text=Cortado" },
  { id: 8, name: "Maple Pecan Sticky Bun", price: 5.25, category: "Pastries", desc: "Maple glaze, toasted pecans", img: "https://placehold.co/400x400/C8732A/FFFFFF?text=Sticky+Bun" },
  { id: 9, name: "Honey Oat Loaf", price: 7.5, category: "Breads", desc: "Stone-milled oats, wildflower honey", img: "https://placehold.co/400x400/D4A847/1C0F07?text=Honey+Oat" },
  { id: 10, name: "Pear & Almond Galette", price: 5.75, category: "Seasonal", desc: "Cinnamon pears, almond cream", img: "https://placehold.co/400x400/4A2C17/FFFFFF?text=Galette" },
  { id: 11, name: "Espresso", price: 3.25, category: "Drinks", desc: "Single origin, pulled to order", img: "https://placehold.co/400x400/1C0F07/FFFFFF?text=Espresso" },
  { id: 12, name: "Challah Braid", price: 9.5, category: "Breads", desc: "Six-strand, egg-washed, poppy seed", img: "https://placehold.co/400x400/D4A847/1C0F07?text=Challah" },
];

const CATEGORIES = ["Breads", "Pastries", "Cakes", "Drinks", "Seasonal"];

const TESTIMONIALS = [
  { name: "Maya R.", location: "Park Slope", rating: 5, quote: "The almond croissant changed my Sunday mornings. Buttery, not too sweet, and the frangipane is the real deal." },
  { name: "Daniel K.", location: "Williamsburg", rating: 5, quote: "I've been to bakeries in three countries and La Farine's sourdough rivals the best in Paris. The crust is a work of art." },
  { name: "Priya S.", location: "Cobble Hill", rating: 5, quote: "Ordered the lavender earl grey cake for my sister's bridal shower. The whole table went quiet when it came out." },
];

const TEAM = [
  { name: "Élise Marchand", role: "Founder & Head Baker", photo: "https://placehold.co/400x400/4A2C17/FFFFFF?text=ÉM" },
  { name: "Theo Andersson", role: "Pastry Chef", photo: "https://placehold.co/400x400/C8732A/FFFFFF?text=TA" },
  { name: "Ines Okafor", role: "Sourdough Lead", photo: "https://placehold.co/400x400/3B1F10/FFFFFF?text=IO" },
];

const GALLERY = [
  { cat: "Breads", url: "https://placehold.co/600x800/C8732A/FFFFFF?text=Sourdough+Crumb" },
  { cat: "Pastries", url: "https://placehold.co/600x600/4A2C17/FFFFFF?text=Croissant+Lamination" },
  { cat: "Events", url: "https://placehold.co/600x900/1C0F07/FFFFFF?text=Wedding+Cake" },
  { cat: "Behind the Scenes", url: "https://placehold.co/600x700/3B1F10/FFFFFF?text=4am+Mix" },
  { cat: "Pastries", url: "https://placehold.co/600x600/D4A847/1C0F07?text=Sticky+Buns" },
  { cat: "Breads", url: "https://placehold.co/600x800/4A2C17/FFFFFF?text=Miche+Score" },
  { cat: "Behind the Scenes", url: "https://placehold.co/600x900/1C0F07/FFFFFF?text=Oven+Peel" },
  { cat: "Events", url: "https://placehold.co/600x600/C8732A/FFFFFF?text=Brunch+Table" },
  { cat: "Pastries", url: "https://placehold.co/600x800/D4A847/1C0F07?text=Galette" },
  { cat: "Breads", url: "https://placehold.co/600x600/3B1F10/FFFFFF?text=Challah+Braid" },
];

const POSTS = [
  { title: "Why We Cold-Proof Our Croissants for 48 Hours", cat: "Process", read: "6 min", excerpt: "Time is the only ingredient you can't rush. Here's what changes in the butter architecture between hour 12 and hour 48.", img: "https://placehold.co/600x400/4A2C17/FFFFFF?text=Cold+Proof" },
  { title: "Single-Origin Espresso: A Buyer's Guide", cat: "Coffee", read: "8 min", excerpt: "We taste 40 lots a year and buy 6. How we score them, what notes we're chasing, and why we switched our spring blend to a washed Ethiopian.", img: "https://placehold.co/600x400/1C0F07/FFFFFF?text=Espresso+Guide" },
  { title: "The Case for Sourdough Starter Older Than You", cat: "Recipes", read: "10 min", excerpt: "Our house culture is 11 years old. We share it with home bakers twice a year. Here's how to keep one alive across a decade.", img: "https://placehold.co/600x400/C8732A/FFFFFF?text=Sourdough" },
  { title: "Lavender from Provence: A Field Note", cat: "Sourcing", read: "4 min", excerpt: "Last June we spent a week in Valensole. Notes on harvest timing, the floral-fennel-aroma balance we look for, and the farm we now buy from.", img: "https://placehold.co/600x400/D4A847/1C0F07?text=Lavender" },
  { title: "Gluten-Free Brown Butter Shortbread", cat: "Recipes", read: "5 min", excerpt: "A recipe that took us 11 months to land on. The trick is a 1:1 blend of almond and oat flour, and browning the butter twice.", img: "https://placehold.co/600x400/3B1F10/FFFFFF?text=Shortbread" },
  { title: "Wedding Cakes: How We Price a Tier", cat: "Behind the Scenes", read: "7 min", excerpt: "A walkthrough of how we quote a three-tier cake, from the tasting to the delivery van, with real numbers from last season.", img: "https://placehold.co/600x400/4A2C17/FFFFFF?text=Wedding" },
];

const FAQ = [
  { q: "Do you offer gluten-free options?", a: "Yes — we bake a small selection of gluten-free items daily, including our brown butter shortbread and a rotating almond-flour cake. They're made in a separate area of the kitchen, but not a certified GF facility, so we label them clearly but can't guarantee zero cross-contact." },
  { q: "Can I pre-order for pickup?", a: "Absolutely. Use the Order page or call us by 2pm the day before for breads, and 48 hours ahead for whole cakes. Same-day pastry holds are first-come, first-served at the counter." },
  { q: "Do you ship?", a: "We ship our cookies, shortbread, and a few shelf-stable breads nationwide via Goldbelly. Fresh loaves and pastries are in-store or local delivery only — they don't survive the trip." },
  { q: "Do you do wedding cakes?", a: "Yes. We take 4-6 wedding orders a month, March through November. Tastings are by appointment and run 90 minutes. Reach out via the contact form with your date and guest count." },
  { q: "Are you hiring?", a: "We hire twice a year — once in February for spring, once in August for fall. Follow our Instagram for postings; we don't accept walk-in applications." },
];

const TIMELINE = [
  { year: "2014", title: "A single oven in Greenpoint", body: "Élise started baking 12 loaves a day in a shared commissary kitchen, selling them out of a basket on the weekends." },
  { year: "2017", title: "The first La Farine opens", body: "A 600-square-foot corner shop on Henry Street, with a single display case and a four-person team. Lines out the door from week one." },
  { year: "2021", title: "The annex & wholesale", body: "We took over the unit next door for production, started supplying 14 restaurants across Brooklyn, and launched our Goldbelly shipping program." },
  { year: "2026", title: "The cookbook", body: "Our first book, \"Twelve Years of Crust,\" comes out in October. Pre-orders open in August, with a signed copy for every Kickstarter backer." },
];

const VALUES = [
  { icon: Wheat, title: "Grain we know", body: "We mill 70% of our flour in-house from grain we source direct from three farms in upstate New York." },
  { icon: Clock, title: "Time, not tricks", body: "Every bread gets the fermentation it needs — usually 16-36 hours. No shortcuts, no commercial yeast in our sourdough." },
  { icon: Heart, title: "A team that stays", body: "Our bakers average 4.5 years with us. We pay above market, share profits quarterly, and close the shop one Sunday a month for a team hike." },
];

const NAV_LINKS = [
  { id: "menu", label: "Menu" },
  { id: "about", label: "Our Story" },
  { id: "order", label: "Order" },
  { id: "gallery", label: "Gallery" },
  { id: "blog", label: "Journal" },
];

const HOURS = [
  { day: "Monday", hours: "7:00 AM – 6:00 PM" },
  { day: "Tuesday", hours: "7:00 AM – 6:00 PM" },
  { day: "Wednesday", hours: "7:00 AM – 6:00 PM" },
  { day: "Thursday", hours: "7:00 AM – 8:00 PM" },
  { day: "Friday", hours: "7:00 AM – 8:00 PM" },
  { day: "Saturday", hours: "8:00 AM – 8:00 PM" },
  { day: "Sunday", hours: "8:00 AM – 4:00 PM" },
];

function useScrolled(threshold = 10) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

function AnnouncementStrip() {
  return (
    <div
      style={{ background: "#1C0F07", color: "#FAF6EF" }}
      className="w-full text-center text-sm py-2.5 px-4 tracking-tight"
    >
      <span className="opacity-80">Free local delivery on orders over $35 — </span>
      <a
        href="#order"
        className="font-semibold underline-offset-4 hover:underline"
        style={{ color: "#D4A847" }}
      >
        Order fresh this morning
      </a>
    </div>
  );
}

function GlobalNav({ active, onNavClick, onMobileToggle, mobileOpen }) {
  const scrolled = useScrolled();
  return (
    <nav
      className="fixed left-0 right-0 z-40 transition-shadow duration-200"
      style={{
        top: scrolled ? 0 : 40,
        background: "#FAF6EF",
        boxShadow: scrolled
          ? "0 1px 3px rgba(0,0,0,0.1), 0 2px 2px rgba(0,0,0,0.06), 0 0 2px rgba(0,0,0,0.07)"
          : "none",
        height: 72,
      }}
    >
      <div className="max-w-[1440px] mx-auto h-full px-6 lg:px-10 flex items-center justify-between">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onNavClick("hero");
          }}
          className="font-serif text-2xl tracking-tight"
          style={{ color: "#1C0F07", fontFamily: "'Lora', Georgia, serif" }}
        >
          La Farine
        </a>
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => onNavClick(l.id)}
              className="text-sm font-medium tracking-tight transition-opacity hover:opacity-60"
              style={{
                color: active === l.id ? "#C8732A" : "rgba(0,0,0,0.87)",
                letterSpacing: "-0.01em",
              }}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => onNavClick("contact")}
            className="text-sm font-medium px-4 py-2 rounded-full border transition-all active:scale-95"
            style={{
              borderColor: "#1C0F07",
              color: "#1C0F07",
              letterSpacing: "-0.01em",
            }}
          >
            Find Us
          </button>
          <button
            onClick={() => onNavClick("order")}
            className="text-sm font-semibold px-4 py-2 rounded-full text-white transition-all active:scale-95"
            style={{
              background: "#C8732A",
              letterSpacing: "-0.01em",
            }}
          >
            Order Now
          </button>
        </div>
        <button
          className="md:hidden p-2"
          onClick={onMobileToggle}
          aria-label="Menu"
        >
          {mobileOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </div>
      {mobileOpen && (
        <div
          className="md:hidden absolute top-full left-0 right-0 border-t"
          style={{ background: "#FAF6EF", borderColor: "rgba(0,0,0,0.06)" }}
        >
          <div className="flex flex-col p-4 gap-1">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  onNavClick(l.id);
                  onMobileToggle();
                }}
                className="text-left py-3 px-2 text-base font-medium rounded-lg"
                style={{ color: active === l.id ? "#C8732A" : "rgba(0,0,0,0.87)" }}
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => {
                onNavClick("contact");
                onMobileToggle();
              }}
              className="text-left py-3 px-2 text-base font-medium"
            >
              Find Us
            </button>
            <button
              onClick={() => {
                onNavClick("order");
                onMobileToggle();
              }}
              className="mt-2 text-base font-semibold py-3 rounded-full text-white"
              style={{ background: "#C8732A" }}
            >
              Order Now
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

function FloatingOrderBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center text-white transition-all active:scale-95 hover:scale-105"
      style={{
        background: "#C8732A",
        boxShadow: "0 0 6px rgba(0,0,0,0.24), 0 8px 12px rgba(0,0,0,0.14)",
        touchAction: "manipulation",
      }}
      aria-label="Open order"
    >
      <ShoppingBag size={22} />
    </button>
  );
}

function Button({ variant = "primary", children, onClick, full = false, size = "md" }) {
  const baseStyle = {
    borderRadius: 9999,
    padding: size === "lg" ? "12px 28px" : "7px 16px",
    fontWeight: 600,
    fontSize: size === "lg" ? 15 : 14,
    letterSpacing: "-0.01em",
    transition: "all 0.2s ease",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: full ? "100%" : "auto",
  };
  const styles = {
    primary: { background: "#C8732A", color: "#fff", border: "1px solid #C8732A" },
    outlined: { background: "transparent", color: "#C8732A", border: "1px solid #C8732A" },
    dark: { background: "#1C0F07", color: "#fff", border: "1px solid #1C0F07" },
    onDark: { background: "transparent", color: "#fff", border: "1px solid #fff" },
    inverted: { background: "#fff", color: "#1C0F07", border: "1px solid #fff" },
    gold: { background: "#D4A847", color: "#1C0F07", border: "1px solid #D4A847" },
  };
  return (
    <button
      onClick={onClick}
      className="hover:opacity-90 active:scale-95"
      style={{ ...baseStyle, ...styles[variant] }}
    >
      {children}
    </button>
  );
}

function StarRating({ rating = 5, size = 16, color = "#D4A847" }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill={i < rating ? color : "transparent"}
          stroke={i < rating ? color : "rgba(0,0,0,0.2)"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function HeroSection({ onNavClick }) {
  return (
    <section
      id="hero"
      className="relative pt-24 pb-16 md:pt-32 md:pb-24"
      style={{ background: "#FAF6EF" }}
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center">
          <div className="md:col-span-2 order-2 md:order-1">
            <p
              className="text-xs uppercase tracking-[0.15em] mb-4 font-medium"
              style={{ color: "#C8732A" }}
            >
              Freshly baked this morning
            </p>
            <h1
              className="font-serif leading-[1.05] mb-6"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(2.5rem, 6vw, 5rem)",
                color: "#1C0F07",
                letterSpacing: "-0.02em",
                fontWeight: 500,
              }}
            >
              A neighborhood bakery, on a first-name basis.
            </h1>
            <p
              className="text-lg mb-8 leading-relaxed"
              style={{ color: "rgba(0,0,0,0.58)", letterSpacing: "-0.01em" }}
            >
              Twelve years of slow loaves, laminated butter, and the kind of coffee that pairs with a long Sunday. Pull up a stool.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" size="lg" onClick={() => onNavClick("order")}>
                Order Fresh Today
                <ArrowRight size={16} />
              </Button>
              <Button variant="outlined" size="lg" onClick={() => onNavClick("menu")}>
                Explore the Menu
              </Button>
            </div>
          </div>
          <div className="md:col-span-3 order-1 md:order-2">
            <div
              className="relative rounded-3xl overflow-hidden aspect-[4/5] md:aspect-[5/4]"
              style={{ background: "#E8D9C0" }}
            >
              <img
                src="https://placehold.co/800x800/4A2C17/FFFFFF?text=Country+Loaf"
                alt="Fresh country sourdough loaf on a wooden board"
                className="w-full h-full object-cover"
                style={{ animation: "fadeIn 0.6s ease-in" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureBand({ headline, sub, ctaPrimary, ctaSecondary, imgUrl, reverse = false }) {
  return (
    <section style={{ background: "#1C0F07", color: "#FAF6EF" }} className="py-16 md:py-24">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div
          className={`grid grid-cols-1 md:grid-cols-5 gap-8 md:gap-12 items-center ${
            reverse ? "md:flex-row-reverse" : ""
          }`}
        >
          <div className={`md:col-span-2 ${reverse ? "md:order-2" : ""}`}>
            <h2
              className="font-serif leading-[1.15] mb-4"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                letterSpacing: "-0.01em",
                fontWeight: 500,
              }}
            >
              {headline}
            </h2>
            <p
              className="text-lg leading-relaxed mb-8"
              style={{ color: "rgba(255,255,255,0.7)", letterSpacing: "-0.01em" }}
            >
              {sub}
            </p>
            <div className="flex flex-wrap gap-3">
              {ctaPrimary && (
                <Button variant="inverted" onClick={ctaPrimary.onClick}>
                  {ctaPrimary.label}
                </Button>
              )}
              {ctaSecondary && (
                <Button variant="onDark" onClick={ctaSecondary.onClick}>
                  {ctaSecondary.label}
                </Button>
              )}
            </div>
          </div>
          <div className={`md:col-span-3 ${reverse ? "md:order-1" : ""}`}>
            <div className="rounded-3xl overflow-hidden aspect-[4/3]">
              <img src={imgUrl} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ p, onAdd }) {
  return (
    <div
      className="rounded-xl overflow-hidden flex flex-col transition-transform hover:-translate-y-1"
      style={{
        background: "#fff",
        boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)",
      }}
    >
      <div className="aspect-square overflow-hidden" style={{ background: "#F5EDD8" }}>
        <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-5 flex flex-col flex-1">
        <span
          className="text-xs font-medium uppercase tracking-[0.1em] mb-1"
          style={{ color: "#C8732A" }}
        >
          {p.category}
        </span>
        <h3
          className="text-base font-bold mb-1 leading-snug"
          style={{ color: "rgba(0,0,0,0.87)", letterSpacing: "-0.01em" }}
        >
          {p.name}
        </h3>
        <p
          className="text-sm mb-4 flex-1"
          style={{ color: "rgba(0,0,0,0.58)" }}
        >
          {p.desc}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <span
            className="text-lg font-bold"
            style={{ color: "#C8732A", letterSpacing: "-0.01em" }}
          >
            ${p.price.toFixed(2)}
          </span>
          <Button variant="primary" onClick={() => onAdd(p)}>
            Add to Order
          </Button>
        </div>
      </div>
    </div>
  );
}

function MenuSection({ onAdd, onNavClick }) {
  const [activeCat, setActiveCat] = useState("All");
  const cats = ["All", ...CATEGORIES];
  const filtered = activeCat === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeCat);
  return (
    <>
      <section id="menu" className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="text-center mb-10">
            <p
              className="text-xs uppercase tracking-[0.15em] mb-3 font-medium"
              style={{ color: "#C8732A" }}
            >
              What's baking
            </p>
            <h2
              className="font-serif leading-tight mb-4"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                color: "#1C0F07",
                letterSpacing: "-0.01em",
                fontWeight: 500,
              }}
            >
              The morning's board
            </h2>
            <p
              className="text-base max-w-2xl mx-auto"
              style={{ color: "rgba(0,0,0,0.58)", letterSpacing: "-0.01em" }}
            >
              Everything is baked in small batches through the day. If it's in the case at 9am, it was in the oven at 4.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setActiveCat(c)}
                className="px-5 py-2 rounded-full text-sm font-medium transition-all active:scale-95"
                style={{
                  background: activeCat === c ? "#C8732A" : "transparent",
                  color: activeCat === c ? "#fff" : "rgba(0,0,0,0.87)",
                  border: `1px solid ${activeCat === c ? "#C8732A" : "rgba(0,0,0,0.15)"}`,
                  letterSpacing: "-0.01em",
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} p={p} onAdd={onAdd} />
            ))}
          </div>
        </div>
      </section>
      <FeatureBand
        headline="Freshly baked every morning, every single morning."
        sub="The first loaf is out of the oven by 6:15am. The last cinnamon roll is usually gone by noon. We don't hold anything overnight."
        ctaPrimary={{ label: "Order for Pickup", onClick: () => onNavClick("order") }}
        ctaSecondary={{ label: "See the Gallery", onClick: () => onNavClick("gallery") }}
        imgUrl="https://placehold.co/800x600/3B1F10/FFFFFF?text=4am+Bake"
      />
    </>
  );
}

function TestimonialsSection() {
  return (
    <section className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="text-center mb-10">
          <h2
            className="font-serif leading-tight mb-3"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              color: "#1C0F07",
              letterSpacing: "-0.01em",
              fontWeight: 500,
            }}
          >
            What the regulars say
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="rounded-xl p-6"
              style={{
                background: "#fff",
                boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)",
              }}
            >
              <StarRating rating={t.rating} />
              <p
                className="my-4 italic"
                style={{
                  fontSize: 17,
                  lineHeight: 1.5,
                  color: "rgba(0,0,0,0.87)",
                  letterSpacing: "-0.01em",
                }}
              >
                "{t.quote}"
              </p>
              <div className="pt-3 border-t" style={{ borderColor: "rgba(0,0,0,0.06)" }}>
                <p className="text-sm font-bold" style={{ color: "rgba(0,0,0,0.87)" }}>
                  {t.name}
                </p>
                <p className="text-xs" style={{ color: "rgba(0,0,0,0.58)" }}>
                  {t.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutSection({ onNavClick }) {
  return (
    <>
      <section id="about" className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="text-center mb-12">
            <p
              className="text-xs uppercase tracking-[0.15em] mb-3 font-medium"
              style={{ color: "#C8732A" }}
            >
              Our story
            </p>
            <h2
              className="font-serif leading-tight"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(2rem, 4.5vw, 3.5rem)",
                color: "#1C0F07",
                letterSpacing: "-0.01em",
                fontWeight: 500,
                maxWidth: 800,
                margin: "0 auto",
              }}
            >
              Twelve years of one oven, one recipe, and a neighborhood that showed up.
            </h2>
          </div>
        </div>
      </section>
      <FeatureBand
        headline="A bakery, not a brand."
        sub="We started in 2014 with a single deck oven, a sourdough starter named Margot, and twelve customers. We still answer the phone ourselves, and we still remember your name."
        ctaPrimary={{ label: "Meet the Team", onClick: () => {} }}
        ctaSecondary={{ label: "Read the Journal", onClick: () => onNavClick("blog") }}
        imgUrl="https://placehold.co/800x600/4A2C17/FFFFFF?text=É+lise+in+2014"
      />
      <section className="py-16 md:py-24" style={{ background: "#fff" }}>
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10">
          <h3
            className="font-serif text-center mb-12"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
              color: "rgba(0,0,0,0.87)",
              fontWeight: 500,
            }}
          >
            The timeline
          </h3>
          <div className="space-y-10">
            {TIMELINE.map((t, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
                <div
                  className="md:col-span-2 text-3xl font-serif"
                  style={{
                    fontFamily: "'Lora', Georgia, serif",
                    color: "#C8732A",
                    fontWeight: 500,
                  }}
                >
                  {t.year}
                </div>
                <div className="md:col-span-10 pb-10 border-b last:border-b-0" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
                  <h4
                    className="text-xl font-bold mb-2"
                    style={{ color: "rgba(0,0,0,0.87)", letterSpacing: "-0.01em" }}
                  >
                    {t.title}
                  </h4>
                  <p className="text-base leading-relaxed" style={{ color: "rgba(0,0,0,0.58)" }}>
                    {t.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <h3
            className="font-serif text-center mb-12"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
              color: "rgba(0,0,0,0.87)",
              fontWeight: 500,
            }}
          >
            The bakers
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TEAM.map((m, i) => (
              <div key={i} className="text-center">
                <div
                  className="w-32 h-32 mx-auto mb-4 rounded-full overflow-hidden"
                  style={{ background: "#E8D9C0" }}
                >
                  <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />
                </div>
                <p
                  className="text-2xl mb-1"
                  style={{
                    fontFamily: "'Kalam', cursive",
                    color: "#1C0F07",
                  }}
                >
                  {m.name}
                </p>
                <p
                  className="text-sm uppercase tracking-[0.1em]"
                  style={{ color: "#C8732A" }}
                >
                  {m.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FeatureBand
        reverse
        headline="Three rules we don't bend."
        sub="We mill our own flour. We give our dough the time it needs. And we pay our team like the craftspeople they are."
        imgUrl="https://placehold.co/800x600/1C0F07/FFFFFF?text=Mill+Room"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          {VALUES.map((v, i) => {
            const Icon = v.icon;
            return (
              <div key={i}>
                <Icon size={28} style={{ color: "#D4A847" }} className="mb-3" />
                <h4
                  className="text-lg font-bold mb-2"
                  style={{ color: "#fff", letterSpacing: "-0.01em" }}
                >
                  {v.title}
                </h4>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                  {v.body}
                </p>
              </div>
            );
          })}
        </div>
      </FeatureBand>
    </>
  );
}

function FloatLabelInput({ label, type = "text", value, onChange }) {
  const [focused, setFocused] = useState(false);
  const filled = focused || (value && value.length > 0);
  return (
    <div className="relative">
      <label
        className="absolute left-3 pointer-events-none transition-all"
        style={{
          top: filled ? 8 : 18,
          fontSize: filled ? 12 : 16,
          color: focused ? "#C8732A" : "rgba(0,0,0,0.58)",
          fontWeight: filled ? 600 : 400,
          transition: "all 0.3s cubic-bezier(0.32, 2.32, 0.61, 0.27)",
          letterSpacing: filled ? "0.05em" : "-0.01em",
          textTransform: filled ? "uppercase" : "none",
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full pt-6 pb-2 px-3 rounded-md outline-none border-2"
        style={{
          background: focused ? "#F5EDD8" : "#fff",
          borderColor: focused ? "#C8732A" : "#D6DBDE",
          letterSpacing: "-0.01em",
        }}
      />
    </div>
  );
}

function OrderSection({ cart, setCart }) {
  const [step, setStep] = useState(1);
  const [orderType, setOrderType] = useState("pickup");
  const [notes, setNotes] = useState("");
  const [time, setTime] = useState("");
  const [placed, setPlaced] = useState(false);

  const addToCart = (p) => {
    setCart((prev) => {
      const ex = prev.find((x) => x.id === p.id);
      if (ex) return prev.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x));
      return [...prev, { ...p, qty: 1 }];
    });
  };
  const updateQty = (id, d) => {
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: Math.max(0, x.qty + d) } : x))
        .filter((x) => x.qty > 0)
    );
  };
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee = orderType === "delivery" && subtotal < 35 ? 6 : 0;
  const total = subtotal + deliveryFee;

  if (placed) {
    return (
      <section id="order" className="py-20 md:py-32" style={{ background: "#FAF6EF" }}>
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div
            className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
            style={{ background: "#D4A847" }}
          >
            <Check size={36} color="#1C0F07" strokeWidth={3} />
          </div>
          <h2
            className="font-serif mb-4"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              color: "#1C0F07",
              fontWeight: 500,
            }}
          >
            Your order is in the oven.
          </h2>
          <p className="text-lg mb-8" style={{ color: "rgba(0,0,0,0.58)" }}>
            We'll have it ready by {time || "your selected time"}. A confirmation is on its way to your email.
          </p>
          <Button variant="primary" onClick={() => { setPlaced(false); setStep(1); setCart([]); }}>
            Start a New Order
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section id="order" className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
      <div className="max-w-[1100px] mx-auto px-6 lg:px-10">
        <div className="text-center mb-10">
          <p
            className="text-xs uppercase tracking-[0.15em] mb-3 font-medium"
            style={{ color: "#C8732A" }}
          >
            Order online
          </p>
          <h2
            className="font-serif leading-tight"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              color: "#1C0F07",
              fontWeight: 500,
            }}
          >
            Skip the line.
          </h2>
        </div>
        <div className="flex items-center justify-center mb-10">
          {["Type", "Items", "Customize", "Review"].map((s, i) => {
            const idx = i + 1;
            const active = step === idx;
            const done = step > idx;
            return (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                    style={{
                      background: done || active ? "#C8732A" : "transparent",
                      color: done || active ? "#fff" : "rgba(0,0,0,0.4)",
                      border: `2px solid ${done || active ? "#C8732A" : "rgba(0,0,0,0.15)"}`,
                    }}
                  >
                    {done ? <Check size={16} /> : idx}
                  </div>
                  <span
                    className="text-xs mt-2 hidden sm:block"
                    style={{ color: active ? "#C8732A" : "rgba(0,0,0,0.58)", fontWeight: active ? 600 : 400 }}
                  >
                    {s}
                  </span>
                </div>
                {i < 3 && (
                  <div
                    className="w-8 sm:w-16 h-0.5 mx-1 sm:mx-2"
                    style={{ background: done ? "#C8732A" : "rgba(0,0,0,0.15)" }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div
          className="rounded-2xl p-6 md:p-10"
          style={{ background: "#fff", boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)" }}
        >
          {step === 1 && (
            <div>
              <h3 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Lora', Georgia, serif", color: "#1C0F07" }}>
                How would you like it?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: "pickup", label: "Pickup", desc: "Ready at the counter", icon: ShoppingBag },
                  { id: "delivery", label: "Local Delivery", desc: "Brooklyn only, orders $35+", icon: MapPin },
                ].map((o) => {
                  const Icon = o.icon;
                  return (
                    <button
                      key={o.id}
                      onClick={() => setOrderType(o.id)}
                      className="p-6 rounded-xl text-left transition-all active:scale-95 border-2"
                      style={{
                        background: orderType === o.id ? "#F5EDD8" : "transparent",
                        borderColor: orderType === o.id ? "#C8732A" : "rgba(0,0,0,0.1)",
                      }}
                    >
                      <Icon size={28} style={{ color: "#C8732A" }} className="mb-3" />
                      <p className="text-lg font-bold mb-1" style={{ color: "rgba(0,0,0,0.87)" }}>
                        {o.label}
                      </p>
                      <p className="text-sm" style={{ color: "rgba(0,0,0,0.58)" }}>
                        {o.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
              <div className="mt-8 flex justify-end">
                <Button variant="primary" onClick={() => setStep(2)}>
                  Continue
                  <ChevRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Lora', Georgia, serif", color: "#1C0F07" }}>
                What looks good?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PRODUCTS.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    className="p-4 rounded-xl text-left flex gap-3 items-center transition-all hover:scale-[1.02] active:scale-95 border-2"
                    style={{
                      background: cart.find((x) => x.id === p.id) ? "#F5EDD8" : "#fff",
                      borderColor: cart.find((x) => x.id === p.id) ? "#C8732A" : "rgba(0,0,0,0.08)",
                    }}
                  >
                    <img src={p.img} alt={p.name} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: "rgba(0,0,0,0.87)" }}>
                        {p.name}
                      </p>
                      <p className="text-sm font-semibold" style={{ color: "#C8732A" }}>
                        ${p.price.toFixed(2)}
                      </p>
                    </div>
                    <Plus size={18} style={{ color: "#C8732A" }} />
                  </button>
                ))}
              </div>
              <div className="mt-8 flex justify-between items-center">
                <span className="text-sm" style={{ color: "rgba(0,0,0,0.58)" }}>
                  {cart.length} item{cart.length !== 1 ? "s" : ""} in order
                </span>
                <div className="flex gap-3">
                  <Button variant="outlined" onClick={() => setStep(1)}>Back</Button>
                  <Button variant="primary" onClick={() => setStep(3)}>
                    Continue
                    <ChevRight size={16} />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Lora', Georgia, serif", color: "#1C0F07" }}>
                A few details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FloatLabelInput label="Your name" value={cart._name || ""} onChange={() => {}} />
                <FloatLabelInput label="Phone number" value="" onChange={() => {}} />
                <FloatLabelInput label="Pickup or delivery time" value={time} onChange={setTime} />
                <FloatLabelInput label="Special instructions" value={notes} onChange={setNotes} />
              </div>
              <div className="mt-8 flex justify-between">
                <Button variant="outlined" onClick={() => setStep(2)}>Back</Button>
                <Button variant="primary" onClick={() => setStep(4)}>
                  Review Order
                  <ChevRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h3 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Lora', Georgia, serif", color: "#1C0F07" }}>
                Your order
              </h3>
              {cart.length === 0 ? (
                <p style={{ color: "rgba(0,0,0,0.58)" }}>Your basket is empty. Add a few things from step 2.</p>
              ) : (
                <div className="space-y-4">
                  {cart.map((i) => (
                    <div key={i.id} className="flex items-center gap-4 pb-4 border-b" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
                      <img src={i.img} alt={i.name} className="w-16 h-16 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="font-bold" style={{ color: "rgba(0,0,0,0.87)" }}>{i.name}</p>
                        <p className="text-sm" style={{ color: "rgba(0,0,0,0.58)" }}>${i.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(i.id, -1)}
                          className="w-8 h-8 rounded-full border flex items-center justify-center active:scale-95"
                          style={{ borderColor: "rgba(0,0,0,0.15)" }}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center font-bold">{i.qty}</span>
                        <button
                          onClick={() => updateQty(i.id, 1)}
                          className="w-8 h-8 rounded-full border flex items-center justify-center active:scale-95"
                          style={{ borderColor: "rgba(0,0,0,0.15)" }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {cart.length > 0 && (
                <div className="mt-6 pt-6 border-t space-y-2" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
                  <div className="flex justify-between text-sm" style={{ color: "rgba(0,0,0,0.58)" }}>
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="flex justify-between text-sm" style={{ color: "rgba(0,0,0,0.58)" }}>
                      <span>Delivery fee</span>
                      <span>${deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold pt-2" style={{ color: "rgba(0,0,0,0.87)" }}>
                    <span>Total</span>
                    <span style={{ color: "#C8732A" }}>${total.toFixed(2)}</span>
                  </div>
                </div>
              )}
              <div className="mt-8 flex justify-between">
                <Button variant="outlined" onClick={() => setStep(3)}>Back</Button>
                <Button variant="primary" size="lg" onClick={() => setPlaced(true)} disabled={cart.length === 0}>
                  Place Order
                  <ArrowRight size={16} />
                </Button>
              </div>
            </div>
          )}
        </div>

        <div
          className="mt-10 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6"
          style={{ background: "#D4A847", color: "#1C0F07" }}
        >
          <div className="flex items-center gap-4">
            <Award size={36} />
            <div>
              <p className="font-bold text-lg" style={{ letterSpacing: "-0.01em" }}>
                Join Farine Rewards
              </p>
              <p className="text-sm">Earn a star on every dollar. Redeem on your tenth loaf.</p>
            </div>
          </div>
          <Button variant="dark">Join Free</Button>
        </div>
      </div>
    </section>
  );
}

function GallerySection() {
  const cats = ["All", "Breads", "Pastries", "Events", "Behind the Scenes"];
  const [active, setActive] = useState("All");
  const filtered = active === "All" ? GALLERY : GALLERY.filter((g) => g.cat === active);
  return (
    <>
      <section id="gallery" className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="text-center mb-10">
            <p
              className="text-xs uppercase tracking-[0.15em] mb-3 font-medium"
              style={{ color: "#C8732A" }}
            >
              The photo wall
            </p>
            <h2
              className="font-serif leading-tight mb-4"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                color: "#1C0F07",
                fontWeight: 500,
              }}
            >
              A year in the bakery
            </h2>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className="px-5 py-2 rounded-full text-sm font-medium transition-all active:scale-95"
                style={{
                  background: active === c ? "#C8732A" : "transparent",
                  color: active === c ? "#fff" : "rgba(0,0,0,0.87)",
                  border: `1px solid ${active === c ? "#C8732A" : "rgba(0,0,0,0.15)"}`,
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 [&>*]:mb-4">
            {filtered.map((g, i) => (
              <div
                key={i}
                className="break-inside-avoid rounded-xl overflow-hidden group relative cursor-pointer"
                style={{ boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)" }}
              >
                <img src={g.url} alt="" className="w-full h-auto block transition-transform duration-500 group-hover:scale-105" />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4"
                  style={{ background: "linear-gradient(transparent 50%, rgba(28,15,7,0.7))" }}
                >
                  <p
                    className="text-2xl"
                    style={{ fontFamily: "'Kalam', cursive", color: "#fff" }}
                  >
                    {g.cat}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FeatureBand
        headline="Follow us @lafarinebrooklyn"
        sub="Behind-the-scenes reels every Friday. New menu drops every Monday. Stories whenever the oven does something weird."
        imgUrl="https://placehold.co/800x600/4A2C17/FFFFFF?text=@lafarinebrooklyn"
      >
        <div className="flex gap-4 mt-6">
          <a href="#" className="w-12 h-12 rounded-full flex items-center justify-center transition-transform hover:scale-110" style={{ background: "rgba(255,255,255,0.1)" }}>
            <InstagramIcon size={20} color="#fff" />
          </a>
          <a href="#" className="w-12 h-12 rounded-full flex items-center justify-center transition-transform hover:scale-110" style={{ background: "rgba(255,255,255,0.1)" }}>
            <FacebookIcon size={20} color="#fff" />
          </a>
          <a href="#" className="w-12 h-12 rounded-full flex items-center justify-center transition-transform hover:scale-110" style={{ background: "rgba(255,255,255,0.1)" }}>
            <TwitterIcon size={20} color="#fff" />
          </a>
        </div>
      </FeatureBand>
    </>
  );
}

function FAQItem({ item, open, onToggle }) {
  return (
    <div className="border-b" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
      <button
        onClick={onToggle}
        className="w-full py-5 flex items-center justify-between text-left"
      >
        <span className="text-base md:text-lg font-medium" style={{ color: "#fff" }}>
          {item.q}
        </span>
        <ChevronDown
          size={20}
          style={{
            color: "#D4A847",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
          }}
        />
      </button>
      <div
        style={{
          maxHeight: open ? 400 : 0,
          overflow: "hidden",
          transition: "max-height 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        }}
      >
        <p className="pb-5 pr-8" style={{ color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>
          {item.a}
        </p>
      </div>
    </div>
  );
}

function ContactSection() {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <>
      <section id="contact" className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.15em] mb-3 font-medium" style={{ color: "#C8732A" }}>
              Visit, call, or write
            </p>
            <h2
              className="font-serif leading-tight"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(2rem, 4vw, 3rem)",
                color: "#1C0F07",
                fontWeight: 500,
              }}
            >
              Find us in Cobble Hill
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div
              className="p-6 md:p-8 rounded-2xl"
              style={{ background: "#fff", boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)" }}
            >
              <h3 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Lora', Georgia, serif", color: "#1C0F07" }}>
                Send a note
              </h3>
              <div className="space-y-4">
                <FloatLabelInput label="Your name" />
                <FloatLabelInput label="Email address" type="email" />
                <FloatLabelInput label="Phone (optional)" type="tel" />
                <div>
                  <label
                    className="block text-xs uppercase tracking-[0.1em] font-semibold mb-2"
                    style={{ color: "rgba(0,0,0,0.58)" }}
                  >
                    What's on your mind?
                  </label>
                  <textarea
                    rows={4}
                    className="w-full p-3 rounded-md outline-none border-2"
                    style={{ background: "#fff", borderColor: "#D6DBDE", letterSpacing: "-0.01em" }}
                    placeholder="A cake for a birthday, a wholesale question, a sourdough emergency…"
                  />
                </div>
                <Button variant="primary" full>
                  Send Message
                </Button>
              </div>
            </div>
            <div className="space-y-4">
              <div
                className="rounded-2xl overflow-hidden aspect-[4/3] flex items-center justify-center"
                style={{ background: "#E8D9C0" }}
              >
                <div className="text-center p-6">
                  <MapPin size={48} style={{ color: "#C8732A" }} className="mx-auto mb-3" />
                  <p className="text-2xl font-serif mb-2" style={{ fontFamily: "'Lora', Georgia, serif", color: "#1C0F07" }}>
                    248 Court Street
                  </p>
                  <p style={{ color: "rgba(0,0,0,0.58)" }}>Brooklyn, NY 11201</p>
                  <p className="text-sm mt-2" style={{ color: "rgba(0,0,0,0.58)" }}>
                    Between Kane and Baltic
                  </p>
                </div>
              </div>
              <div
                className="p-6 rounded-2xl space-y-3"
                style={{ background: "#fff", boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)" }}
              >
                <div className="flex items-center gap-3">
                  <Phone size={18} style={{ color: "#C8732A" }} />
                  <span style={{ color: "rgba(0,0,0,0.87)" }}>(718) 555-0248</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} style={{ color: "#C8732A" }} />
                  <span style={{ color: "rgba(0,0,0,0.87)" }}>hello@lafarine.nyc</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section style={{ background: "#1C0F07", color: "#FAF6EF" }} className="py-16 md:py-20">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-10">
          <h3
            className="font-serif text-center mb-10"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
              fontWeight: 500,
            }}
          >
            Hours
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {HOURS.map((h) => (
              <div key={h.day} className="pb-3 border-b" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
                <p className="text-sm uppercase tracking-[0.1em] mb-1" style={{ color: "#D4A847" }}>
                  {h.day}
                </p>
                <p className="text-base" style={{ color: "rgba(255,255,255,0.7)" }}>
                  {h.hours}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="py-16 md:py-20" style={{ background: "#1C0F07", color: "#FAF6EF" }}>
        <div className="max-w-[900px] mx-auto px-6 lg:px-10">
          <h3
            className="font-serif text-center mb-8"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
              fontWeight: 500,
            }}
          >
            Frequently asked
          </h3>
          {FAQ.map((f, i) => (
            <FAQItem
              key={i}
              item={f}
              open={openFaq === i}
              onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function BlogSection() {
  const [activePost, setActivePost] = useState(POSTS[0]);
  return (
    <section id="blog" className="py-16 md:py-24" style={{ background: "#FAF6EF" }}>
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.15em] mb-3 font-medium" style={{ color: "#C8732A" }}>
            The journal
          </p>
          <h2
            className="font-serif leading-tight"
            style={{
              fontFamily: "'Lora', Georgia, serif",
              fontSize: "clamp(2rem, 4vw, 3rem)",
              color: "#1C0F07",
              fontWeight: 500,
            }}
          >
            Field notes from the bakery
          </h2>
        </div>
        <div
          className="grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden mb-12"
          style={{ background: "#1C0F07" }}
        >
          <div className="aspect-[4/3] md:aspect-auto">
            <img src={activePost.img} alt={activePost.title} className="w-full h-full object-cover" />
          </div>
          <div className="p-8 md:p-12 flex flex-col justify-center text-white">
            <span
              className="inline-block w-fit px-3 py-1 rounded-full text-xs font-semibold mb-4"
              style={{ background: "#C8732A", color: "#fff" }}
            >
              {activePost.cat}
            </span>
            <h3
              className="font-serif mb-3"
              style={{
                fontFamily: "'Lora', Georgia, serif",
                fontSize: "clamp(1.5rem, 3vw, 2.25rem)",
                fontWeight: 500,
                lineHeight: 1.2,
              }}
            >
              {activePost.title}
            </h3>
            <p className="mb-6" style={{ color: "rgba(255,255,255,0.7)" }}>
              {activePost.excerpt}
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                {activePost.read} read
              </span>
              <Button variant="inverted">Read More</Button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {POSTS.map((p, i) => (
              <button
                key={i}
                onClick={() => setActivePost(p)}
                className="text-left rounded-xl overflow-hidden transition-transform hover:-translate-y-1"
                style={{
                  background: "#fff",
                  boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)",
                }}
              >
                <div className="aspect-[3/2] overflow-hidden">
                  <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2"
                    style={{ background: "#F5EDD8", color: "#C8732A" }}
                  >
                    {p.cat}
                  </span>
                  <h4
                    className="text-lg font-semibold mb-2 leading-snug"
                    style={{ color: "rgba(0,0,0,0.87)", letterSpacing: "-0.01em" }}
                  >
                    {p.title}
                  </h4>
                  <p className="text-sm mb-3" style={{ color: "rgba(0,0,0,0.58)" }}>
                    {p.excerpt}
                  </p>
                  <p className="text-xs" style={{ color: "rgba(0,0,0,0.4)" }}>
                    {p.read} read
                  </p>
                </div>
              </button>
            ))}
          </div>
          <aside className="space-y-6">
            <div
              className="p-6 rounded-2xl"
              style={{ background: "#fff", boxShadow: "0px 0px .5px rgba(0,0,0,0.14), 0px 1px 1px rgba(0,0,0,0.24)" }}
            >
              <h4 className="text-lg font-bold mb-4" style={{ color: "rgba(0,0,0,0.87)" }}>
                Most read
              </h4>
              <ol className="space-y-3">
                {POSTS.slice(0, 4).map((p, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-2xl font-serif" style={{ fontFamily: "'Lora', Georgia, serif", color: "#C8732A" }}>
                      {i + 1}
                    </span>
                    <p className="text-sm leading-snug" style={{ color: "rgba(0,0,0,0.87)" }}>
                      {p.title}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div
              className="p-6 rounded-2xl"
              style={{ background: "#D4A847", color: "#1C0F07" }}
            >
              <h4 className="text-lg font-bold mb-2" style={{ letterSpacing: "-0.01em" }}>
                The Friday letter
              </h4>
              <p className="text-sm mb-4">
                One short note on Friday — what's baking, what we're reading, what to put in your basket.
              </p>
              <div className="space-y-2">
                <input
                  type="email"
                  placeholder="you@email.com"
                  className="w-full p-3 rounded-full text-sm outline-none"
                  style={{ background: "#fff", color: "#1C0F07" }}
                />
                <Button variant="dark" full>Subscribe</Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer style={{ background: "#1C0F07", color: "#FAF6EF" }} className="py-16">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 md:col-span-2">
            <p
              className="text-3xl font-serif mb-3"
              style={{ fontFamily: "'Lora', Georgia, serif", color: "#fff" }}
            >
              La Farine
            </p>
            <p className="text-sm leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>
              A neighborhood bakery in Cobble Hill, Brooklyn. Open seven days, since 2014.
            </p>
            <p className="text-sm" style={{ color: "#D4A847" }}>
              ★ 4.9 on Google · 1,200+ reviews
            </p>
          </div>
          {[
            { title: "Visit", links: ["248 Court Street", "Brooklyn, NY 11201", "(718) 555-0248", "hello@lafarine.nyc"] },
            { title: "Shop", links: ["Menu", "Order Online", "Gift Cards", "Farine Rewards"] },
            { title: "Read", links: ["Our Story", "The Journal", "Press", "Cookbook"] },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold uppercase tracking-[0.1em] mb-3" style={{ color: "#D4A847" }}>
                {col.title}
              </p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-sm hover:underline" style={{ color: "rgba(255,255,255,0.7)" }}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          className="pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-4"
          style={{ borderColor: "rgba(255,255,255,0.1)" }}
        >
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
            © 2026 La Farine Bakehouse. All rights reserved.
          </p>
          <div className="flex gap-3">
            <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.08)" }}>
              <InstagramIcon size={16} color="#fff" />
            </a>
            <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.08)" }}>
              <FacebookIcon size={16} color="#fff" />
            </a>
            <a href="#" className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.08)" }}>
              <TwitterIcon size={16} color="#fff" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function CookieBar() {
  const [show, setShow] = useState(true);
  if (!show) return null;
  return (
    <div
      className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:max-w-md z-40 p-5 rounded-2xl"
      style={{ background: "#1C0F07", color: "#FAF6EF", boxShadow: "0 8px 24px rgba(0,0,0,0.3)" }}
    >
      <p className="text-sm mb-4">
        We use cookies to remember your favorites and improve the site. Nothing sold, nothing shared.
      </p>
      <div className="flex gap-3">
        <Button variant="primary" onClick={() => setShow(false)}>Agree</Button>
        <Button variant="onDark" onClick={() => setShow(false)}>Manage</Button>
      </div>
    </div>
  );
}

function App() {
  const [cart, setCart] = useState([]);
  const [active, setActive] = useState("hero");
  const [mobileOpen, setMobileOpen] = useState(false);
  const sectionsRef = useRef({});

  const onNavClick = (id) => {
    setActive(id);
    const el = document.getElementById(id);
    if (el) {
      const offset = id === "hero" ? 0 : 110;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const onScroll = () => {
      const ids = ["hero", "menu", "about", "order", "gallery", "blog", "contact"];
      const offset = 150;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top <= offset && r.bottom > offset) {
            setActive(id);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Kalam:wght@400;700&family=Nunito+Sans:wght@400;500;600;700;800&display=swap');
        html { font-size: 62.5%; }
        body {
          font-family: 'Nunito Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
          font-size: 1.6rem;
          line-height: 1.5;
          color: rgba(0,0,0,0.87);
          letter-spacing: -0.01em;
          background: #FAF6EF;
          -webkit-font-smoothing: antialiased;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        * { box-sizing: border-box; }
        button { font-family: inherit; cursor: pointer; }
        a { text-decoration: none; color: inherit; }
        ::selection { background: #D4A847; color: #1C0F07; }
        @media (max-width: 767px) {
          html { font-size: 56%; }
        }
      `}</style>
      <AnnouncementStrip />
      <GlobalNav
        active={active}
        onNavClick={onNavClick}
        mobileOpen={mobileOpen}
        onMobileToggle={() => setMobileOpen((v) => !v)}
      />
      <main className="pt-[110px]">
        <HeroSection onNavClick={onNavClick} />
        <MenuSection onAdd={(p) => setCart((c) => [...c, p])} onNavClick={onNavClick} />
        <TestimonialsSection />
        <AboutSection onNavClick={onNavClick} />
        <OrderSection cart={cart} setCart={setCart} />
        <GallerySection />
        <BlogSection />
        <ContactSection />
      </main>
      <Footer />
      <FloatingOrderBtn onClick={() => onNavClick("order")} />
      <CookieBar />
    </>
  );
}

export default App;
