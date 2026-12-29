import type { Appointment, CoutureLine, Designer, Enquiry, Look, LookSave, Side, WeddingBoard, WeddingEvent } from "../types";
import { daysFrom } from "../utils";

/**
 * Real designer names appear only as sample directory entries. No partnership exists, no image shows their work,
 * and their sample listings never carry a price. Only the two fictional studios have illustrative prices.
 */
export const seedDesigners = (): Designer[] => [
  { id: "zoya", name: "Zoya Haider Atelier", fictional: true, city: "Lahore", about: "A fictional KLOSET studio for exploring the full journey, from a first saved look to a custom fitting.", focus: ["Bridal Lehengas", "Pishwas", "Nikkah outfits"], sides: ["Bridal"], days: [1, 2, 4, 6] },
  { id: "rafiqsons", name: "Rafiq & Sons Groomswear", fictional: true, city: "Lahore", about: "A fictional KLOSET groomswear studio. Hand-finished sherwanis, prince coats and the details around them.", focus: ["Sherwanis", "Prince Coats", "Groom Accessories"], sides: ["Groom"], days: [1, 3, 5, 6] },
  { id: "rehar", name: "Hussain Rehar", fictional: false, city: "Lahore", about: "A Pakistani designer associated with strong colour and contemporary cuts.", focus: ["Bridal Lehengas", "Mehndi outfits"], sides: ["Bridal"], days: [1, 2, 3, 4] },
  { id: "hsy", name: "HSY", fictional: false, city: "Lahore", about: "The label of Hassan Sheheryar Yasin, known for couture for both brides and grooms.", focus: ["Barat outfits", "Sherwanis"], sides: ["Bridal", "Groom"], days: [2, 3, 4, 6] },
  { id: "mariab-couture", name: "Maria B", fictional: false, city: "Lahore", about: "A Pakistani fashion house working across everyday, formal and bridal wear.", focus: ["Walima outfits", "Pishwas"], sides: ["Bridal"], days: [1, 2, 3, 5] },
  { id: "sana-couture", name: "Sana Safinaz", fictional: false, city: "Karachi", about: "A Pakistani fashion house with prêt, formal and bridal lines.", focus: ["Reception outfits", "Nikkah outfits"], sides: ["Bridal"], days: [1, 3, 4, 6] },
  { id: "nomi", name: "Nomi Ansari", fictional: false, city: "Karachi", about: "A Pakistani designer widely associated with colour and dense embellishment.", focus: ["Mehndi outfits", "Ghararas"], sides: ["Bridal"], days: [2, 3, 5, 6] },
  { id: "chottani", name: "Zainab Chottani", fictional: false, city: "Karachi", about: "A Pakistani designer of bridal and formal wear.", focus: ["Bridal Lehengas", "Engagement outfits"], sides: ["Bridal"], days: [1, 2, 4, 5] },
  { id: "manan", name: "Faraz Manan", fictional: false, city: "Lahore", about: "A Pakistani couturier known for pale palettes and formal bridal wear.", focus: ["Walima outfits", "Reception outfits"], sides: ["Bridal"], days: [1, 3, 4, 5] },
  { id: "elan", name: "Elan", fictional: false, city: "Lahore", about: "A Pakistani label working in bridal couture, formals and seasonal fabric.", focus: ["Barat outfits", "Nikkah outfits"], sides: ["Bridal"], days: [2, 3, 4, 5] },
  { id: "republic", name: "Republic by Omar Farooq", fictional: false, city: "Pakistan", about: "A Pakistani menswear label with tailoring and groom’s formalwear.", focus: ["Formal Suits", "Prince Coats"], sides: ["Groom"], days: [1, 2, 4, 6] },
  { id: "adnan", name: "Amir Adnan", fictional: false, city: "Karachi", about: "A Pakistani menswear designer closely associated with the sherwani.", focus: ["Sherwanis", "Waistcoats"], sides: ["Groom"], days: [1, 2, 3, 6] },
  { id: "perwani", name: "Deepak Perwani", fictional: false, city: "Karachi", about: "A Pakistani designer working across menswear and womenswear.", focus: ["Kurta Sets", "Mehndi outfits"], sides: ["Bridal", "Groom"], days: [2, 4, 5, 6] },
  { id: "mnr", name: "Mohsin Naveed Ranjha", fictional: false, city: "Lahore", about: "A Pakistani designer known for traditional craft and festive colour for brides and grooms.", focus: ["Traditional Groom Wear", "Shararas"], sides: ["Bridal", "Groom"], days: [1, 3, 4, 6] },
];
export const BRIDAL_CATS = ["Bridal Lehengas", "Ghararas", "Shararas", "Pishwas", "Nikkah outfits", "Mehndi outfits", "Barat outfits", "Walima outfits", "Reception outfits", "Engagement outfits"];
export const GROOM_CATS = ["Sherwanis", "Prince Coats", "Waistcoats", "Traditional Groom Wear", "Formal Suits", "Kurta Sets", "Groom Accessories"];
export const SILHOUETTES: Record<Side, string[]> = { Bridal: ["Bridal Lehengas", "Ghararas", "Shararas", "Pishwas", "Bridal formals"], Groom: GROOM_CATS };
/** "Nikkah outfits" and similar are occasions, everything else is a silhouette. */
export const inCategory = (l: Look, cat: string) => (cat.endsWith(" outfits") ? l.side === "Bridal" && l.events.includes(cat.replace(" outfits", "") as WeddingEvent) : l.category === cat);
export const STANDARD_SIZES = ["XS", "S", "M", "L", "XL"], TIMES = ["11:00", "12:30", "14:00", "15:30", "17:00"];

