import type { AgeGroup, CalEvent, Category, FamilyPlan, Fit, Item, Member, Outfit, Slot, Wardrobe } from "../types";
import { daysFrom } from "../utils";
import { occasions, seasons, slotFor } from "./wardrobe";

const CHILD: AgeGroup[] = ["Baby, 0 to 2", "Toddler, 2 to 4", "Child, 4 to 12", "Teen, 13 to 17"];
export const isChild = (m?: { ageGroup: AgeGroup }) => !!m && CHILD.includes(m.ageGroup);
/** Younger children first, used to suggest who a hand-me-down could go to. */
export const ageRank = (m: { ageGroup: AgeGroup }) => { const i = CHILD.indexOf(m.ageGroup); return i < 0 ? 9 : i; };
export const emptyWardrobe = (): Wardrobe => ({ items: [], collections: [], outfits: [], events: [], wishlist: [], bin: [], chat: [] });

export const seedMembers = (): Member[] => [
  { id: "zayn", name: "Ayaan", relation: "Son", ageGroup: "Baby, 0 to 2", size: "6-12M", categories: ["One-pieces", "Tops", "Trousers"], photo: "", isPrivate: true },
  { id: "zara", name: "Zara", relation: "Daughter", ageGroup: "Child, 4 to 12", size: "6Y", categories: ["Dresses", "Skirts", "Shoes"], photo: "", isPrivate: true },
  { id: "hamza", name: "Hamza", relation: "Partner", ageGroup: "Adult", size: "L", categories: ["Shirts", "Jeans", "Outerwear"], photo: "photo/p-grey-shirt", isPrivate: false },
];

