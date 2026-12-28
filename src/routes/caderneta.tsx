import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowRight, Check, Crown, Sparkles, Star } from "lucide-react";
import { Crest } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { COLLECTION, drawPack, canCollect, tearProgress, OPEN_THRESHOLD, PACK_SIZE, type Collectible, type Rarity } from "@/lib/collectibles";
import { getCollectiblePhotos } from "@/lib/collectibles.functions";
import packAsset from "@/assets/pacote-caderneta.webp.asset.json";
import pavlidisAsset from "@/assets/carta-pavlidis.webp.asset.json";
import stadiumAsset from "@/assets/header-estadio.png.asset.json";

const photosQuery = queryOptions({ queryKey: ["collectible-photos"], queryFn: () => getCollectiblePhotos(), staleTime: 300_000 });
export const Route = createFileRoute("/caderneta")({
  loader: ({ context }) => context.queryClient.ensureQueryData(photosQuery),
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
const LABEL: Record<Rarity, string> = { base: "Plantel", momento: "Momento", lenda: "Lenda" };

function CardFace({ c, photo, featured = false }: { c: Collectible; photo?: string | null; featured?: boolean }) {
  const Icon = c.rarity === "lenda" ? Crown : c.rarity === "momento" ? Sparkles : Star;
  return <div className={`collectible-face rarity-${c.rarity} ${featured ? "card-featured" : ""}`}>
    {c.id === "b8" ? <img className="pavlidis-art" src={pavlidisAsset.url} alt="Carta de Vangelis Pavlidis" width={720} height={1019} loading="lazy" /> : <>
      <div className="card-metal-edge" />
      <div className="card-face-top"><span>{c.tag}</span><Icon size={18} /></div>
      {photo ? <img className="card-player-photo" src={photo} alt={c.title} width={320} height={320} loading="lazy" /> : <div className="card-symbol"><Crest className="h-20 w-20" /><span>{c.rarity === "base" ? "Fotografia por adicionar" : c.subtitle}</span></div>}
      <div className="card-face-name"><span>{c.subtitle}</span><strong>{c.title}</strong><Crest className="h-8 w-8" /></div>
    </>}
    <span className="card-rarity"><Icon size={12} /> {LABEL[c.rarity]} · Nº {c.no}</span>
  </div>;
}
function CardBack() {
  return <div className="collectible-back"><div className="card-metal-edge" /><Crest className="h-16 w-16" /><span>BENFICA<br />INDEPENDENTE</span><small>CADERNETA DIGITAL</small></div>;
}

function CadernetaPage() {
  const { data: photos } = useSuspenseQuery(photosQuery);
  const [owned, setOwned] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<"all" | Rarity>("all");
  const [stage, setStage] = useState<"idle" | "opening" | "fan" | "collected">("idle");
  const [pack, setPack] = useState<Collectible[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; width: number; progress: number; pointer: number } | null>(null);
  const unique = COLLECTION.filter((c) => (owned[c.id] ?? 0) > 0).length;
  const pct = Math.round((unique / COLLECTION.length) * 100);
  const complete = canCollect(revealed);
  const current = selected === null ? null : pack[selected];
  const photoFor = (c: Collectible) => photos.find((p) => p.name === c.title)?.photo_url ?? null;

  function openPack() {
    if (stage !== "idle") return;
    setPack(drawPack()); setRevealed(Array(PACK_SIZE).fill(false)); setProgress(1); setDragging(false); drag.current = null; setStage("opening");
  }
  function startDrag(e: PointerEvent<HTMLButtonElement>) {
    if (stage !== "idle" || (e.pointerType === "mouse" && e.button !== 0)) return;
    const width = e.currentTarget.getBoundingClientRect().width;
    drag.current = { x: e.clientX, width, progress: 0, pointer: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId); setDragging(true);
  }
  function moveDrag(e: PointerEvent<HTMLButtonElement>) {
    if (!drag.current || drag.current.pointer !== e.pointerId) return;
    const value = tearProgress(e.clientX - drag.current.x, drag.current.width);
    drag.current.progress = value; setProgress(value);
    if (value >= OPEN_THRESHOLD) openPack();
  }
  function endDrag() {
    if (!drag.current) return;
    drag.current = null; setDragging(false); setProgress(0);
  }
  function reveal(i: number) {
    setSelected(i); setRevealed((r) => r.map((v, n) => n === i ? true : v));
  }
  function collect() {
    if (!complete || stage !== "fan") return;
    setOwned((o) => { const next = { ...o }; pack.forEach((c) => { next[c.id] = (next[c.id] ?? 0) + 1; }); return next; });
    setStage("collected");
  }
  function reset() { setStage("idle"); setPack([]); setRevealed([]); setSelected(null); setProgress(0); }

  return <main className="mx-auto max-w-6xl px-4 py-10">
    <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-foreground">Demonstração</span>
    <h1 className="mt-3 font-display text-4xl font-bold uppercase md:text-5xl">Caderneta <span className="text-primary">digital</span></h1>
    <p className="mt-2 max-w-2xl text-muted-foreground">Cinco cartas. Uma nova história para colecionar. Experimenta abrir um pacote e descobrir o plantel, os momentos e as lendas.</p>
    <section className={`pack-arena mt-8 stage-${stage}`} aria-label="Abertura de pacote">
      <img src={stadiumAsset.url} alt="" width={1536} height={1024} fetchPriority="high" className="arena-stadium" />
      <div className="arena-shade" />
      <div className="arena-heading"><span>BENFICA INDEPENDENTE · COLEÇÃO DIGITAL</span><h2>{stage === "idle" ? "A próxima carta é tua." : stage === "collected" ? "Mais histórias na tua caderneta." : "Descobre as tuas cinco cartas."}</h2></div>
      {(stage === "idle" || stage === "opening") && <div className="pack-centre">
        <p className="tear-hint">ARRASTA PARA ABRIR <ArrowRight size={18} /></p>
        <div className={`pack-wrapper ${dragging ? "is-dragging" : ""}`} style={{ "--tear": progress } as CSSProperties}>
          <img src={packAsset.url} alt="Pacote Benfica Independente com o logótipo das mãos" width={600} height={832} className="pack-body" />
          <button type="button" aria-label="Faixa superior: arrasta para a direita para abrir" className="pack-strip" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPack(); } }} disabled={stage !== "idle"}>
            <img src={packAsset.url} alt="" width={600} height={832} /><span className="tear-guide"><span /> <ArrowRight size={22} /></span>
          </button>
        </div>
        <p className="pack-help">Do lado esquerdo para o direito · 5 cartas por pacote</p>
      </div>}
      {stage === "opening" && <div className="cards-emerging" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setStage("fan"); }} aria-label="As cinco cartas estão a sair do pacote"><CardBack /></div>}
      {stage === "fan" && <>
        <div className="fan-stack" aria-label="Leque de cinco cartas">
          {pack.map((c, i) => <button type="button" key={`${c.id}-${i}`} className={`fan-card ${revealed[i] ? "is-revealed" : ""}`} style={{ "--slot": i - 2, "--delay": `${i * 65}ms` } as CSSProperties} aria-label={revealed[i] ? `Ver carta ${i + 1}: ${c.title}` : `Revelar carta ${i + 1}`} onClick={() => reveal(i)}>
            {revealed[i] ? <CardFace c={c} photo={photoFor(c)} /> : <CardBack />}
            <span className="fan-number">{revealed[i] ? <Check size={14} /> : i + 1}</span>
          </button>)}
        </div>
        <div className="arena-actions" aria-live="polite"><p>{revealed.filter(Boolean).length} / 5 cartas reveladas</p><span>{complete ? "O teu pacote está completo. Guarda as cinco cartas." : "Toca numa carta para descobrir quem te saiu."}</span>{complete && <Button onClick={collect} size="lg" className="mt-4 rounded-full font-bold">Adicionar à coleção <ArrowRight /></Button>}</div>
      </>}
      {stage === "collected" && <div className="pack-collected"><div className="collected-row">{pack.map((c, i) => <div key={`${c.id}-${i}`}><CardFace c={c} photo={photoFor(c)} /></div>)}</div><p><Check size={18} /> As cinco cartas foram adicionadas à coleção.</p><Button onClick={reset} size="lg" className="rounded-full font-bold">Abrir outro pacote <ArrowRight /></Button></div>}
      <div className="arena-footer"><span>PLANTEL <b>80%</b></span><span>MOMENTOS <b>15%</b></span><span>LENDAS <b>5%</b></span></div>
    </section>
    <p className="mt-3 text-xs text-muted-foreground">Versão de teste: os pacotes são gratuitos e a coleção mantém-se apenas enquanto esta página estiver aberta. Ainda não está ligada às avaliações.</p>
    <Dialog open={current != null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
      <DialogContent className="card-reveal-dialog border-gold/40 bg-gradient-ink text-ink-foreground">
        <DialogTitle className="text-center font-display text-2xl uppercase">{current?.title ?? "Revelar carta"}</DialogTitle>
        <DialogDescription className="text-center text-ink-foreground/70">Carta {(selected ?? 0) + 1} de 5 · {current ? LABEL[current.rarity] : ""}</DialogDescription>
        {current && <div key={selected} className="reveal-card-2d"><CardFace c={current} photo={photoFor(current)} featured /></div>}
        <Button variant="secondary" className="rounded-full font-bold" onClick={() => setSelected(null)}>Voltar ao leque</Button>
      </DialogContent>
    </Dialog>
    <section className="mt-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="font-display text-2xl font-bold uppercase">A minha coleção</h2><p className="text-sm text-muted-foreground">{unique} / {COLLECTION.length} cartas · {pct}%</p><div className="mt-2 h-2 w-64 max-w-full overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} /></div></div><div className="flex flex-wrap gap-2">{FILTERS.map((f) => <Button key={f.key} size="sm" variant={filter === f.key ? "default" : "outline"} className="rounded-full" onClick={() => setFilter(f.key)}>{f.label}</Button>)}</div></div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{COLLECTION.filter((c) => filter === "all" || c.rarity === filter).map((c) => { const n = owned[c.id] ?? 0; return n > 0 ? <div key={c.id} className="relative"><CardFace c={c} photo={photoFor(c)} />{n > 1 && <span className="absolute -right-2 -top-2 rounded-full bg-ink px-2 py-0.5 text-xs font-bold text-ink-foreground">x{n}</span>}</div> : <div key={c.id} className="grid aspect-[2/3] place-items-center rounded-2xl border-2 border-dashed bg-muted/50 text-center text-muted-foreground"><div><p className="font-display text-2xl font-bold">{c.no}</p><p className="text-xs">{c.tag}</p></div></div>; })}</div>
    </section>
  </main>;
}