const LINES = `
zoya-barat|zoya|The red room|Barat pieces in crimson, rose and old gold.|w-lehenga-red
zoya-day|zoya|Daylight vows|Nikkah and engagement looks in ivory and blush.|w-nikkah-ivory
rafiq-dulha|rafiqsons|Dulha|Ivory and gold sherwanis with deep shawls.|w-sherwani-maroon
rafiq-detail|rafiqsons|The finishing table|Turbans, khussa and pearls.|w-groom-set
rehar-s|rehar|Colour study|Sample edit in fuchsia and yellow.|w-lehenga-pink
hsy-s|hsy|Bride and groom|Sample edit for two.|w-lehenga-heritage
mariab-s|mariab-couture|Evening velvet|Sample edit in teal and emerald.|w-velvet-teal
sana-s|sana-couture|Lilac and ink|Sample edit for receptions.|w-lilac-trail
nomi-s|nomi|Marigold|Sample edit for mehndi nights.|w-yellow-kaftan
chottani-s|chottani|Soft focus|Sample edit in blush.|w-lehenga-blush
manan-s|manan|Pale gold|Sample edit for walima.|w-lehenga-gold
elan-s|elan|Heirloom|Sample edit in maroon and ivory.|w-bride-maroon
republic-s|republic|Black tie|Sample edit of evening tailoring.|w-tux-terrace
adnan-s|adnan|The achkan line|Sample edit of sherwanis and waistcoats.|w-sherwani-white
perwani-s|perwani|Festive ease|Sample edit of kurtas and mehndi colour.|w-kurta-white
mnr-s|mnr|Courtyard|Sample edit of traditional dress.|w-sherwani-garden`;
export const seedLines = (): CoutureLine[] => LINES.trim().split("\n").map((l) => { const [id, designerId, name, about, img] = l.split("|"); return { id, designerId, name, about, img: "photo/" + img }; });

