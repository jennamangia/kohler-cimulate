import { useEffect, useRef, useState } from "react";
import { MessageCircle, Pause, Play, RotateCcw, X, ZoomIn } from "lucide-react";
import { FaucetCarousel } from "./FaucetCarousel";
import { Lightbox } from "./Sections";

const productPage = "/images/shopper-agent/kohler-vox-product-page.webp";
const productAlt =
  "Kohler’s WasteLAB Vox product page for the 23-inch rectangular vessel bathroom sink.";

const exchanges = [
  {
    question: "How does the Vox sink install?",
    answer:
      "The WasteLAB Vox is a rectangular vessel sink. It sits on top of the counter. This model is 23 inches wide and has no overflow.",
  },
  {
    question: "Will it fit on my small vanity?",
    answer:
      "Check the countertop depth and width against the installation guide, and leave room behind the sink if you plan to mount the faucet on the counter.",
  },
  {
    question: "Can I see some faucet options?",
    answer:
      "Here are three Kohler bathroom sink faucets to compare. Check the spout height and reach against the basin rim and your countertop layout before choosing.",
    faucets: true,
  },
  {
    question: "What else should I check before ordering?",
    answer:
      "Confirm the drain type for a sink without an overflow, the faucet hole spacing, and the clearance below the countertop for plumbing.",
  },
];

const openingPause = 600;
const autoplayDelay = 1000;
const visibilityThreshold = 0.5;
const messages = exchanges
  .flatMap(({ question, answer, faucets }) => [
    { speaker: "Shopper" as const, text: question, pause: 1800 },
    { speaker: "Shopper Agent" as const, text: answer, pause: faucets ? 8500 : 5500, faucets },
  ])
  .concat({
    speaker: "Shopper Agent",
    text: "Start with the sink dimensions, then verify the faucet and drain against your installation before ordering.",
    pause: 0,
    faucets: false,
  });

function ChatBubble({ speaker, text }: { speaker: "Shopper" | "Shopper Agent"; text: string }) {
  const shopper = speaker === "Shopper";

  return (
    <p
      className={`w-fit max-w-[92%] rounded-2xl p-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 ${
        shopper ? "ml-auto rounded-tr-sm bg-[#ecebe8]" : "rounded-tl-sm bg-[#f5f4f1]"
      }`}
    >
      <span className="sr-only">{speaker}: </span>
      {text}
    </p>
  );
}

