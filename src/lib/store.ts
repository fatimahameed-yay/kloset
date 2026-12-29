"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Booking, CalEvent, ChatMsg, Collection, Design, Donation, Item, Note, Outfit, Post, Pro, Product, Profile, Report, Role, Settings, TailorRequest, Verification, Workspace } from "./types";
import { DONATION_STEPS, REQUEST_STEPS } from "./types";
import { seedCollections, seedEvents, seedItems, seedOutfits } from "./data/wardrobe";
import { seedProducts } from "./data/shop";
import { seedBookings, seedDesigns, seedPros, seedRequests, seedVerifications, seedWorkspaces } from "./data/pros";
import { seedNotes, seedPosts, seedReports } from "./data/social";
import { clearMedia } from "./media";
import { daysFrom, pkr, today, uid } from "./utils";

interface Lists {
  items: Item[]; collections: Collection[]; outfits: Outfit[]; events: CalEvent[]; products: Product[]; pros: Pro[]; bookings: Booking[]; requests: TailorRequest[];
  workspaces: Workspace[]; designs: Design[]; posts: Post[]; donations: Donation[]; verifications: Verification[]; reports: Report[]; notes: Note[]; chat: ChatMsg[];
}
interface Data extends Lists {
  role: Role; wishlist: string[]; follows: string[]; savedTrends: string[]; bin: { itemId: string; condition: string }[]; profile: Profile; settings: Settings;
}
type Row<K extends keyof Lists> = Lists[K][number];
interface Actions {
  add: <K extends keyof Lists>(k: K, row: Row<K>) => void;
  patch: <K extends keyof Lists>(k: K, id: string, p: Partial<Row<K>>) => void;
  remove: (k: keyof Lists, id: string) => void;
  put: (p: Partial<Data>) => void;
  toggle: (k: "wishlist" | "follows" | "savedTrends", id: string) => void;
  notify: (role: Role, text: string, href: string) => void;
  book: (b: Omit<Booking, "id" | "status" | "workspaceId">) => string;
  request: (r: Omit<TailorRequest, "id" | "step" | "created" | "workspaceId">) => string;
  setRequestStep: (id: string, step: number, quote?: number) => void;
  message: (wid: string, text: string, img?: string) => void;
  donate: (d: Pick<Donation, "note" | "partnerId" | "pickup" | "date">) => void;
  advanceDonation: (id: string) => void;
  removeItem: (id: string) => void;
  wear: (ids: string[]) => void;
  reset: () => Promise<void>;
}

const seed = (): Data => ({
  role: "customer", items: seedItems(), collections: seedCollections(), outfits: seedOutfits(), events: seedEvents(), products: seedProducts(), pros: seedPros(), bookings: seedBookings(), requests: seedRequests(),
  workspaces: seedWorkspaces(), designs: seedDesigns(), posts: seedPosts(), verifications: seedVerifications(), reports: seedReports(), notes: seedNotes(), chat: [],
  donations: [{ id: "dn1", items: [], note: "Four winter pieces and a pair of trainers.", partnerId: "n1", pickup: "Home pickup", date: daysFrom(-40), step: 5, points: 250, created: daysFrom(-44) }],
  wishlist: ["p-bag-woven-tan", "p-tunic-madder", "p-coat-lilac"], follows: ["u-mahnoor", "u-amna", "u-natasha"], savedTrends: ["dusky-blue"], bin: [],
  profile: { name: "Alina Qureshi", photo: "photo/p-fringe", city: "Lahore", bio: "Trying to wear everything I own at least once this year.", styles: ["Minimalist", "Modern modest", "Tailored"], colors: ["Ivory", "Blue", "Burgundy"], sizes: { Tops: "S", Bottoms: "8", Dresses: "S", Shoes: "38" }, brands: ["massimo", "generation", "cos"], prosFav: ["mahnoor", "rafiq"] },
  settings: { privateWardrobe: true, shareOutfits: true, stylistAccess: true, tailorAccess: false, visibility: "Followers", emailDigest: false, reminders: true },
});

export const PRO_ID: Partial<Record<Role, string>> = { stylist: "mahnoor", tailor: "rafiq" };
export const ROLE_NAME: Record<Role, string> = { customer: "Alina Qureshi", stylist: "Mahnoor Sheikh", tailor: "Rafiq Ahmed", designer: "Zoya Haider", brand: "Saahil Studio", admin: "KLOSET Admin" };

