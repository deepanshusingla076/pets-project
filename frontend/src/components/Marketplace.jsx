import { Link } from "react-router-dom";

const marketplaceItems = [
  {
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBY8zfSHOISra1hAKQVaMujcBM5bmscNzelQGx726HHtwevkHh84VijnHF8gsQxACFkLzlbW8tGkNpjibMPhpEGx9Pa7OtuuHwzUKXjLdPKtJtYluC4SsQMmt3TR7Uv5MaHjGlAqNza5NciAIKhUAEDmQZYAUaR6kVefpAOSCU0ej7sjJyJ464Y_SuJYPHYJSAOUSQ-nYbyNlrqSNhrjOVtxvUQN8qTQyz6L7hXtWmMATSC1p6jIf5_rNKGlU5LS3Sk1VlpSfkk3bYK",
    alt: "Modern veterinary clinic",
    badge: "Top Rated",
    title: "Veterinary Care",
    description:
      "Full medical checkups, dental cleanings, and emergency surgeries by certified experts.",
    cta: "Find a Clinic",
  },
  {
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAKR0nr6YfShSm_fV-QtmmQ0zyoe6yTKvsyzKohI-WzOBUxOZURR-PYPjUviARKaFLzVUARiuqBSzZ1OopiDFH2MGcjLdMqXbU691NRB1hDHmWUOe9_UZWl-lUsl38ePgCuqIhNB5O_TtGvWNujgD5APJ2drzg10gJcO_gFiAyJttLHTWS7KvUBzIzxKCvj6oGB2IH4buzWfQgdyywPAsH8b-UClA9M9iJbiOkJUOcVLZr_dn5tiuV-Zr1lDG6_A-mNcVLcd7RYCf3E",
    alt: "Dog being groomed at spa",
    badge: null,
    title: "Professional Grooming",
    description:
      "Luxury spas and styling services to keep your pet looking their absolute best and feeling fresh.",
    cta: "Book Groomer",
  },
  {
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDTtP6MMnMkd9F5bTmZOEjETb6Y1_zmOeMYVhujrWQsp8hJQGskPK4cCdKLj68K4OcOChayWGdjbUYMJR5tK8rUmQq41sYnQve-fRvrV7FetyV8xTR_Yt-RNYD9Jwgj_xWP3GO2nTJbqjolSjaA01Q1b9SJcPsCP7wwx4VGq1mCyr6h-rV9LRLgI28ulJ_bkpu1lQU6HtyLiFqWPExVgUEATo_x62DiKDTe1BI8ittcMnnoYGQz3fMItGpGmZHrkU3bIzZkRV367JkH",
    alt: "Dogs playing in daycare",
    badge: null,
    title: "Pet Daycare",
    description:
      "Safe, social environments where your pets can play and learn while you're away at work.",
    cta: "Search Daycare",
  },
];

export default function Marketplace() {
  return (
    <section id="services" className="py-32 bg-surface-container-low/50">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <h2 className="font-headline text-4xl md:text-5xl font-extrabold mb-4">
              Expert Marketplace
            </h2>
            <p className="text-on-surface-variant max-w-xl text-lg">
              Curated professionals ready to pamper your loved ones.
            </p>
          </div>
          <Link
            className="text-primary font-headline font-bold flex items-center gap-2 hover:gap-4 transition-all"
            to="/book"
          >
            View All Services{" "}
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {marketplaceItems.map((item) => (
            <div
              key={item.title}
              className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  alt={item.alt}
                  src={item.image}
                />
                {item.badge && (
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-primary">
                    {item.badge}
                  </div>
                )}
              </div>
              <div className="p-8">
                <h5 className="font-headline text-xl font-bold mb-3">
                  {item.title}
                </h5>
                <p className="text-on-surface-variant text-sm mb-6 leading-relaxed">
                  {item.description}
                </p>
                <button className="w-full py-3 rounded-full border border-outline-variant/30 font-bold hover:bg-primary hover:text-white hover:border-primary transition-all">
                  {item.cta}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
