import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Crown, Sparkles, Star, Package } from "lucide-react";
import { Crest } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { COLLECTION, drawPack, type Collectible, type Rarity } from "@/lib/collectibles";

export const Route = createFileRoute("/caderneta")({
  head: () => ({ meta: [
    { title: "Caderneta digital | Benfica Independente" },
    { name: "description", content: "Abre pacotes de cartas do Benfica e completa a tua caderneta digital." },
    { property: "og:title", content: "Caderneta digital | Benfica Independente" },
    { property: "og:description", content: "Cartas do plantel, momentos históricos e lendas do Benfica." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: CadernetaPage,
});

const FILTERS: { key: "all" | Rarity; label: string }[] = [
  { key: "all", label: "Todas" }, { key: "base", label: "Plantel" }, { key: "momento", label: "Momentos" }, { key: "lenda", label: "Lendas" },
];
const FACE: Record<Rarity, string> = {
  base: "bg-gradient-red text-primary-foreground",
  momento: "bg-gradient-moment text-primary-foreground holo",
  lenda: "bg-gradient-gold text-ink holo",
};

function CardFace({ c, size = "md" }: { c: Collectible; size?: "md" | "lg" }) {
  const Icon = c.rarity === "lenda" ? Crown : c.rarity === "momento" ? Sparkles : Star;
  return (
    <div className={`relative flex aspect-[2/3] w-full flex-col overflow-hidden rounded-2xl border-4 border-primary-foreground/80 p-3 shadow-red ${FACE[c.rarity]}`}>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
        <span>Nº {c.no}</span><Icon className="h-4 w-4" />
      </div>
      <div className="grid flex-1 place-items-center">
        <span className={`font-display font-bold opacity-90 ${size === "lg" ? "text-6xl" : "text-4xl"}`}>
          {c.title.split(" ").map((w) => w[0]).join("").slice(0, 2)}
        </span>
      </div>
      <p className={`font-display font-bold uppercase leading-tight ${size === "lg" ? "text-xl" : "text-sm"}`}>{c.title}</p>
      <p className="text-xs opacity-85">{c.subtitle} · {c.tag}</p>
    </div>
  );
}

function CardBack() {
  return (
    <div className="grid aspect-[2/3] w-full place-items-center rounded-2xl border-4 border-gold bg-gradient-ink shadow-soft">
      <Crest className="h-16 w-16" />
    </div>
  );
}

function FlipCard({ c, delay }: { c: Collectible; delay: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button type="button" aria-label={flipped ? c.title : "Virar carta"} onClick={() => setFlipped(true)}
      className="perspective w-40 animate-card-rise sm:w-52" style={{ animationDelay: `${delay}ms` }}>
      <div className={`relative preserve-3d transition-transform duration-700 ${flipped ? "rotate-y-180" : ""}`}>
        <div className="backface-hidden"><CardBack /></div>
        <div className="absolute inset-0 backface-hidden rotate-y-180"><CardFace c={c} size="lg" /></div>
      </div>
    </button>
  );
}

function CadernetaPage() {
  const [owned, setOwned] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<"all" | Rarity>("all");
  const [stage, setStage] = useState<"idle" | "opening" | "reveal">("idle");
  const [pack, setPack] = useState<Collectible[]>([]);

  const unique = COLLECTION.filter((c) => (owned[c.id] ?? 0) > 0).length;
  const pct = Math.round((unique / COLLECTION.length) * 100);

  function openPack() {
    setPack(drawPack());
    setStage("opening");
    window.setTimeout(() => setStage("reveal"), 1000);
  }
  function collect() {
    setOwned((o) => { const n = { ...o }; pack.forEach((c) => { n[c.id] = (n[c.id] ?? 0) + 1; }); return n; });
    setStage("idle"); setPack([]);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-foreground">Demonstração</span>
      <h1 className="mt-3 font-display text-4xl font-bold uppercase md:text-5xl">Caderneta <span className="text-primary">digital</span></h1>
      <p className="mt-2 max-w-xl text-muted-foreground">Cada jogo que avaliares por completo dá-te um pacote com 3 cartas. Nesta versão de teste podes abrir pacotes à vontade.</p>

      <section className="mt-8 rounded-3xl bg-gradient-ink p-6 text-ink-foreground md:p-10">
        {stage === "idle" && (
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="grid h-56 w-40 place-items-center rounded-2xl border-4 border-gold bg-gradient-red shadow-red">
              <div className="flex flex-col items-center gap-2"><Crest className="h-14 w-14" /><Package className="h-6 w-6" /><span className="font-display text-sm font-bold uppercase">Pacote · 3 cartas</span></div>
            </div>
            <Button size="lg" onClick={openPack} className="rounded-full px-8 font-bold">Abrir pacote</Button>
            <p className="text-xs text-ink-foreground/70">Plantel 80% · Momentos 15% · Lendas 5%</p>
          </div>
        )}
        {stage === "opening" && (
          <div className="flex justify-center"><div className="grid h-56 w-40 animate-pack-shake place-items-center rounded-2xl border-4 border-gold bg-gradient-red shadow-red"><Crest className="h-14 w-14" /></div></div>
        )}
        {stage === "reveal" && (
          <div className="flex flex-col items-center gap-6">
            <p className="font-display text-xl font-bold uppercase">Toca em cada carta para a virar</p>
            <div className="flex flex-wrap justify-center gap-4">{pack.map((c, i) => <FlipCard key={`${c.id}-${i}`} c={c} delay={i * 150} />)}</div>
            <Button size="lg" onClick={collect} className="rounded-full px-8 font-bold">Colocar na caderneta</Button>
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase">A minha coleção</h2>
            <p className="text-sm text-muted-foreground">{unique} / {COLLECTION.length} cartas · {pct}%</p>
            <div className="mt-2 h-2 w-64 max-w-full overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} /></div>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Button key={f.key} size="sm" variant={filter === f.key ? "default" : "outline"} className="rounded-full" onClick={() => setFilter(f.key)}>{f.label}</Button>
            ))}
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {COLLECTION.filter((c) => filter === "all" || c.rarity === filter).map((c) => {
            const n = owned[c.id] ?? 0;
            return n > 0 ? (
              <div key={c.id} className="relative">
                <CardFace c={c} />
                {n > 1 && <span className="absolute -right-2 -top-2 rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-ink-foreground">x{n}</span>}
              </div>
            ) : (
              <div key={c.id} className="grid aspect-[2/3] place-items-center rounded-2xl border-2 border-dashed bg-muted/50 text-center text-muted-foreground">
                <div><p className="font-display text-2xl font-bold">{c.no}</p><p className="text-xs">{c.tag}</p></div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
