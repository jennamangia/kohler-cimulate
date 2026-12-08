import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Product = {
  name: string;
  image: string;
  price: string;
  variant: string;
  path: string;
  features: string;
  reason: string;
};

// US offer prices for the linked variants, checked on Kohler.com on December 8, 2026.
const contemporary = {
  name: 'Contemporary Round 8" single-function rainhead, 2.5 gpm',
  image: "contemporary-rainhead",
  price: "$438.04",
  variant: "Polished Chrome · K-13688-CP",
  path: "showers/shop-shower-heads/8-rainhead-with-katalyst-air-induction-technology-2-5-gpm-13688?skuId=13688-CP",
  features: "Katalyst® air induction · 8-inch round sprayface",
  reason: "A single drenching spray with the higher maximum flow of the two.",
};

const statement = {
  name: 'Statement® Oblong 14" two-function rainhead, 1.75 gpm',
  image: "statement-rainhead",
  price: "$878.85",
  variant: "Polished Chrome · K-26295-G-CP",
  path: "showers/shop-shower-heads/statement-oval-12-two-function-1-75-gpm-rainhead-with-katalyst-air-induction-technology-26295-g?skuId=26295-G-CP",
  features: "Katalyst® Full Coverage · Deep Massage",
  reason: "A wider rainhead with a separate targeted massage spray for your spa shower.",
};

const rainheads = [contemporary, statement];

const complements = [
  {
    name: 'Ceric® 60" x 29" freestanding bath',
    image: "ceric-bath",
    price: "$3,659.62",
    variant: "White · K-25984-0",
    path: "bathtubs/shop-bathtubs/ceric-60-x-29-freestanding-bath-25984?skuId=25984-0",
    features: "17-inch soaking depth · Integral lumbar support",
    reason: "A deep soak with back support in a 60-inch freestanding footprint.",
  },
  {
    name: 'Verdera® 24" x 33" lighted mirror',
    image: "verdera-mirror",
    price: "$964.01",
    variant: "K-99571-TLC-NA",
    path: "mirrors-and-medicine-cabinets/shop-mirrors-and-medicine-cabinets/verdera-lighted-mirror-24-w-x-33-h-99571-tlc?skuId=99571-TLC-NA",
    features: "Built-in LEDs · 2,200 lumens · Compatible with wall-mount LED dimmers",
    reason: "Even vanity light for grooming that you can dim with a compatible control.",
  },
];

const comparison = [
  ["Price · Polished Chrome", contemporary.price, statement.price],
  ["Spray", "Katalyst® rain", "Katalyst® Full Coverage + Deep Massage"],
  ["Maximum flow", "2.5 gpm", "1.75 gpm at 80 psi"],
  ["Rainhead size", "8″ round", "14″ nominal width, oblong"],
  [
    "Finishes",
    "8 options, including Polished Chrome, Matte Black and Vibrant Brushed Nickel",
    "Same 8 finish options",
  ],
  [
    "Installation",
    "Wall or ceiling mount · ½″–14 NPT connection",
    "Ceiling mount · two-function arm and flange sold separately",
  ],
];

function ProductImage({ product }: { product: Product }) {
  return (
    <img
      src={`/images/shopper-agent/${product.image}.webp`}
      alt={product.name}
      width={560}
      height={560}
      className="aspect-square w-full bg-white object-contain"
    />
  );
}

function ProductLink({ product }: { product: Product }) {
  return (
    <a
      href={`https://www.kohler.com/en/products/${product.path}`}
      target="_blank"
      rel="noreferrer"
      className="font-semibold underline decoration-[#a8a5a0] underline-offset-2 hover:decoration-current"
    >
      {product.name}
    </a>
  );
}

const carousels = {
  rainheads: {
    id: "recommended-rainheads",
    title: "Rainheads for your shower",
    products: rainheads,
  },
  complements: {
    id: "spa-complements",
    title: "Complete your spa bathroom",
    products: complements,
  },
};

export function ProductCarousel({ collection }: { collection: keyof typeof carousels }) {
  const { id, title, products } = carousels[collection];
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  function move(direction: -1 | 1) {
    const card = track.current?.firstElementChild;
    if (!card) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollBy({
      left: direction * (card.getBoundingClientRect().width + 8),
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <div className="min-w-0 rounded-xl border border-[#dedcd7] bg-white p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p id={`${id}-heading`} className="text-xs font-semibold">
          {title}
        </p>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Previous product"
            aria-controls={id}
            disabled={edges.start}
            onClick={() => move(-1)}
            className="rounded p-1 hover:bg-[#ecebe8] disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next product"
            aria-controls={id}
            disabled={edges.end}
            onClick={() => move(1)}
            className="rounded p-1 hover:bg-[#ecebe8] disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        id={id}
        ref={track}
        aria-labelledby={`${id}-heading`}
        className="flex w-full min-w-0 snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pb-2"
        onScroll={(event) => {
          const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget;
          setEdges({ start: scrollLeft <= 1, end: scrollLeft + clientWidth >= scrollWidth - 1 });
        }}
      >
        {products.map((product) => (
          <li
            key={product.path}
            className="w-[78%] max-w-60 shrink-0 snap-start overflow-hidden rounded-lg border border-[#dedcd7]"
          >
            <ProductImage product={product} />
            <div className="space-y-1.5 p-2.5 text-xs leading-snug">
              <ProductLink product={product} />
              <p className="text-sm font-semibold">{product.price}</p>
              <p className="text-[#55514b]">{product.variant}</p>
              <p>{product.features}</p>
              <p className="text-[#55514b]">{product.reason}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs leading-snug text-[#55514b]">
        Kohler US prices for shown variants as of Dec. 8, 2026.
      </p>
    </div>
  );
}

export function RainheadComparison() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#dedcd7]">
      <table className="w-full table-fixed border-collapse bg-white text-xs leading-snug wrap-break-word">
        <caption className="bg-[#f5f4f1] p-2.5 text-left text-sm font-semibold">
          Compare the two rainheads
        </caption>
        <thead>
          <tr className="divide-x divide-[#dedcd7]">
            {rainheads.map((product) => (
              <th key={product.path} scope="col" className="p-2 text-left align-top">
                <ProductImage product={product} />
                <ProductLink product={product} />
              </th>
            ))}
          </tr>
        </thead>
        {comparison.map(([label, left, right]) => (
          <tbody key={label}>
            <tr>
              <th colSpan={2} scope="rowgroup" className="bg-[#f5f4f1] px-2 py-1.5 text-left">
                {label}
              </th>
            </tr>
            <tr className="divide-x divide-[#dedcd7] align-top">
              <td className="p-2">{left}</td>
              <td className="p-2">{right}</td>
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  );
}
