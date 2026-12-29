export const CATEGORIES = ["Tops", "Shirts", "T-shirts", "Blouses", "Trousers", "Jeans", "Skirts", "Dresses", "Outerwear", "Shoes", "Bags", "Accessories", "Jewellery", "Traditional wear", "One-pieces"] as const;
export type Category = (typeof CATEGORIES)[number];
export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"] as const;
export type Season = (typeof SEASONS)[number];
export const OCCASIONS = ["Everyday", "Work", "University", "Evening", "Festive", "Travel"] as const;
export type Occasion = (typeof OCCASIONS)[number];
export type Slot = "outer" | "top" | "bottom" | "one" | "shoes" | "bag" | "acc" | "jewel";
export type Role = "customer" | "stylist" | "tailor" | "designer" | "brand" | "admin";

export const FITS = ["Currently fits", "Too small", "Too large", "Store for later"] as const;
export type Fit = (typeof FITS)[number];
export const CONDITIONS = ["Like new", "Good", "Fair, small flaws", "Needs repair"] as const;

export interface Item {
  id: string; name: string; category: Category; slot: Slot; color: string; brand: string; price: number;
  seasons: Season[]; occasions: Occasion[]; img: string; added: string; worn: number; lastWorn: string | null;
  fav: boolean; desc: string; status: "active" | "donating" | "donated";
  /** Size, fit and care. Used mostly by children’s closets. passTo is a planned hand-me-down, from is who wore it before. */
  size?: string; fit?: Fit; condition?: string; passTo?: string; from?: string;
}
export interface Collection { id: string; name: string; itemIds: string[] }
export interface Piece { itemId: string; x?: number; y?: number; w?: number; h?: number }
export interface Outfit { id: string; name: string; pieces: Piece[]; occasion: Occasion; fav: boolean; created: string; note?: string }
export interface CalEvent { id: string; date: string; title: string; type: string; time?: string; outfitId?: string; note?: string; planId?: string }
export interface Product { id: string; brandId: string; name: string; category: Category; slot: Slot; color: string; price: number; img: string; desc: string; details: string[]; seasons: Season[]; occasions: Occasion[]; live: boolean; kids?: boolean }
export interface Brand { id: string; name: string; origin: "Pakistan" | "International" | "KLOSET sample"; url: string; line: string; about: string; img: string }
export interface Service { id: string; name: string; price: number; duration: string; desc: string; active: boolean }
export interface Review { by: string; rating: number; text: string; when: string }
export interface Pro {
  id: string; kind: "stylist" | "tailor"; name: string; studio?: string; city: string; photo: string; cover: string; bio: string;
  specialties: string[]; aesthetic: string; years: number; services: Service[]; portfolio: string[]; reviews: Review[]; rating: number; reviewCount: number;
  verified: boolean; days: number[]; slots: string[]; turnaround?: string;
}
export interface Booking { id: string; proId: string; client: string; serviceId: string; serviceName: string; price: number; date: string; time: string; note: string; status: "Pending" | "Confirmed" | "Completed" | "Cancelled"; workspaceId: string }
export const REQUEST_STEPS = ["Request submitted", "Quote received", "Approved", "In progress", "Ready for collection", "Completed"] as const;
export interface TailorRequest { id: string; proId: string; client: string; service: string; desc: string; images: string[]; delivery: string; step: number; quote?: number; created: string; workspaceId: string }
export interface Message { id: string; from: string; role: Role; text: string; at: string; img?: string }
export interface Workspace { id: string; title: string; proId: string; client: string; about: string; next?: string; messages: Message[]; images: { id: string; src: string; label: string }[]; notes: string; approvals: { id: string; label: string; state: "Waiting" | "Approved" | "Changes requested" }[]; steps: { label: string; done: boolean }[]; designId?: string }
export interface BoardEl { id: string; type: "image" | "note" | "tag"; x: number; y: number; w: number; src?: string; text?: string; kind?: string; tint?: string }
export interface BoardVersion { id: string; name: string; at: string; els: BoardEl[] }
export const DESIGN_STATUS = ["Draft", "In review", "Changes requested", "Approved", "In production"] as const;
export interface Design { id: string; title: string; garment: string; brief: string; client: string; status: (typeof DESIGN_STATUS)[number]; due: string; versions: BoardVersion[]; active: string; comments: Message[]; tailorNotes: string; cover: string }
export interface Person { id: string; name: string; handle: string; photo: string; bio: string; city: string; pro?: boolean; followers: number }
export interface Post { id: string; userId: string; img?: string; outfitId?: string; caption: string; tags: string[]; itemIds: string[]; productIds: string[]; at: string; likes: number; liked: boolean; saved: boolean; comments: { id: string; by: string; text: string }[]; hidden?: boolean }
export interface Trend { id: string; title: string; kind: string[]; standfirst: string; img: string; gallery: string[]; body: string[]; pull: string; palette: string[]; keys: string[]; match: { colors: string[]; categories: Category[]; occasions: Occasion[] } }
export const DONATION_STEPS = ["Items selected", "Pickup requested", "Collection scheduled", "Collected", "Verified", "Distributed"] as const;
export interface Donation { id: string; items: { itemId: string; condition: string }[]; note: string; partnerId: string; pickup: string; date: string; step: number; points: number; created: string; owner?: string }
export interface Partner { id: string; name: string; city: string; focus: string; accepts: string; img: string }
export interface Verification { id: string; name: string; kind: string; city: string; photo: string; years: number; docs: string[]; status: "Pending" | "Approved" | "Declined"; proId?: string }
export interface Report { id: string; postId: string; reason: string; by: string; status: "Open" | "Removed" | "Dismissed" }
export interface Note { id: string; role: Role; text: string; href: string; at: string; read: boolean }
export interface ChatMsg { id: string; me: boolean; text: string; itemIds?: string[]; name?: string }
export interface Profile { name: string; photo: string; city: string; bio: string; styles: string[]; colors: string[]; sizes: Record<string, string>; brands: string[]; prosFav: string[] }
export interface Settings { privateWardrobe: boolean; shareOutfits: boolean; stylistAccess: boolean; tailorAccess: boolean; visibility: "Only me" | "Followers" | "Everyone"; emailDigest: boolean; reminders: boolean }