const EV: Record<string, WeddingEvent> = { e: "Engagement", m: "Mehndi", n: "Nikkah", b: "Barat", w: "Walima", r: "Reception" };
// image | line | name | category | events | colours | sizes: s standard, c custom, b both, o one size | price or 0 | flags: p popular, n new | description
const BRIDE = `
w-lehenga-red|zoya-barat|Crimson panelled lehenga|Bridal Lehengas|b|Red,Gold|b|385000|p|A full panelled skirt with an all-over woven motif, worn with a matching net dupatta.
w-lehenga-crimson|zoya-barat|Velvet border lehenga|Bridal Lehengas|b|Red,Gold|c|420000|n|Deep red with a wide worked border and a double-draped dupatta.
bride-red|zoya-barat|Red dupatta bridal|Bridal formals|bn|Red,Gold|c|295000||A classic red veil over a fitted, hand-finished bodice.
w-nikkah-ivory|zoya-day|Ivory pearl lehenga|Bridal Lehengas|nwe|Ivory,Silver|b|340000|pn|Tonal beadwork on ivory net, light enough for a daytime ceremony.
w-bride-blush|zoya-day|Powder pink bodice set|Bridal formals|ew|Pink,Gold|c|265000|n|A soft pink blouse with fine threadwork, styled with layered gold.
w-mint-door|zoya-day|Mint sharara set|Shararas|me|Green,Pink|b|148000|p|Printed sharara in mint and coral with a rose dupatta.
w-lehenga-pink|rehar-s|Fuchsia fan lehenga|Bridal Lehengas|mb|Pink,Gold|c|0|p|A bright, wide-panelled skirt with a belted waist.
w-yellow-garden|rehar-s|Sunflower tiered set|Pishwas|m|Mustard|b|0||Sleeveless yellow with tonal embroidery and floral jewellery.
w-lehenga-heritage|hsy-s|Pink and teal heritage lehenga|Bridal Lehengas|b|Pink,Teal|c|0|p|Dense heirloom colour with a contrasting teal bodice.
w-stage|hsy-s|Red trail for the stage|Bridal formals|b|Red|c|0||A long skirt designed to be photographed from every side.
w-velvet-teal|mariab-s|Teal velvet long gown|Bridal formals|wr|Teal,Gold|c|0|n|Velvet with gold appliqué and a sweeping hem.
w-gown-emerald|mariab-s|Emerald belted pishwas|Pishwas|rm|Green,Gold|b|0|p|A long, open-front silhouette with a metallic belt.
w-lilac-trail|sana-s|Lilac dupatta set|Bridal formals|en|Purple|b|0|n|Pale lilac with a floor-length sheer dupatta.
w-ink-dupatta|sana-s|Midnight velvet set|Bridal formals|r|Navy|s|0||Short velvet kurta with a heavy bordered shawl.
w-black-pansy|sana-s|Black floral silk set|Bridal formals|r|Black,Pink|s|0||Black silk softened by a painted dupatta.
w-yellow-kaftan|nomi-s|Marigold kaftan gharara|Ghararas|m|Mustard,Gold|b|0|pn|A flowing yellow set with a metallic worked neckline.
w-pishwas-yellow|nomi-s|Haldi yellow pishwas|Pishwas|m|Mustard|b|0||A full, twirling skirt with a jewelled yoke.
w-yellow-marigold|nomi-s|Garden mehndi dress|Ghararas|m|Mustard|s|0||Easy cotton silk with flower jewellery.
w-lehenga-blush|chottani-s|Blush net lehenga|Bridal Lehengas|we|Pink,Silver|c|0|p|Tone-on-tone blush with a trailing net veil.
w-peach-seated|chottani-s|Peach day gharara|Ghararas|en|Orange,Beige|s|0|n|A relaxed peach set for a small family ceremony.
w-rose-veranda|chottani-s|Dusty rose lehenga|Bridal Lehengas|em|Pink,Teal|b|0||Rose skirt with a contrasting peacock dupatta.
w-lehenga-gold|manan-s|Old gold lehenga|Bridal Lehengas|wr|Gold|c|0|p|Champagne and gold brocade with a deep hem.
w-nikkah-blush|manan-s|Pearl veil nikkah dress|Bridal formals|n|Ivory,Beige|c|0||Layers of pale lace with full coverage.
w-bride-maroon|elan-s|Maroon velvet bridal|Bridal formals|b|Burgundy,Gold|c|0||Maroon velvet with a scalloped gold border.
w-beige-stairs|elan-s|Bronze and cream sharara|Shararas|ne|Beige,Brown|s|0||Printed bronze silk with a cream embroidered dupatta.
w-lehenga-green|mnr-s|Bottle green lehenga|Bridal Lehengas|mb|Green,Gold|c|0|pn|Green velvet with antique gold and a cream dupatta.
w-teal-arches|mnr-s|Teal garden sharara|Shararas|me|Teal|s|0||Printed teal with a long sheer dupatta.
w-green-night|perwani-s|Forest silk lehenga|Bridal Lehengas|mr|Green,Gold|b|0||Plain green silk with a heavily worked dupatta.`;
const GROOM = `
w-sherwani-maroon|rafiq-dulha|Ivory sherwani, maroon shawl|Sherwanis|b|Ivory,Burgundy|c|185000|p|Raw silk with carved buttons and a velvet shawl.
w-sherwani-fuchsia|rafiq-dulha|Ivory sherwani, fuchsia shawl|Sherwanis|bm|Ivory,Pink|c|178000|n|Embroidered hem, bright shawl and matching khussa.
w-groom-gold|rafiq-dulha|Gold jacquard sherwani|Sherwanis|b|Gold,Red|c|210000||Woven gold with a red bandhani shawl.
w-turban|rafiq-detail|Plum velvet turban|Groom Accessories|b|Purple,Gold|o|24000|pn|Hand-tied velvet with a chain and stone brooch.
w-khussa|rafiq-detail|Embroidered khussa|Groom Accessories|bnm|Ivory,Red|s|16500||Leather khussa with raised threadwork.
w-groom-set|rafiq-detail|The complete groom set|Groom Accessories|bw|Cream,Gold|c|68000|p|Turban, necklace, watch and khussa chosen to match.
w-pearls|rafiq-detail|Three-strand pearl mala|Groom Accessories|bw|Ivory|o|32000||Layered pearls worn over a plain sherwani.
w-coat-pearl|hsy-s|Pearl grey achkan|Prince Coats|nb|White,Silver|c|0||A long, clean achkan for a traditional ceremony.
w-prince-midnight|hsy-s|Midnight jacquard prince coat|Prince Coats|wr|Navy,Gold|b|0|p|Dark jacquard with metal buttons and a chain brooch.
w-tux-terrace|republic-s|Black dinner jacket|Formal Suits|r|Black|b|0|p|Single-breasted with a satin lapel and waistcoat.
w-tux-stairs|republic-s|Navy tuxedo|Formal Suits|wr|Navy|b|0|n|Midnight wool with a white bow tie.
w-tux-white|republic-s|Embroidered lapel jacket|Formal Suits|wr|White,Black|c|0||White jacket with a beaded shawl lapel.
w-prince-blue|republic-s|Powder blue prince suit|Prince Coats|ew|Blue|b|0|n|A light, short-collared suit for daytime.
w-sherwani-white|adnan-s|White jacquard sherwani|Sherwanis|nb|White|c|0|p|Tonal floral jacquard with round buttons.
w-waistcoat-front|adnan-s|Charcoal waistcoat|Waistcoats|me|Grey|s|0||A short wool waistcoat over a dark shalwar kameez.
w-threepiece|adnan-s|Tailored suit waistcoat|Waistcoats|r|Grey|b|0||Matching waistcoat from a three-piece suit.
w-kurta-white|perwani-s|White buttoned kurta|Kurta Sets|mn|White|s|0|p|A simple band-collar kurta with fine placket detail.
w-kurta-navy|perwani-s|Navy cotton kurta set|Kurta Sets|me|Navy|s|0||Easy navy cotton for the evenings before.
w-prince-white|perwani-s|White prince coat|Prince Coats|n|White|b|0||White with a small red pocket square.
w-sherwani-garden|mnr-s|Threadwork sherwani|Sherwanis|b|Ivory,Red|c|0|n|Small scattered motifs with a red bordered shawl.
w-kameez-navy|mnr-s|Navy shalwar kameez|Traditional Groom Wear|me|Navy|s|0||Long and plain, with the shape doing the work.
w-shawl-white|mnr-s|Kameez with white shawl|Traditional Groom Wear|mn|White,Blue|s|0|p|A soft fringed shawl over blue cotton.`;
const parse = (raw: string, side: Side): Look[] => raw.trim().split("\n").map((l) => {
  const [img, lineId, name, category, ev, colors, sz, price, flags, desc] = l.split("|");
  return { id: "l-" + img.replace(/^w-/, ""), designerId: seedLinesMap[lineId], lineId, name, side, category, events: [...ev].map((c) => EV[c]), colors: colors.split(","), sizes: sz === "c" ? [] : sz === "o" ? ["One size"] : img === "w-khussa" ? ["40", "41", "42", "43", "44"] : STANDARD_SIZES, custom: sz === "c" || sz === "b", price: +price || null, img: "photo/" + img, desc, popular: flags.includes("p"), isNew: flags.includes("n"), live: true };
});
const seedLinesMap: Record<string, string> = Object.fromEntries(LINES.trim().split("\n").map((l) => l.split("|").slice(0, 2)));
export const seedLooks = (): Look[] => [...parse(BRIDE, "Bridal"), ...parse(GROOM, "Groom")];