export function ShopperAgent() {
  const [open, setOpen] = useState(true);
  const [visibleMessages, setVisibleMessages] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [inView, setInView] = useState<boolean | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const remainingPause = useRef<number | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lastTop = useRef(0);
  const complete = visibleMessages === messages.length;
  const active = open && playing && inView !== false && !zoom && !complete;
  const typing = active && messages[visibleMessages - 1]?.speaker === "Shopper";

  useEffect(() => {
    const demo = panel.current;
    if (!demo || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (entry)
          setInView(entry.isIntersecting && entry.intersectionRatio >= visibilityThreshold);
      },
      { threshold: visibilityThreshold },
    );
    observer.observe(demo);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !open || zoom || started.current) return;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (motion?.matches) return;

    const timer = window.setTimeout(() => {
      if (started.current || motion?.matches) return;
      started.current = true;
      setVisibleMessages(1);
      setPlaying(true);
    }, autoplayDelay);
    return () => window.clearTimeout(timer);
  }, [inView, open, zoom]);

  useEffect(() => {
    if (!active) return;
    const delay = remainingPause.current ?? messages[visibleMessages - 1]?.pause ?? openingPause;
    const deadline = Date.now() + delay;
    let fired = false;
    const timer = window.setTimeout(() => {
      fired = true;
      remainingPause.current = null;
      setVisibleMessages((count) => count + 1);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      if (!fired) remainingPause.current = Math.max(0, deadline - Date.now());
    };
  }, [visibleMessages, active]);

  useEffect(() => {
    const log = transcript.current;
    if (!open || !log || !following.current) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    log.scrollTo?.({
      top: log.scrollHeight,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }, [open, visibleMessages, typing]);

  return (
    <section id="shopper-agent" className="mx-auto max-w-7xl px-6 py-24">
      <div className="reveal max-w-4xl">
        <h2 className="text-4xl font-semibold md:text-5xl">
          Search Helps Shoppers Find It.{" "}
          <span className="text-gradient">Shopper Agent Helps Them Choose It.</span>
        </h2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
          Once a shopper discovers a promising product, Cimulate’s conversational shopping
          experience can help answer product questions, check installation requirements, and explore
          complementary products directly within the existing storefront.
        </p>
      </div>
      <figure className="reveal mt-10 overflow-hidden rounded-2xl border bg-card shadow-soft">
        <figcaption className="border-b bg-secondary px-4 py-3 text-sm font-semibold text-primary sm:px-6">
          Illustrative Shopper Agent experience
          <span className="mt-1 block text-xs font-medium text-muted-foreground sm:ml-3 sm:mt-0 sm:inline">
            Captured product page with a scripted Shopper Agent demonstration
          </span>
        </figcaption>
        <div className="grid grid-cols-1 items-start lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <img
              src={productPage}
              alt={productAlt}
              width={1600}
              height={1280}
              className="block h-auto w-full"
              loading="lazy"
            />
            <div className="border-t px-4 py-2 text-right">
              <button
                type="button"
                onClick={() => setZoom(true)}
                className="inline-flex items-center gap-2 rounded px-1 py-1 text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <ZoomIn className="size-4" aria-hidden="true" /> Enlarge product page
              </button>
            </div>
          </div>
          <div className="min-w-0 self-stretch border-t bg-[#f5f4f1] p-4 lg:border-l lg:border-t-0">
            <div
              id="product-conversation"
              ref={panel}
              hidden={!open}
              className="overflow-hidden rounded-2xl border border-[#dedcd7] bg-white text-[#202020] shadow-soft"
            >
              <header className="flex items-center gap-3 bg-[#242424] px-4 py-3 text-white">
                <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold">Ask about Vox</h3>
                  <p className="text-xs text-white/90">Shopper Agent</p>
                </div>
                <button
                  ref={close}
                  type="button"
                  aria-label="Close Shopper Agent"
                  onClick={() => {
                    setOpen(false);
                    requestAnimationFrame(() => launcher.current?.focus());
                  }}
                  className="rounded-full p-2 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </header>
              <div
                id="product-transcript"
                ref={transcript}
                role="log"
                aria-label="Vox conversation history"
                aria-relevant="additions"
                tabIndex={0}
                onScroll={(event) => {
                  if (!open) return;
                  const log = event.currentTarget;
                  const atBottom = log.scrollHeight - log.clientHeight - log.scrollTop <= 12;
                  if (atBottom || log.scrollTop < lastTop.current) following.current = atBottom;
                  lastTop.current = log.scrollTop;
                }}
                className="h-[22rem] space-y-3 overflow-y-auto overscroll-contain px-4 py-4 text-sm leading-relaxed [overflow-anchor:none] [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#242424] lg:h-[30rem]"
              >
                {!visibleMessages && !playing && (
                  <p className="rounded-xl bg-[#f5f4f1] p-4">
                    Watch a shopper check whether the Vox sink suits their vanity and compare faucet
                    options.
                  </p>
                )}
                {messages.slice(0, visibleMessages).map(({ speaker, text, faucets }) => (
                  <div key={text} className="space-y-2">
                    <ChatBubble speaker={speaker} text={text} />
                    {faucets && <FaucetCarousel />}
                  </div>
                ))}
                {typing && (
                  <div
                    aria-hidden="true"
                    className="flex w-fit gap-1 rounded-2xl bg-[#f5f4f1] px-3 py-3"
                  >
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        style={{ animationDelay: `${dot * 120}ms` }}
                        className="size-1.5 rounded-full bg-[#242424]/60 motion-safe:animate-bounce"
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="border-t border-[#dedcd7] px-4 py-3">
                <button
                  type="button"
                  onClick={() => {
                    started.current = true;
                    if (complete) {
                      following.current = true;
                      lastTop.current = 0;
                      transcript.current?.scrollTo?.({ top: 0, behavior: "instant" });
                      setVisibleMessages(0);
                      setPlaying(true);
                    } else {
                      setPlaying((active) => !active);
                    }
                  }}
                  aria-controls="product-transcript"
                  className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-xl border border-[#242424]/30 px-3 py-2 text-left text-xs font-semibold text-[#242424] hover:bg-[#ecebe8] focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {complete ? (
                    <RotateCcw className="size-4" aria-hidden="true" />
                  ) : playing ? (
                    <Pause className="size-4" aria-hidden="true" />
                  ) : (
                    <Play className="size-4" aria-hidden="true" />
                  )}
                  {complete
                    ? "Replay conversation"
                    : playing
                      ? "Pause conversation"
                      : visibleMessages
                        ? "Resume conversation"
                        : "Play conversation"}
                </button>
              </div>
            </div>
            {!open && (
              <button
                ref={launcher}
                type="button"
                aria-expanded={open}
                aria-controls="product-conversation"
                onClick={() => {
                  setOpen(true);
                  if (!started.current) {
                    started.current = true;
                    setPlaying(true);
                  }
                  requestAnimationFrame(() => close.current?.focus());
                }}
                className="ml-auto flex items-center gap-2 rounded-full bg-[#242424] px-4 py-3 text-sm font-semibold text-white hover:bg-[#404040] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#242424]"
              >
                <MessageCircle className="size-4" aria-hidden="true" /> Ask about Vox
              </button>
            )}
          </div>
        </div>
      </figure>
      <div className="reveal mt-8 max-w-3xl">
        <p className="text-xl font-semibold">From product discovery to purchase confidence.</p>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          Search connects shoppers to relevant products. Shopper Agent helps them explore the
          details, ask questions, and feel confident about their choice.
        </p>
      </div>
      <Lightbox
        src={zoom ? productPage : null}
        onClose={() => setZoom(false)}
        label="Enlarged Vox product page"
        alt={productAlt}
      />
    </section>
  );
}