const FIT: Record<string, Fit> = { f: "Currently fits", s: "Too small", l: "Too large", k: "Store for later" };
// image | name | category | colour | brand | price | seasons | occasions | times worn | days since worn | days since added | favourite | size | fit | condition | hand down to | slot override
const zayn = `
b-body-paisley|Paisley wrap bodysuit|One-pieces|Red|Khaadi|1290|psaw|ef|9|4|60|1|6-9M|f|Good
b-body-fox|Forest friends bodysuit|One-pieces|Cream|H&M|990|paw|e|14|2|75|0|6-9M|f|Good
b-body-oat|Oat ribbed bodysuit|One-pieces|Beige|H&M|890|psaw|e|22|1|80|0|6-9M|f|Good
b-body-mint|Mint trim bodysuit|One-pieces|Green|Gift|0|ps|e|11|12|85|0|6-9M|f|Good
b-sleep-blue|Blue marl sleepsuit|One-pieces|Blue|Mothercare|1690|aw|e|18|1|70|0|9-12M|f|Good
b-top-print|Ducky print top|Tops|Cream|Gift|0|paw|e|8|9|90|0|6-9M|f|Good
b-tee-horse|Little horses tee|T-shirts|Cream|H&M|1190|ps|et|6|15|50|0|9-12M|f|Like new
b-hood-grey|Hooded grey jacket|Outerwear|Grey|Zara|2990|paw|et|12|3|65|1|9-12M|f|Good
b-snow-ivory|Ivory quilted snowsuit|Outerwear|Ivory|Zara|5490|w|et|4|6|40|0|9-12M|f|Like new
b-cardi-zigzag|Nani’s zigzag cardigan|Outerwear|Red|Handmade|0|aw|ef|7|5|45|1|9-12M|f|Like new
b-pants-clay|Clay harem trousers|Trousers|Pink|H&M|1190|paw|e|16|2|70|0|6-9M|f|Good
b-pants-mustard|Mustard joggers|Trousers|Mustard|Outfitters|1290|psaw|e|13|4|70|0|6-9M|f|Good
b-pants-speckle|Speckled grey joggers|Trousers|Grey|H&M|1190|aw|et|15|3|60|0|9-12M|f|Good
b-leggings-navy|Fox trail leggings|Trousers|Navy|Zara|1090|aw|e|10|7|55|0|9-12M|f|Good
b-pants-panda|Panda joggers|Trousers|Beige|Gift|0|aw|e|9|5|50|1|9-12M|f|Like new
b-shoes-navy|Navy pram shoes|Shoes|Navy|Mothercare|1790|psaw|etf|8|6|40|0|EU 18|f|Good
k-beanie|Bear ears beanie|Accessories|Grey|H&M|790|w|et|14|2|60|1|6-12M|f|Good
b-body-cream|Newborn cream bodysuit|One-pieces|Cream|H&M|890|psaw|e|26|96|250|0|0-3M|s|Good
b-body-dot|Pin dot bodysuit|One-pieces|White|Mothercare|890|psaw|e|21|88|240|0|0-3M|s|Fair, small flaws
b-body-white|White wrap bodysuit|One-pieces|White|H&M|890|psaw|e|24|74|230|0|3-6M|s|Good
b-sleep-stripe|Stripe sleepsuit|One-pieces|Navy|Gift|0|aw|e|19|62|220|0|3-6M|s|Good
b-dungaree-mint|Mint star dungarees|One-pieces|Green|Handmade|0|ps|ef|5|70|215|1|3-6M|k|Like new
b-booties|Rosebud booties|Shoes|White|Gift|0|aw|e|9|90|210|0|0-3M|s|Good
b-snow-whale|Whale print snowsuit|Outerwear|Blue|Outfitters|6990|w|et|0|-1|20|0|18-24M|l|Like new
b-tee-croc|Crocodile tee|T-shirts|Grey|Zara|1390|ps|e|0|-1|30|0|18-24M|l|Like new
b-polo-navy|Navy tipped polo|T-shirts|Navy|Outfitters|1490|psa|ef|0|-1|30|0|18-24M|l|Like new
b-shorts-teal|Teal jersey shorts|Trousers|Teal|H&M|890|s|et|0|-1|25|0|12-18M|k|Like new
`;
const zara = `
k-dress-champagne|Champagne party dress|Dresses|Cream|Khaadi|6900|psaw|f|4|23|120|1|6Y|f|Like new
k-dress-rose|Rose jacquard dress|Dresses|Pink|Zara|4990|aw|nf|6|14|150|1|6Y|f|Good
k-dress-garden|Garden print dress|Dresses|Green|Handmade|0|ps|et|12|58|200|0|6Y|f|Good
k-dress-rainbow|Rainbow tulle dress|Dresses|Grey|Gift|0|psa|ef|9|30|110|1|6Y|f|Good
k-dress-rust|Rust button dress|Dresses|Orange|Outfitters|2990|aw|e|15|5|140|0|6Y|f|Good
k-dress-ditsy|Red ditsy sundress|Dresses|Red|H&M|2490|s|et|10|110|220|0|6Y|k|Good
k-top-mauve|Mauve frill top|Tops|Pink|H&M|1490|paw|eu|18|3|130|0|6Y|f|Good
k-top-polka|Polka dot knit|Tops|Grey|H&M|1790|aw|eu|14|6|120|0|6Y|f|Good
k-sweat-rose|Rose sweatshirt|Tops|Pink|Outfitters|1990|aw|et|20|2|125|1|6Y|f|Good
k-shirt-burgundy|Burgundy cord shirt|Shirts|Burgundy|Zara|2290|aw|euf|8|11|100|0|6-7Y|f|Good
k-shirt-floral|Meadow blouse|Blouses|Green|Handmade|0|psa|ef|7|19|115|0|6Y|f|Good
k-jogger-rose|Rose side-stripe joggers|Trousers|Pink|H&M|1690|paw|et|17|4|130|0|6Y|f|Good
k-skirt-tier|Checked tier skirt|Skirts|Black|Zara|2490|aw|euf|9|9|95|0|6Y|f|Good
k-skirt-black|Black tulle skirt|Skirts|Black|H&M|1990|psaw|nf|6|21|105|0|6Y|f|Good
k-skirt-peach|Peach tutu|Skirts|Orange|Gift|0|psa|ef|11|26|160|1|6Y|f|Good
k-fur-grey|Grey pom-pom coat|Outerwear|Grey|Zara|7990|w|enf|7|7|60|1|6-7Y|f|Like new
k-jacket-navy|Navy hooded jacket|Outerwear|Navy|Outfitters|4490|aw|eut|19|1|70|0|6-7Y|f|Good
k-fleece|Oat zip fleece|Outerwear|Ivory|H&M|1990|aw|eut|13|8|90|0|6Y|f|Good
k-shoes-white|White Mary Janes|Shoes|White|Bata|2490|psaw|fn|10|14|80|0|EU 29|f|Good
k-sneaker-red|Raspberry high-tops|Shoes|Red|Bata|2290|psaw|eut|24|1|90|1|EU 29|f|Fair, small flaws
k-dress-star|Starry night dress|Dresses|Navy|Gift|0|aw|e|22|120|520|0|4Y|s|Good
k-dress-grey|Grey bow dress|Dresses|Grey|Zara|2490|aw|e|16|140|600|0|3Y|s|Good
k-top-ivory|Grey brushed top|Tops|Grey|H&M|1190|paw|e|19|165|640|0|2Y|s|Good|zayn
k-denim|Sparkle denim jacket|Outerwear|Blue|H&M|2790|pa|et|21|130|560|0|3Y|s|Good
k-jeans-flower|Flower patch jeans|Jeans|Blue|Handmade|0|psaw|e|17|180|610|0|3Y|s|Needs repair
b-shoes-brown|Brown first walkers|Shoes|Brown|Bata|1990|psaw|e|20|400|900|0|EU 22|k|Good|zayn
k-shoes-pink|Pink blossom shoes|Shoes|Pink|Gift|0|psaw|f|8|150|480|0|EU 26|s|Good
k-coat-camel|Camel wool coat|Outerwear|Tan|Zara|8990|aw|ef|0|-1|35|0|8Y|l|Like new
k-jeans-coral|Coral skinny jeans|Jeans|Pink|Gift|0|psa|e|0|-1|30|0|8Y|l|Like new
k-sunhat|Cotton sunhat|Accessories|Beige|H&M|890|s|et|9|125|230|0|5-6Y|k|Good
`;
const hamza = `
shirt-blue|Sky Oxford shirt|Shirts|Blue|Outfitters|4290|psaw|we|21|6|300|0|L|||
shirt-navy-gingham|Navy gingham shirt|Shirts|Navy|Outfitters|3990|psaw|we|17|12|280|0|L|||
shirt-burgundy|Burgundy twill shirt|Shirts|Burgundy|Zara|5490|aw|wnf|8|19|180|1|L|||
shirt-teal-check|Teal check shirt|Shirts|Teal|Mango|4990|paw|et|11|24|210|0|L|||
m-polo-navy|Navy tipped polo|T-shirts|Navy|Outfitters|2990|ps|et|25|64|320|0|L|||
m-polo-white|White piqué polo|T-shirts|White|Outfitters|2990|psa|et|19|40|310|1|L|||
m-polo-forest|Forest polo|T-shirts|Green|Mango|3490|psa|et|13|47|200|0|L|||
m-polo-charcoal|Charcoal polo|T-shirts|Grey|H&M|2290|psa|ewt|22|29|330|0|L|||
m-polo-sky|Pale blue polo|T-shirts|Blue|H&M|2290|ps|et|7|101|260|0|L|||
longsleeve-grey|Grey marl long-sleeve|Tops|Grey|H&M|2490|aw|et|28|3|290|0|L|||
knit-red-cable|Red cable jumper|Tops|Red|Gift|0|w|enf|6|9|150|0|L|||
jeans-black|Black straight jeans|Jeans|Black|Outfitters|5490|psaw|ent|34|2|350|1|34|||
chinos-olive|Olive chinos|Trousers|Olive|Massimo Dutti|10900|paw|we|20|5|240|0|34|||
m-shorts-sage|Sage cotton shorts|Trousers|Green|Mango|3990|s|et|9|140|300|0|34|||
m-shorts-navy|Navy drawstring shorts|Trousers|Navy|H&M|2490|s|et|14|133|310|0|34|||
jacket-denim-dark|Dark denim jacket|Outerwear|Navy|Outfitters|7490|pa|et|16|34|330|0|L|||
bomber-olive|Olive bomber|Outerwear|Olive|Zara|11990|aw|etn|18|4|160|1|L|||
blazer-grey|Grey double-breasted blazer|Outerwear|Grey|Massimo Dutti|26900|aw|wnf|10|15|190|0|L|||
boots-desert|Ink suede boots|Shoes|Navy|Bata|12900|aw|wetn|23|4|210|1|43|||
mocs-navy|Navy moccasins|Shoes|Navy|Bata|7900|psa|wef|15|22|280|0|43|||
watch-steel|Steel dress watch|Accessories|Silver|Gift|0|psaw|wnfe|41|1|400|1||||
backpack-rust|Rust day pack|Bags|Burgundy|Outfitters|6990|psaw|tw|17|7|220|0||||
`;
const parse = (raw: string): Item[] => raw.trim().split("\n").map((l) => {
  const [img, name, category, color, brand, price, ss, oo, worn, last, added, fav, size, fit, condition, passTo, slot] = l.split("|");
  return { id: "f-" + img, img: "cut/" + img, name, category: category as Category, slot: (slot as Slot) || slotFor(category as Category), color, brand, price: +price, seasons: seasons(ss), occasions: occasions(oo), worn: +worn, lastWorn: +last < 0 ? null : daysFrom(-+last), added: daysFrom(-+added), fav: fav === "1", desc: "", status: "active", size: size || undefined, fit: FIT[fit], condition: condition || undefined, passTo: passTo || undefined };
});
const p = (...k: string[]) => k.map((x) => ({ itemId: "f-" + x }));
const o = (id: string, name: string, occasion: Outfit["occasion"], fav: boolean, ago: number, ...k: string[]): Outfit => ({ id, name, occasion, fav, created: daysFrom(-ago), pieces: p(...k) });

