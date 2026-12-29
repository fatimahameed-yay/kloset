"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Appointment, Booking, CoutureLine, Designer, Enquiry, FamilyPlan, Look, LookSave, Member, Wardrobe, WeddingBoard, CalEvent, ChatMsg, Collection, Design, Donation, Item, Note, Outfit, Post, Pro, Product, Profile, Report, Role, Settings, TailorRequest, Verification, Workspace } from "./types";
import { DONATION_STEPS, REQUEST_STEPS } from "./types";
import { seedCollections, seedEvents, seedItems, seedOutfits } from "./data/wardrobe";
import { emptyWardrobe, planEvents, seedClosets, seedMembers, seedPlans } from "./data/family";
import { seedAppointments, seedBoards, seedDesigners, seedEnquiries, seedLines, seedLooks, seedSaves } from "./data/wedding";
import { seedKidsProducts, seedProducts } from "./data/shop";
import { seedBookings, seedDesigns, seedPros, seedRequests, seedVerifications, seedWorkspaces } from "./data/pros";
import { seedNotes, seedPosts, seedReports } from "./data/social";
import { clearMedia } from "./media";
import { daysFrom, pkr, today, uid } from "./utils";

interface Lists {
  items: Item[]; collections: Collection[]; outfits: Outfit[]; events: CalEvent[]; products: Product[]; pros: Pro[]; bookings: Booking[]; requests: TailorRequest[];
  workspaces: Workspace[]; designs: Design[]; posts: Post[]; donations: Donation[]; verifications: Verification[]; reports: Report[]; notes: Note[]; chat: ChatMsg[];
  members: Member[]; plans: FamilyPlan[]; designers: Designer[]; lines: CoutureLine[]; looks: Look[]; saves: LookSave[]; boards: WeddingBoard[]; appointments: Appointment[]; enquiries: Enquiry[];
}
interface Data extends Lists {
  role: Role; wishlist: string[]; follows: string[]; savedTrends: string[]; bin: { itemId: string; condition: string }[]; profile: Profile; settings: Settings;
  /** Whose wardrobe is loaded into items, outfits, events and so on. Everyone else waits in closets, so two wardrobes can never mix. */
  active: string; closets: Record<string, Wardrobe>; savedDesigners: string[]; savedLines: string[];
}
type Row<K extends keyof Lists> = Lists[K][number];
interface Actions {
  add: <K extends keyof Lists>(k: K, row: Row<K>) => void;
  patch: <K extends keyof Lists>(k: K, id: string, p: Partial<Row<K>>) => void;
  remove: (k: keyof Lists, id: string) => void;
  put: (p: Partial<Data>) => void;
  toggle: (k: "wishlist" | "follows" | "savedTrends" | "savedDesigners" | "savedLines", id: string) => void;
  notify: (role: Role, text: string, href: string) => void;
  book: (b: Omit<Booking, "id" | "status" | "workspaceId">) => string;
  request: (r: Omit<TailorRequest, "id" | "step" | "created" | "workspaceId">) => string;
  setRequestStep: (id: string, step: number, quote?: number) => void;
  message: (wid: string, text: string, img?: string) => void;
  donate: (d: Pick<Donation, "note" | "partnerId" | "pickup" | "date">) => void;
  advanceDonation: (id: string) => void;
  removeItem: (id: string) => void;
  wear: (ids: string[]) => void;
  switchTo: (memberId: string) => void;
  inCloset: (memberId: string, fn: (w: Wardrobe) => Partial<Wardrobe>) => void;
  addMember: (m: Omit<Member, "id">) => string;
  removeMember: (id: string) => void;
  passDown: (itemId: string, from: string, to: string) => void;
  savePlan: (p: FamilyPlan) => void;
  removePlan: (id: string) => void;
  bookDesigner: (a: Omit<Appointment, "id" | "status" | "created" | "mine">) => void;
  setAppointment: (id: string, status: Appointment["status"], by: "customer" | "designer") => void;
  enquire: (designerId: string, text: string, lookId?: string) => void;
  replyEnquiry: (id: string, from: "customer" | "designer", text: string) => void;
  reset: () => Promise<void>;
}