export const INSPIRATION = ["photo/w-mehndi-hands", "photo/w-latkan", "photo/w-kalire", "photo/w-pearls", "photo/w-steps", "photo/gold-set", "photo/w-nikkah-sign", "photo/embroidery-ivory", "photo/sari-borders", "photo/w-mehndi-joy", "photo/jewellery-flat", "photo/hanging-gold", "photo/festive-rail", "photo/w-tux-detail"];
export const seedSaves = (): LookSave[] => [{ id: "l-lehenga-green", event: "Mehndi", note: "Try with the emerald earrings." }, { id: "l-nikkah-ivory", event: "Nikkah", note: "" }, { id: "l-sherwani-maroon", event: "Barat", note: "For Bilal. Ask about the shawl colour." }];
export const seedBoards = (): WeddingBoard[] => [{ id: "wb1", name: "Hira’s mehndi, green and gold", event: "Mehndi", lookIds: ["l-lehenga-green", "l-mint-door"], images: [{ id: "wi1", src: "photo/w-mehndi-hands", label: "Marigold bracelets" }, { id: "wi2", src: "photo/w-latkan", label: "Tassel detail" }], note: "Keep the jewellery light. Flowers instead of gold for the day." }];
export const seedAppointments = (): Appointment[] => [
  { id: "ap1", designerId: "zoya", type: "Virtual Consultation", date: daysFrom(6), time: "12:30", name: "Alina Qureshi", email: "alina@example.com", phone: "0300 0000000", note: "Looking for something for my cousin’s nikkah.", lookId: "l-nikkah-ivory", status: "Confirmed", created: daysFrom(-3), mine: true },
  { id: "ap2", designerId: "zoya", type: "Custom Design Consultation", date: daysFrom(9), time: "14:00", name: "Mehr Javed", email: "mehr@example.com", phone: "0300 0000001", note: "Walima in February, prefers blush.", lookId: "l-bride-blush", status: "Requested", created: daysFrom(-1), mine: false },
  { id: "ap3", designerId: "rafiqsons", type: "In-store", date: daysFrom(5), time: "17:00", name: "Omar Saeed", email: "omar@example.com", phone: "0300 0000002", note: "Sherwani fitting with my brother.", lookId: "l-sherwani-maroon", status: "Requested", created: daysFrom(-1), mine: false },
];
export const seedEnquiries = (): Enquiry[] => [{ id: "eq1", designerId: "zoya", lookId: "l-lehenga-red", name: "Sana Mirza", mine: false, status: "Open", created: daysFrom(-1), thread: [{ id: "q1", from: "customer", text: "Can the skirt be made with less flare for a shorter bride?", at: "Yesterday" }] }];