export const seedPlans = (): FamilyPlan[] => [
  { id: "fp1", title: "Lunch at Nani’s", date: daysFrom(4), time: "13:30", type: "Family", note: "Nani knitted the cardigan. Ayaan has to wear it.", palette: ["Navy", "Red", "Grey"], looks: [{ memberId: "me", outfitId: "o4" }, { memberId: "hamza", outfitId: "fh1" }, { memberId: "zara", outfitId: "fz1" }, { memberId: "zayn", outfitId: "fy1" }] },
  { id: "fp2", title: "Family photographs", date: daysFrom(15), time: "16:00", type: "Family", note: "Soft colours, nothing with a logo.", palette: ["Ivory", "Grey", "Pink"], looks: [{ memberId: "me", outfitId: "o5" }, { memberId: "hamza", outfitId: "fh2" }, { memberId: "zara", outfitId: "fz2" }, { memberId: "zayn" }] },
];
/** A family plan shows up in each person’s own calendar too. */
export const planEvents = (plans: FamilyPlan[], member: string): CalEvent[] => plans.flatMap((x) => x.looks.filter((l) => l.memberId === member).map((l) => ({ id: `${x.id}-${member}`, planId: x.id, date: x.date, time: x.time, title: x.title, type: x.type, note: x.note, outfitId: l.outfitId })));