/* ---------- Family Closet ---------- */
export const RELATIONS = ["Partner", "Daughter", "Son", "Mother", "Father", "Sister", "Brother", "Other"] as const;
export const AGE_GROUPS = ["Baby, 0 to 2", "Toddler, 2 to 4", "Child, 4 to 12", "Teen, 13 to 17", "Adult", "Senior"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];
export interface Member { id: string; name: string; relation: string; ageGroup: AgeGroup; size: string; categories: Category[]; photo: string; isPrivate: boolean }
/** Everything that belongs to one person. Each family member has exactly one of these, never shared. */
export interface Wardrobe { items: Item[]; collections: Collection[]; outfits: Outfit[]; events: CalEvent[]; wishlist: string[]; bin: { itemId: string; condition: string }[]; chat: ChatMsg[] }
export interface FamilyPlan { id: string; title: string; date: string; time?: string; type: string; note?: string; palette: string[]; looks: { memberId: string; outfitId?: string }[] }

/* ---------- The Wedding Edit ---------- */
export const WEDDING_EVENTS = ["Engagement", "Mehndi", "Nikkah", "Barat", "Walima", "Reception"] as const;
export type WeddingEvent = (typeof WEDDING_EVENTS)[number];
export type Side = "Bridal" | "Groom";
export interface Designer { id: string; name: string; fictional: boolean; city: string; about: string; focus: string[]; sides: Side[]; days: number[] }
export interface CoutureLine { id: string; designerId: string; name: string; about: string; img: string }
export interface Look { id: string; designerId: string; lineId: string; name: string; side: Side; category: string; events: WeddingEvent[]; colors: string[]; sizes: string[]; custom: boolean; price: number | null; img: string; desc: string; popular: boolean; isNew: boolean; live: boolean }
/** id is the look id, so a look can only be shortlisted once. */
export interface LookSave { id: string; event: WeddingEvent | "Undecided"; note: string }
export interface WeddingBoard { id: string; name: string; event: WeddingEvent; lookIds: string[]; images: { id: string; src: string; label: string }[]; note: string }
export const APPT_TYPES = ["In-store", "Virtual Consultation", "Custom Design Consultation"] as const;
export const APPT_STATUS = ["Requested", "Confirmed", "Completed", "Declined", "Cancelled"] as const;
export interface Appointment { id: string; designerId: string; type: (typeof APPT_TYPES)[number]; date: string; time: string; name: string; email: string; phone: string; note: string; lookId?: string; status: (typeof APPT_STATUS)[number]; created: string; mine: boolean }
export interface Enquiry { id: string; designerId: string; lookId?: string; name: string; mine: boolean; status: "Open" | "Answered" | "Closed"; created: string; thread: { id: string; from: "customer" | "designer"; text: string; at: string }[] }
