"use client";
import { Dialog as D } from "radix-ui";
import { ChevronDown, Shirt, Star, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ComponentProps, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { create } from "zustand";
import { src } from "@/lib/media";
import { COLORS, cn, uid } from "@/lib/utils";

/* ---------- transient ui state ---------- */
interface Toast { id: string; text: string; tone: "ok" | "error"; action?: { label: string; run: () => void } }
interface Ask { title: string; body: string; action: string; run: () => void }
interface UI { item: string | null; adding: boolean; toasts: Toast[]; ask: Ask | null; share: string | null; set: (p: Partial<Omit<UI, "set">>) => void }
export const useUI = create<UI>((set) => ({ item: null, adding: false, toasts: [], ask: null, share: null, set }));
export function toast(text: string, opts: { tone?: Toast["tone"]; action?: Toast["action"] } = {}) {
  const id = uid("ts");
  useUI.setState((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone: opts.tone ?? "ok", action: opts.action }] }));
  setTimeout(() => useUI.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), opts.action ? 6000 : 3600);
}
export const confirmThen = (ask: Ask) => useUI.setState({ ask });

/* ---------- primitives ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "dark" | "line" | "soft" | "ghost" | "danger"; size?: "sm" | "md" | "lg" };
export const btn = (tone: BtnProps["tone"] = "primary", size: BtnProps["size"] = "md") => cn(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition duration-200 active:scale-[0.985] disabled:opacity-45 disabled:active:scale-100",
  { sm: "h-8 px-3 text-[0.8rem]", md: "h-10 px-4 text-[0.87rem]", lg: "h-12 px-6 text-[0.95rem]" }[size],
  { primary: "bg-blue text-ink font-semibold hover:bg-[#9bafbd]", dark: "bg-ink text-ivory hover:bg-[#5a4a43]", line: "border border-oat bg-white hover:border-blue hover:bg-powder/40", soft: "bg-powder hover:bg-[#cfdbe1]", ghost: "hover:bg-oat/40", danger: "bg-blush hover:bg-[#dfc6c1]" }[tone],
);
export const Button = ({ tone, size, className, type = "button", ...p }: BtnProps) => <button type={type} className={cn(btn(tone, size), className)} {...p} />;
export const IconBtn = ({ label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button type="button" aria-label={label} title={label} className={cn("grid size-9 shrink-0 place-items-center rounded-lg text-ink transition hover:bg-oat/45 disabled:opacity-35 [&_svg]:size-[18px]", className)} {...p} />
);

export function Img({ k, alt = "", className, ...p }: { k?: string; alt?: string } & Omit<ComponentProps<"img">, "src" | "alt">) {
  const url = src(k);
  const [bad, setBad] = useState<string | null>(null);
  if (!url || bad === url) return <span role="img" aria-label={alt || "Image unavailable"} className={cn("grid place-items-center bg-oat/40 text-taupe", className)}><Shirt className="size-6" strokeWidth={1.25} /></span>;
  // Plain <img>: sources are a mix of local files and in-browser uploads that next/image cannot optimise.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} loading="lazy" decoding="async" draggable={false} onError={() => setBad(url)} className={className} {...p} />;
}
export const Avatar = ({ k, name, className }: { k: string; name: string; className?: string }) => <Img k={k} alt={name} className={cn("size-9 shrink-0 rounded-full bg-oat object-cover object-top", className)} />;
export const Swatch = ({ c, className }: { c: string; className?: string }) => <span aria-hidden className={cn("inline-block size-3.5 shrink-0 rounded-full ring-1 ring-ink/15", className)} style={{ background: COLORS[c] ?? c }} />;
export const Stars = ({ n, count }: { n: number; count?: number }) => <span className="inline-flex items-center gap-1 text-[0.85rem]"><Star className="size-3.5 fill-ink" strokeWidth={0} /><span className="font-medium">{n.toFixed(1)}</span>{count !== undefined && <span className="text-taupe">({count})</span>}</span>;

export function PageHead({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  useEffect(() => { document.title = title === "KLOSET" ? title : `${title} | KLOSET`; }, [title]);
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl"><h1 className="text-[2rem] font-bold tracking-[-0.04em] md:text-[2.6rem]">{title}</h1>{sub && <p className="mt-2 text-taupe">{sub}</p>}</div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
export const SectionHead = ({ title, children, className }: { title: string; children?: ReactNode; className?: string }) => <div className={cn("mb-4 flex items-baseline justify-between gap-4", className)}><h2 className="text-[1.3rem]">{title}</h2>{children}</div>;

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: string; n?: number }[]; value: T; onChange: (t: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn("no-scrollbar mb-7 flex gap-6 overflow-x-auto border-b", className)} onKeyDown={(e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = tabs.findIndex((t) => t.id === value), n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      onChange(tabs[n].id); (e.currentTarget.children[n] as HTMLElement).focus();
    }}>
      {tabs.map((t) => <button key={t.id} role="tab" type="button" aria-selected={value === t.id} tabIndex={value === t.id ? 0 : -1} onClick={() => onChange(t.id)} className={cn("-mb-px whitespace-nowrap border-b-2 border-transparent pb-3 text-[0.93rem] text-taupe transition hover:text-ink focus-visible:-outline-offset-2", value === t.id && "border-blue font-semibold text-ink")}>{t.label}{t.n !== undefined && <span className="ml-1.5 text-[0.8rem] font-normal text-taupe">{t.n}</span>}</button>)}
    </div>
  );
}
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: ReactNode; title?: string }[]; value: T; onChange: (t: T) => void; label: string }) {
  return <div role="group" aria-label={label} className="inline-flex rounded-lg border bg-white p-0.5">{options.map((o) => <button key={o.id} type="button" title={o.title} aria-label={o.title} aria-pressed={value === o.id} onClick={() => onChange(o.id)} className={cn("flex h-[34px] items-center gap-1.5 rounded-md px-3 text-[0.83rem] text-taupe transition hover:text-ink [&_svg]:size-4", value === o.id && "bg-powder font-medium text-ink")}>{o.label}</button>)}</div>;
}
export const Chip = ({ on, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean }) => <button type="button" aria-pressed={!!on} className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 text-[0.82rem] transition hover:border-blue", on ? "border-blue bg-powder font-medium" : "bg-white", className)} {...p} />;

export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return <label className={cn("block", className)}><span className="mb-1.5 block text-[0.85rem] font-medium">{label}</span>{children}{error ? <span role="alert" className="mt-1.5 block text-[0.8rem] font-medium text-[#94392f]">{error}</span> : hint && <span className="mt-1.5 block text-[0.8rem] text-taupe">{hint}</span>}</label>;
}
export const Input = ({ className, ...p }: ComponentProps<"input">) => <input className={cn("field", className)} {...p} />;
export const Area = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cn("field min-h-24 resize-y", className)} {...p} />;
export const Select = ({ options, className, ...p }: ComponentProps<"select"> & { options: readonly (string | { v: string; l: string })[] }) => <select className={cn("field", className)} {...p}>{options.map((o) => typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.v} value={o.v}>{o.l}</option>)}</select>;
export function Multi({ options, value, onChange, label }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return <fieldset><legend className="mb-1.5 text-[0.85rem] font-medium">{label}</legend><div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o} on={value.includes(o)} onClick={() => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o])}>{COLORS[o] && <Swatch c={o} />}{o}</Chip>)}</div></fieldset>;
}
export function Switch({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  const id = useId();
  return <div className="flex items-start justify-between gap-6 py-4"><div><div id={id} className="font-medium">{label}</div>{hint && <p className="mt-0.5 text-[0.87rem] text-taupe">{hint}</p>}</div><button type="button" role="switch" aria-checked={on} aria-labelledby={id} onClick={() => onChange(!on)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition", on ? "bg-blue" : "bg-oat")}><span className={cn("absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition", on && "translate-x-5")} /></button></div>;
}
export function Empty({ title, body, children, className }: { title: string; body: string; children?: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col items-center px-6 py-16 text-center", className)}><Hanger className="mb-5 h-12 text-blue" /><h3 className="text-[1.15rem]">{title}</h3><p className="mt-1.5 max-w-sm text-taupe">{body}</p>{children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}</div>;
}
export const Hanger = ({ className }: { className?: string }) => <svg viewBox="0 0 80 46" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d="M34 10a6 6 0 1 1 8.500 5.500C40.500 16.500 40 18 40 20M40 20 5.500 38.500C2.500 40.200 3.500 44 7 44h66c3.500 0 4.500-3.800 1.500-5.500z" /></svg>;
export const Wordmark = ({ className }: { className?: string }) => <span className={cn("wordmark select-none text-blue", className)}>KLOSET</span>;
export const Info = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cn("text-[0.8rem] leading-relaxed text-taupe", className)}>{children}</p>;
export function Steps({ steps, at }: { steps: readonly string[]; at: number }) {
  return <ol className="flex w-full" aria-label={`Status: ${steps[at]}`}>{steps.map((s, i) => <li key={s} className="flex-1 pr-1"><div className={cn("h-1 rounded-full", i <= at ? "bg-blue" : "bg-oat/60")} /><span className={cn("mt-2 hidden text-[0.78rem] leading-tight text-taupe sm:block", i === at && "!block font-semibold text-ink")}>{s}</span></li>)}</ol>;
}
export function More({ label, children, open }: { label: string; children: ReactNode; open?: boolean }) {
  return <details open={open} className="group border-b py-4"><summary className="flex list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">{label}<ChevronDown className="size-4 transition group-open:rotate-180" /></summary><div className="pt-3 text-taupe">{children}</div></details>;
}

/* ---------- overlays ---------- */
export function Modal({ open, onClose, title, desc, children, footer, wide }: { open: boolean; onClose: () => void; title: string; desc?: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  return (
    <D.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 animate-fade bg-ink/35" />
        <D.Content aria-describedby={undefined} className={cn("fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 animate-fade flex-col rounded-2xl bg-ivory shadow-lift", wide ? "max-w-4xl" : "max-w-lg")}>
          <div className="flex items-start justify-between gap-4 px-6 pb-3 pt-5"><div><D.Title className="text-[1.35rem]">{title}</D.Title>{desc && <p className="mt-1 text-[0.9rem] text-taupe">{desc}</p>}</div><D.Close asChild><IconBtn label="Close" className="-mr-2"><X /></IconBtn></D.Close></div>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-1">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t px-6 py-4">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 animate-fade bg-ink/25" />
        <D.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[480px] animate-panel flex-col bg-ivory shadow-lift">
          <D.Title className="sr-only">{title}</D.Title>
          <D.Close asChild><IconBtn label="Close" className="absolute right-3 top-3 z-10 bg-white/80"><X /></IconBtn></D.Close>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          {footer && <div className="flex flex-wrap gap-2 border-t bg-ivory px-6 py-4">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export function Overlays() {
  const { toasts, ask, set } = useUI();
  return (
    <>
      <Modal open={!!ask} onClose={() => set({ ask: null })} title={ask?.title ?? ""} footer={<><Button tone="line" onClick={() => set({ ask: null })}>Cancel</Button><Button tone="danger" onClick={() => { ask?.run(); set({ ask: null }); }}>{ask?.action}</Button></>}><p className="text-taupe">{ask?.body}</p></Modal>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6">
        {toasts.map((t) => <div key={t.id} className={cn("pointer-events-auto flex animate-rise items-center gap-4 rounded-lg px-4 py-3 text-[0.88rem] shadow-lift", t.tone === "error" ? "bg-blush text-ink" : "bg-ink text-ivory")}>{t.text}{t.action && <button type="button" className="font-semibold underline underline-offset-4" onClick={t.action.run}>{t.action.label}</button>}</div>)}
      </div>
    </>
  );
}
export function FilePick({ onFiles, multiple, children, className, label }: { onFiles: (f: File[]) => void; multiple?: boolean; children: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (l: FileList | null) => {
    const all = [...(l ?? [])], ok = all.filter((f) => f.type.startsWith("image/") && f.size < 25e6);
    if (all.length && ok.length < all.length) toast(ok.length ? "Some files were skipped. Use images under 25 MB." : "That file is not a supported image. Use a JPG, PNG or WebP under 25 MB.", { tone: "error" });
    if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1));
  };
  return <><button type="button" aria-label={label} onClick={() => ref.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }} className={cn(className, over && "border-blue bg-powder")}>{children}</button><input ref={ref} type="file" accept="image/*" multiple={multiple} hidden data-testid="file-input" onChange={(e) => { take(e.target.files); e.target.value = ""; }} /></>;
}
export function useParam(key: string, fallback: string) {
  const v = useSearchParams().get(key) ?? fallback;
  const put = (x: string) => { const u = new URL(location.href); if (x === fallback) u.searchParams.delete(key); else u.searchParams.set(key, x); history.replaceState(null, "", u); };
  return [v, put] as const;
}