const seed = (): Data => ({
  role: "customer", items: seedItems(), collections: seedCollections(), outfits: seedOutfits(), events: [...planEvents(seedPlans(), "me"), ...apptEvents(), ...seedEvents()], products: [...seedProducts(), ...seedKidsProducts()], pros: seedPros(), bookings: seedBookings(), requests: seedRequests(),
  workspaces: seedWorkspaces(), designs: seedDesigns(), posts: seedPosts(), verifications: seedVerifications(), reports: seedReports(), notes: seedNotes(), chat: [],
  active: "me", closets: seedClosets(), members: seedMembers(), plans: seedPlans(), designers: seedDesigners(), lines: seedLines(), looks: seedLooks(), saves: seedSaves(), boards: seedBoards(), appointments: seedAppointments(), enquiries: seedEnquiries(), savedDesigners: ["zoya"], savedLines: ["zoya-day"],
  donations: [{ id: "dn1", items: [], note: "Four winter pieces and a pair of trainers.", partnerId: "n1", pickup: "Home pickup", date: daysFrom(-40), step: 5, points: 250, created: daysFrom(-44) }],
  wishlist: ["p-bag-woven-tan", "p-tunic-madder", "p-coat-lilac"], follows: ["u-mahnoor", "u-amna", "u-natasha"], savedTrends: ["dusky-blue"], bin: [],
  profile: { name: "Alina Qureshi", photo: "photo/p-fringe", city: "Lahore", bio: "Trying to wear everything I own at least once this year.", styles: ["Minimalist", "Modern modest", "Tailored"], colors: ["Ivory", "Blue", "Burgundy"], sizes: { Tops: "S", Bottoms: "8", Dresses: "S", Shoes: "38" }, brands: ["massimo", "generation", "cos"], prosFav: ["mahnoor", "rafiq"] },
  settings: { privateWardrobe: true, shareOutfits: true, stylistAccess: true, tailorAccess: false, visibility: "Followers", emailDigest: false, reminders: true },
});

export const PRO_ID: Partial<Record<Role, string>> = { stylist: "mahnoor", tailor: "rafiq" };
export const ROLE_NAME: Record<Role, string> = { customer: "Alina Qureshi", stylist: "Mahnoor Sheikh", tailor: "Rafiq Ahmed", designer: "Zoya Haider", brand: "Saahil Studio", admin: "KLOSET Admin" };