export const seedClosets = (): Record<string, Wardrobe> => {
  const plans = seedPlans();
  return {
    zayn: { ...emptyWardrobe(), items: parse(zayn), wishlist: ["p-b-jeans-navy"], collections: [{ id: "fc1", name: "Nursery bag", itemIds: p("b-body-oat", "b-pants-mustard", "b-hood-grey").map((x) => x.itemId) }],
      outfits: [o("fy1", "Nani’s cardigan", "Festive", true, 20, "b-cardi-zigzag", "b-body-oat", "b-shoes-navy"), o("fy2", "Pram walk", "Everyday", false, 12, "b-hood-grey", "b-tee-horse", "b-pants-speckle", "k-beanie")],
      events: [...planEvents(plans, "zayn"), { id: "fe1", date: daysFrom(2), time: "10:30", title: "Check-up with Dr Saeed", type: "Appointment", outfitId: "fy2", note: "Easy to undress." }] },
    zara: { ...emptyWardrobe(), items: parse(zara), wishlist: ["p-k-fur-brown", "p-k-skirt-floral"], collections: [{ id: "fc2", name: "School weekdays", itemIds: p("k-top-mauve", "k-top-polka", "k-jogger-rose", "k-jacket-navy", "k-sneaker-red").map((x) => x.itemId) }],
      outfits: [o("fz1", "Sunday best", "Festive", true, 25, "k-jacket-navy", "k-shirt-burgundy", "k-skirt-tier", "k-shoes-white"), o("fz2", "Rose and grey", "Evening", true, 18, "k-fur-grey", "k-dress-rose", "k-shoes-white"), o("fz3", "Playground", "Everyday", false, 9, "k-fleece", "k-sweat-rose", "k-jogger-rose", "k-sneaker-red")],
      events: [...planEvents(plans, "zara"), { id: "fe2", date: daysFrom(1), time: "09:00", title: "School art show", type: "School", outfitId: "fz1" }, { id: "fe3", date: daysFrom(8), time: "16:00", title: "Mina’s birthday", type: "Birthday", outfitId: "fz2", note: "Take the wrapped puzzle." }] },
    hamza: { ...emptyWardrobe(), items: parse(hamza), wishlist: ["p-jacket-buffalo"], collections: [],
      outfits: [o("fh1", "Weekend navy", "Everyday", true, 30, "bomber-olive", "shirt-navy-gingham", "jeans-black", "boots-desert", "watch-steel"), o("fh2", "Soft tailoring", "Evening", false, 16, "blazer-grey", "longsleeve-grey", "jeans-black", "boots-desert", "watch-steel"), o("fh3", "Office Friday", "Work", false, 11, "shirt-blue", "chinos-olive", "mocs-navy", "watch-steel")],
      events: [...planEvents(plans, "hamza"), { id: "fe4", date: daysFrom(3), time: "09:30", title: "Karachi client visit", type: "Office", outfitId: "fh3" }] },
  };
};