export const useStore = create<Data & Actions>()(persist((set, get) => ({
  ...seed(),
  add: (k, row) => set((s) => ({ [k]: [row, ...(s[k] as unknown[])] }) as Partial<Data>),
  patch: (k, id, p) => set((s) => ({ [k]: (s[k] as { id: string }[]).map((r) => (r.id === id ? { ...r, ...p } : r)) }) as Partial<Data>),
  remove: (k, id) => set((s) => ({ [k]: (s[k] as { id: string }[]).filter((r) => r.id !== id) }) as Partial<Data>),
  put: (p) => set(p),
  toggle: (k, id) => set((s) => ({ [k]: s[k].includes(id) ? s[k].filter((x) => x !== id) : [...s[k], id] }) as Partial<Data>),
  notify: (role, text, href) => get().add("notes", { id: uid("nt"), role, text, href, at: today(), read: false }),
  book: (b) => {
    const pro = get().pros.find((p) => p.id === b.proId)!;
    const id = uid("b"), workspaceId = uid("w");
    get().add("workspaces", { id: workspaceId, title: `${b.serviceName} with ${pro.name.split(" ")[0]}`, proId: b.proId, client: b.client, about: b.note || "No brief added yet.", next: `${b.date}T${b.time}`, notes: "", images: [], approvals: [],
      messages: b.note ? [{ id: uid("m"), from: b.client, role: "customer", text: b.note, at: "Just now" }] : [],
      steps: [{ label: "Brief received", done: true }, { label: "Closet reviewed", done: false }, { label: "Consultation call", done: false }, { label: "Looks delivered", done: false }] });
    get().add("bookings", { ...b, id, workspaceId, status: "Pending" });
    get().add("events", { id: uid("e"), date: b.date, time: b.time, title: `${b.serviceName}: ${pro.name}`, type: "Everyday", note: "Styling session booked on KLOSET." });
    if (b.proId === "mahnoor") get().notify("stylist", `${b.client} requested a ${b.serviceName}.`, "/pro/bookings");
    return workspaceId;
  },
  request: (r) => {
    const pro = get().pros.find((p) => p.id === r.proId)!;
    const id = uid("t"), workspaceId = uid("w");
    get().add("workspaces", { id: workspaceId, title: `${r.service} with ${pro.studio ?? pro.name}`, proId: r.proId, client: r.client, about: r.desc, notes: "", approvals: [], messages: [{ id: uid("m"), from: r.client, role: "customer", text: r.desc, at: "Just now" }],
      images: r.images.map((s) => ({ id: uid("wi"), src: s, label: "Reference" })), steps: REQUEST_STEPS.map((label, i) => ({ label, done: i === 0 })) });
    get().add("requests", { ...r, id, step: 0, created: today(), workspaceId });
    if (r.proId === "rafiq") get().notify("tailor", `New request from ${r.client}: ${r.service}.`, "/pro/requests");
    return id;
  },
  setRequestStep: (id, step, quote) => {
    const r = get().requests.find((x) => x.id === id);
    if (!r) return;
    get().patch("requests", id, { step, ...(quote !== undefined ? { quote } : {}) });
    const w = get().workspaces.find((x) => x.id === r.workspaceId);
    if (w) get().patch("workspaces", w.id, { steps: w.steps.map((s, i) => ({ ...s, done: i <= step })), approvals: step === 1 && quote ? [{ id: "quote", label: `Quote: ${pkr(quote)}`, state: "Waiting" }] : step === 2 ? w.approvals.map((a) => (a.id === "quote" ? { ...a, state: "Approved" } : a)) : w.approvals });
    if (isMe(r.client) && step !== 2) get().notify("customer", `${r.service}: ${REQUEST_STEPS[step].toLowerCase()}.`, "/tailors?tab=requests");
    if (step === 2 && r.proId === "rafiq") get().notify("tailor", `${r.client} approved your quote for ${r.service}.`, "/pro/requests");
  },
  message: (wid, text, img) => {
    const w = get().workspaces.find((x) => x.id === wid);
    if (!w) return;
    const role = get().role, from = role === "customer" ? get().profile.name : ROLE_NAME[role];
    get().patch("workspaces", wid, { messages: [...w.messages, { id: uid("m"), from, role, text, img, at: "Just now" }] });
  },
  donate: (d) => set((s) => {
    const ids = s.bin.map((b) => b.itemId);
    return { bin: [], donations: [{ ...d, id: uid("dn"), items: s.bin, step: 1, points: 0, created: today() }, ...s.donations], items: s.items.map((i) => (ids.includes(i.id) ? { ...i, status: "donating" } : i)) };
  }),
  advanceDonation: (id) => {
    const d = get().donations.find((x) => x.id === id);
    if (!d || d.step >= DONATION_STEPS.length - 1) return;
    const step = d.step + 1, ids = d.items.map((x) => x.itemId);
    get().patch("donations", id, { step, points: step >= 4 ? d.items.length * 50 : 0 });
    if (step === 3) set((s) => ({ items: s.items.map((i) => (ids.includes(i.id) ? { ...i, status: "donated" } : i)) }));
    get().notify("customer", step === 4 ? `Donation verified. You earned ${d.items.length * 50} points.` : `Donation update: ${DONATION_STEPS[step].toLowerCase()}.`, "/donate?tab=history");
  },
  removeItem: (id) => set((s) => ({
    items: s.items.filter((i) => i.id !== id), bin: s.bin.filter((b) => b.itemId !== id), collections: s.collections.map((c) => ({ ...c, itemIds: c.itemIds.filter((x) => x !== id) })),
    outfits: s.outfits.map((o) => ({ ...o, pieces: o.pieces.filter((x) => x.itemId !== id) })).filter((o) => o.pieces.length), posts: s.posts.map((p) => ({ ...p, itemIds: p.itemIds.filter((x) => x !== id) })),
  })),
  wear: (ids) => set((s) => ({ items: s.items.map((i) => (ids.includes(i.id) && i.lastWorn !== today() ? { ...i, worn: i.worn + 1, lastWorn: today() } : i)) })),
  reset: async () => { await clearMedia(); set(seed()); },
}), {
  name: "kloset-v1", version: 1, skipHydration: true,
  storage: {
    getItem: (n) => { try { return JSON.parse(localStorage.getItem(n) ?? "null"); } catch { return null; } },
    setItem: (n, v) => { try { localStorage.setItem(n, JSON.stringify(v)); } catch { window.dispatchEvent(new Event("kloset-storage-full")); } },
    removeItem: (n) => localStorage.removeItem(n),
  },
}));

export const usable = (items: Item[]) => items.filter((i) => i.status === "active");
export const owned = (items: Item[]) => items.filter((i) => i.status !== "donated");
/** The demo customer keeps their seeded records even after renaming themselves. */
export const isMe = (name: string) => name === "Alina Qureshi" || name === useStore.getState().profile.name;