/** The seeded appointment sits on the calendar just like one booked in the app. */
function apptEvents(): CalEvent[] { return seedAppointments().filter((a) => a.mine).map((a) => ({ id: "ev-" + a.id, date: a.date, time: a.time, title: `${seedDesigners().find((d) => d.id === a.designerId)!.name}, ${a.type.toLowerCase()}`, type: "Wedding", note: "Demo appointment from The Wedding Edit." })); }
const pick = (s: Wardrobe): Wardrobe => ({ items: s.items, collections: s.collections, outfits: s.outfits, events: s.events, wishlist: s.wishlist, bin: s.bin, chat: s.chat });
/** Read anyone’s wardrobe, whether or not it is the one currently open. */
export const closetOf = (s: Data, id: string): Wardrobe => (id === s.active ? pick(s) : s.closets[id] ?? emptyWardrobe());
export const allItems = (s: Data): Item[] => [...s.items, ...Object.values(s.closets).flatMap((w) => w.items)];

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
    return { bin: [], donations: [{ ...d, id: uid("dn"), items: s.bin, owner: s.active, step: 1, points: 0, created: today() }, ...s.donations], items: s.items.map((i) => (ids.includes(i.id) ? { ...i, status: "donating" } : i)) };
  }),
  advanceDonation: (id) => {
    const d = get().donations.find((x) => x.id === id);
    if (!d || d.step >= DONATION_STEPS.length - 1) return;
    const step = d.step + 1, ids = d.items.map((x) => x.itemId);
    get().patch("donations", id, { step, points: step >= 4 ? d.items.length * 50 : 0 });
    if (step === 3) { const gone = (l: Item[]) => l.map((i) => (ids.includes(i.id) ? { ...i, status: "donated" as const } : i)); set((s) => ({ items: gone(s.items), closets: Object.fromEntries(Object.entries(s.closets).map(([k, w]) => [k, { ...w, items: gone(w.items) }])) })); }
    get().notify("customer", step === 4 ? `Donation verified. You earned ${d.items.length * 50} points.` : `Donation update: ${DONATION_STEPS[step].toLowerCase()}.`, "/donate?tab=history");
  },
  removeItem: (id) => set((s) => ({
    items: s.items.filter((i) => i.id !== id), bin: s.bin.filter((b) => b.itemId !== id), collections: s.collections.map((c) => ({ ...c, itemIds: c.itemIds.filter((x) => x !== id) })),
    outfits: s.outfits.map((o) => ({ ...o, pieces: o.pieces.filter((x) => x.itemId !== id) })).filter((o) => o.pieces.length), posts: s.posts.map((p) => ({ ...p, itemIds: p.itemIds.filter((x) => x !== id) })),
  })),
  wear: (ids) => set((s) => ({ items: s.items.map((i) => (ids.includes(i.id) && i.lastWorn !== today() ? { ...i, worn: i.worn + 1, lastWorn: today() } : i)) })),
  switchTo: (id) => set((s) => {
    if (id === s.active || (id !== "me" && !s.members.some((m) => m.id === id))) return s;
    const closets = { ...s.closets, [s.active]: pick(s) }, next = closets[id] ?? emptyWardrobe();
    delete closets[id];
    return { ...next, active: id, closets };
  }),
  inCloset: (id, fn) => set((s) => (id === s.active ? fn(pick(s)) : { closets: { ...s.closets, [id]: { ...closetOf(s, id), ...fn(closetOf(s, id)) } } })),
  addMember: (m) => { const id = uid("fm"); set((s) => ({ members: [...s.members, { ...m, id }], closets: { ...s.closets, [id]: emptyWardrobe() } })); return id; },
  removeMember: (id) => {
    if (get().active === id) get().switchTo("me");
    set((s) => { const closets = { ...s.closets }; delete closets[id]; const clear = (l: Item[]) => l.map((i) => (i.passTo === id ? { ...i, passTo: undefined } : i)); return { closets: Object.fromEntries(Object.entries(closets).map(([k, w]) => [k, { ...w, items: clear(w.items) }])), items: clear(s.items), members: s.members.filter((m) => m.id !== id), plans: s.plans.map((p) => ({ ...p, looks: p.looks.filter((l) => l.memberId !== id) })) }; });
  },
  passDown: (itemId, from, to) => {
    const item = closetOf(get(), from).items.find((i) => i.id === itemId), giver = from === "me" ? get().profile.name : get().members.find((m) => m.id === from)?.name;
    if (!item || from === to) return;
    get().inCloset(from, (w) => ({ items: w.items.filter((i) => i.id !== itemId), bin: w.bin.filter((b) => b.itemId !== itemId), collections: w.collections.map((c) => ({ ...c, itemIds: c.itemIds.filter((x) => x !== itemId) })), outfits: w.outfits.map((o) => ({ ...o, pieces: o.pieces.filter((p) => p.itemId !== itemId) })).filter((o) => o.pieces.length) }));
    get().inCloset(to, (w) => ({ items: [{ ...item, passTo: undefined, from: giver, fit: "Too large", fav: false, worn: 0, lastWorn: null, price: 0, added: today() }, ...w.items] }));
  },
  savePlan: (p) => {
    set((s) => ({ plans: s.plans.some((x) => x.id === p.id) ? s.plans.map((x) => (x.id === p.id ? p : x)) : [p, ...s.plans] }));
    for (const id of ["me", ...get().members.map((m) => m.id)]) get().inCloset(id, (w) => ({ events: [...planEvents([p], id), ...w.events.filter((e) => e.planId !== p.id)] }));
  },
  removePlan: (id) => {
    set((s) => ({ plans: s.plans.filter((p) => p.id !== id) }));
    for (const m of ["me", ...get().members.map((x) => x.id)]) get().inCloset(m, (w) => ({ events: w.events.filter((e) => e.planId !== id) }));
  },
  bookDesigner: (a) => {
    const id = uid("ap"), d = get().designers.find((x) => x.id === a.designerId)!;
    get().add("appointments", { ...a, id, status: "Requested", created: today(), mine: true });
    get().inCloset("me", (w) => ({ events: [{ id: "ev-" + id, date: a.date, time: a.time, title: `${d.name}, ${a.type.toLowerCase()}`, type: "Wedding", note: "Demo appointment from The Wedding Edit." }, ...w.events] }));
    get().notify("designer", `${a.name} requested a ${a.type.toLowerCase()} with ${d.name}.`, "/pro/atelier");
  },
  setAppointment: (id, status, by) => {
    const a = get().appointments.find((x) => x.id === id), d = get().designers.find((x) => x.id === a?.designerId);
    if (!a || !d) return;
    get().patch("appointments", id, { status });
    if (status === "Declined" || status === "Cancelled") get().inCloset("me", (w) => ({ events: w.events.filter((e) => e.id !== "ev-" + id) }));
    if (by === "customer") get().notify("designer", `${a.name} cancelled an appointment with ${d.name}.`, "/pro/atelier");
    else if (a.mine) get().notify("customer", `${d.name}: your appointment is ${status.toLowerCase()}.`, "/wedding/mine?tab=appointments");
  },
  enquire: (designerId, text, lookId) => {
    const name = get().profile.name;
    get().add("enquiries", { id: uid("eq"), designerId, lookId, name, mine: true, status: "Open", created: today(), thread: [{ id: uid("q"), from: "customer", text, at: "Just now" }] });
    get().notify("designer", `${name} sent an enquiry to ${get().designers.find((d) => d.id === designerId)?.name}.`, "/pro/atelier?tab=enquiries");
  },
  replyEnquiry: (id, from, text) => {
    const e = get().enquiries.find((x) => x.id === id), d = get().designers.find((x) => x.id === e?.designerId);
    if (!e || !d) return;
    get().patch("enquiries", id, { status: from === "designer" ? "Answered" : "Open", thread: [...e.thread, { id: uid("q"), from, text, at: "Just now" }] });
    if (from === "customer") get().notify("designer", `${e.name} replied to ${d.name}.`, "/pro/atelier?tab=enquiries");
    else if (e.mine) get().notify("customer", `${d.name} replied to your enquiry.`, "/wedding/mine?tab=appointments");
  },
  reset: async () => { await clearMedia(); set(seed()); },
}), {
  name: "kloset-v1", version: 1, skipHydration: true,
  /** Data saved before Family Closet existed keeps everything and gains the new sample records once. */
  merge: (saved, now) => {
    const old = saved as Partial<Data> | null;
    if (!old) return now;
    return old.members ? { ...now, ...old } : { ...now, ...old, products: [...(old.products ?? []), ...seedKidsProducts()], events: [...planEvents(now.plans, "me"), ...apptEvents(), ...(old.events ?? [])] };
  },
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
