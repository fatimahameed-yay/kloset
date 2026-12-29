import type { CalEvent, Category, Collection, Item, Occasion, Outfit, Season, Slot } from "../types";
import { daysFrom } from "../utils";

const S: Record<string, Season> = { p: "Spring", s: "Summer", a: "Autumn", w: "Winter" };
const O: Record<string, Occasion> = { e: "Everyday", w: "Work", u: "University", n: "Evening", f: "Festive", t: "Travel" };
export const seasons = (k: string) => [...k].map((c) => S[c]);
export const occasions = (k: string) => [...k].map((c) => O[c]);
export function slotFor(c: Category): Slot {
  if (c === "Trousers" || c === "Jeans" || c === "Skirts") return "bottom";
  if (c === "Dresses" || c === "Traditional wear" || c === "One-pieces") return "one";
  if (c === "Outerwear") return "outer";
  if (c === "Shoes") return "shoes";
  if (c === "Bags") return "bag";
  if (c === "Accessories") return "acc";
  if (c === "Jewellery") return "jewel";
  return "top";
}

// image | name | category | colour | brand | price | seasons | occasions | times worn | days since worn | days since added | favourite | slot override
const raw = `
turtleneck-black|Black ribbed turtleneck|Tops|Black|COS|7400|aw|ewun|31|6|410|1
turtleneck-camel|Camel fine-knit turtleneck|Tops|Tan|Massimo Dutti|11900|aw|ewt|18|13|380|0
turtleneck-rust|Rust roll neck|Tops|Brown|Mango|5900|aw|eu|9|41|350|0
cardigan-cream|Cream pointelle cardigan|Tops|Cream|Mango|6900|paw|ewut|22|9|290|1
knit-plum|Plum cable jumper|Tops|Burgundy|H&M|4800|aw|eu|7|66|300|0
cami-sage|Sage satin cami|Tops|Teal|Zara|3990|ps|en|11|58|260|0
cami-black|Black jersey cami|Tops|Black|H&M|1800|psaw|eunt|26|11|410|0
shell-white|Ivory sleeveless shell|Tops|Ivory|Massimo Dutti|8200|ps|wn|8|84|330|0
hoodie-ivory|Ivory fleece hoodie|Tops|Ivory|Nike|4490|aw|eut|34|3|360|1
shirt-white|White poplin shirt|Shirts|White|Outfitters|3890|psaw|ewu|12|37|400|0
shirt-stripe|Navy stripe long shirt|Shirts|Navy|Zara|5990|ps|ewt|15|28|240|0
shirt-chambray|Washed chambray shirt|Shirts|Blue|Outfitters|4290|psa|eut|24|17|390|0
shirt-mustard-satin|Mustard satin shirt|Shirts|Mustard|Mango|6500|pa|nf|3|141|210|0
shirt-tartan|Black Watch flannel|Shirts|Green|H&M|3990|aw|eu|6|92|320|0
tee-cream|Cream cotton tee|T-shirts|Cream|H&M|1500|psa|eut|41|8|410|0
tee-charcoal|Charcoal crew tee|T-shirts|Grey|Outfitters|1690|psa|eut|29|15|400|0
tee-stripe|Berry stripe henley|T-shirts|Red|Mango|2900|ps|eut|13|61|270|0
blouse-blush-wrap|Blush wrap blouse|Blouses|Pink|Mango|7200|psa|wn|14|21|220|1
blouse-white-ruffle|White ruffle-sleeve blouse|Blouses|White|Zara|5400|ps|ewn|10|47|230|0
blouse-floral|Winter garden blouse|Blouses|Burgundy|Sapphire|3400|aw|ewu|5|73|340|0
trousers-black|Black tailored trousers|Trousers|Black|Massimo Dutti|13900|psaw|wn|38|5|410|1
trousers-sand|Sand cotton trousers|Trousers|Beige|Mango|6900|psa|ewut|16|24|300|0
trousers-white|White wide trousers|Trousers|White|Zara|6590|ps|ent|9|97|250|0
jeans-wide|Vintage-wash wide jeans|Jeans|Blue|Zara|8990|paw|eut|36|2|370|1
jeans-straight|Indigo straight jeans|Jeans|Navy|Outfitters|5290|psaw|eut|27|12|390|0
jeans-charcoal|Charcoal slim jeans|Jeans|Grey|Outfitters|4990|aw|eu|14|44|395|0
jeans-ivory|Ivory slim jeans|Jeans|Ivory|Mango|6200|ps|et|6|118|280|0
skirt-dot|Polka midi skirt|Skirts|Ivory|Mango|6900|ps|ewn|12|52|240|1
skirt-pink-pleat|Rose pleated midi|Skirts|Pink|COS|11800|psa|wnf|10|33|200|0
skirt-metallic|Champagne pleated midi|Skirts|Gold|Zara|7990|aw|nf|4|76|190|0
skirt-leather|Black zip mini|Skirts|Black|Zara|5990|aw|n|5|104|310|0
skirt-grey-pleat|Taupe micro-pleat skirt|Skirts|Beige|COS|10900|aw|wu|7|39|280|0
dress-navy-floral|Navy meadow dress|Dresses|Navy|H&M|4990|ps|et|11|89|330|0
dress-black-tulle|Black tulle party dress|Dresses|Black|Mango|9900|aw|n|3|128|360|0
dress-pinstripe|Pinstripe shift dress|Dresses|Grey|Zara|6990|pa|w|8|56|290|0
dress-white-maxi|White crinkle maxi|Dresses|White|Mango|8900|s|et|4|172|230|0
blazer-black|Black single-button blazer|Outerwear|Black|Zara|14990|paw|wn|23|10|400|1
blazer-ivory|Ivory linen blazer|Outerwear|Ivory|Massimo Dutti|21900|ps|wnf|9|49|250|0
blazer-tweed|Heritage check blazer|Outerwear|Brown|Massimo Dutti|24500|aw|wu|13|19|270|0
jacket-moto|Black moto jacket|Outerwear|Black|Zara|17990|aw|ent|21|14|380|1
jacket-denim|Light denim jacket|Outerwear|Blue|Outfitters|6490|pa|eut|18|31|390|0
coat-blush-belted|Blush belted puffer|Outerwear|Pink|Mango|22900|w|et|6|4|45|0
jacket-utility|Olive utility jacket|Outerwear|Olive|H&M|8990|pa|eut|8|63|300|0
jacket-shearling|Navy shearling aviator|Outerwear|Navy|Zara|19990|w|et|5|7|38|0
sneakers-white|Shell pink court sneakers|Shoes|Pink|Outfitters|5990|psaw|eut|52|2|390|1
sneakers-sage|Sage canvas plimsolls|Shoes|Green|H&M|3490|ps|eut|13|69|310|0
loafers-brown|Croc-effect loafers|Shoes|Brown|Massimo Dutti|15900|psaw|ewu|28|9|350|1
boots-black|Black lace-up boots|Shoes|Black|Mango|13900|aw|eut|19|6|330|0
heels-nude-sole|Black pointed pumps|Shoes|Black|Zara|9990|psaw|wn|17|20|370|0
heels-gold|Gold open-back heels|Shoes|Gold|Mango|10900|psaw|nf|6|33|210|0
sandals-tan|Tan buckle slides|Shoes|Tan|Mango|5400|s|et|15|150|280|0
maryjanes-oxblood|Oxblood Mary Janes|Shoes|Burgundy|COS|14900|aw|ewun|9|26|160|0
bag-black|Black structured tote|Bags|Black|Zara|8990|psaw|ewun|44|5|400|1
bag-tan|Tan slouch shoulder bag|Bags|Tan|Massimo Dutti|23900|psaw|ewut|26|12|320|0
bag-pink-box|Blush box bag|Bags|Pink|COS|12900|psaw|nf|7|33|180|0
backpack-navy|Navy commuter backpack|Bags|Navy|Outfitters|6990|psaw|ut|30|8|360|0
sunglasses-round|Gold-rim round sunglasses|Accessories|Gold|Mango|3900|psa|et|33|17|290|0
beanie-olive|Olive rib beanie|Accessories|Olive|H&M|1200|w|eut|12|7|330|0
scarf-print|Printed silk hair scarf|Accessories|White|Sapphire|1400|ps|ent|8|71|210|0
watch-gold|Navy-dial gold watch|Accessories|Gold|Khaadi|18500|psaw|ewnf|48|3|400|1
earrings-emerald|Emerald drop earrings|Jewellery|Green|Sana Safinaz|7900|psaw|nf|9|33|240|1
necklace-pendant|Silver pavé pendant|Jewellery|Silver|Khaadi|6500|psaw|ewn|27|11|350|0
bracelet-chain|Gold link bracelet|Jewellery|Gold|Mango|2900|psaw|en|14|23|200|0
kurta-gold-embroidered|Marigold embroidered kurta|Traditional wear|Gold|Generation|18900|aw|f|4|208|300|1
kurta-green-embroidered|Mehndi green embroidered kurta|Traditional wear|Green|Sana Safinaz|21500|psaw|f|3|96|220|0
kurta-navy-embroidered|Navy threadwork kurti|Traditional wear|Navy|Khaadi|5900|psaw|ewuf|11|25|260|0|top
kurta-mauve|Mauve raw-silk column kurta|Traditional wear|Purple|Nishat Linen|9800|pa|nf|5|81|240|0
`;
export const seedItems = (): Item[] => raw.trim().split("\n").map((l) => {
  const [img, name, category, color, brand, price, ss, oo, worn, last, added, fav, slot] = l.split("|");
  return { id: "i-" + img, img: "cut/" + img, name, category: category as Category, slot: (slot as Slot) ?? slotFor(category as Category), color, brand, price: +price, seasons: seasons(ss), occasions: occasions(oo), worn: +worn, lastWorn: daysFrom(-+last), added: daysFrom(-+added), fav: fav === "1", desc: "", status: "active" };
});

const p = (...k: string[]) => k.map((x) => ({ itemId: "i-" + x }));
export const seedOutfits = (): Outfit[] => [
  { id: "o1", name: "Off-duty Saturday", pieces: p("jacket-shearling", "tee-cream", "jeans-wide", "sneakers-white", "bag-black", "sunglasses-round"), occasion: "Everyday", fav: true, created: daysFrom(-60) },
  { id: "o2", name: "Boardroom, softly", pieces: p("blazer-black", "blouse-blush-wrap", "trousers-black", "heels-nude-sole", "bag-black", "watch-gold"), occasion: "Work", fav: true, created: daysFrom(-48) },
  { id: "o3", name: "Chand raat", pieces: p("kurta-green-embroidered", "heels-gold", "bag-pink-box", "earrings-emerald"), occasion: "Festive", fav: true, created: daysFrom(-90) },
  { id: "o4", name: "Library to late lunch", pieces: p("blazer-tweed", "turtleneck-camel", "jeans-straight", "loafers-brown", "bag-tan"), occasion: "University", fav: false, created: daysFrom(-34) },
  { id: "o5", name: "Dinner in rose", pieces: p("turtleneck-black", "skirt-pink-pleat", "maryjanes-oxblood", "bag-pink-box", "necklace-pendant"), occasion: "Evening", fav: false, created: daysFrom(-25) },
  { id: "o6", name: "Cold morning errands", pieces: p("coat-blush-belted", "hoodie-ivory", "jeans-charcoal", "boots-black", "beanie-olive"), occasion: "Everyday", fav: false, created: daysFrom(-12) },
  { id: "o7", name: "Gallery opening", pieces: p("cardigan-cream", "skirt-dot", "loafers-brown", "bag-tan", "earrings-emerald"), occasion: "Evening", fav: true, created: daysFrom(-9) },
  { id: "o8", name: "Kurti and denim", pieces: p("kurta-navy-embroidered", "jeans-ivory", "sandals-tan", "bag-tan", "bracelet-chain"), occasion: "University", fav: false, created: daysFrom(-6) },
];
export const seedCollections = (): Collection[] => [
  { id: "c1", name: "Workwear", itemIds: p("blazer-black", "trousers-black", "blouse-blush-wrap", "heels-nude-sole", "shirt-white", "bag-black", "dress-pinstripe", "loafers-brown").map((x) => x.itemId) },
  { id: "c2", name: "University", itemIds: p("backpack-navy", "jeans-wide", "hoodie-ivory", "shirt-chambray", "sneakers-white", "kurta-navy-embroidered").map((x) => x.itemId) },
  { id: "c3", name: "Winter essentials", itemIds: p("coat-blush-belted", "jacket-shearling", "turtleneck-black", "turtleneck-camel", "boots-black", "beanie-olive").map((x) => x.itemId) },
  { id: "c4", name: "Eid outfits", itemIds: p("kurta-gold-embroidered", "kurta-green-embroidered", "kurta-mauve", "heels-gold", "earrings-emerald").map((x) => x.itemId) },
  { id: "c5", name: "Vacation wardrobe", itemIds: p("dress-white-maxi", "sandals-tan", "sunglasses-round", "trousers-white", "dress-navy-floral").map((x) => x.itemId) },
  { id: "c6", name: "Everyday basics", itemIds: p("tee-cream", "tee-charcoal", "jeans-straight", "cardigan-cream", "sneakers-white").map((x) => x.itemId) },
];
export const EVENT_TYPES = ["Office", "University", "Dinner", "Wedding", "Eid", "Birthday", "Vacation", "Everyday", "Family", "School", "Appointment"];
export const seedEvents = (): CalEvent[] => [
  { id: "h1", date: daysFrom(-26), title: "Mock interviews", type: "University", outfitId: "o4" }, { id: "h2", date: daysFrom(-22), title: "Client lunch", type: "Office", outfitId: "o2" }, { id: "h3", date: daysFrom(-19), title: "Film night", type: "Everyday", outfitId: "o1" },
  { id: "h4", date: daysFrom(-15), title: "Exhibition", type: "Dinner", outfitId: "o7" }, { id: "h5", date: daysFrom(-12), title: "Errands", type: "Everyday", outfitId: "o6" }, { id: "h6", date: daysFrom(-9), title: "Family dinner", type: "Dinner", outfitId: "o5" }, { id: "h7", date: daysFrom(-6), title: "Thesis meeting", type: "University", outfitId: "o8" },
  { id: "e0", date: daysFrom(-3), title: "Studio visit", type: "Office", time: "11:00", outfitId: "o4" },
  { id: "e1", date: daysFrom(0), title: "Coffee with Sana", type: "Everyday", time: "16:30", outfitId: "o1", note: "Outdoor seating, bring a layer." },
  { id: "e2", date: daysFrom(1), title: "Quarterly review", type: "Office", time: "10:00", outfitId: "o2" },
  { id: "e3", date: daysFrom(3), title: "Dinner at Café Aylanto", type: "Dinner", time: "20:30", outfitId: "o5" },
  { id: "e4", date: daysFrom(5), title: "Guest lecture", type: "University", time: "12:00", outfitId: "o8" },
  { id: "e5", date: daysFrom(9), title: "Hira’s mehndi", type: "Wedding", time: "19:00", outfitId: "o3", note: "Yellow and green theme." },
  { id: "e6", date: daysFrom(11), title: "Hira’s walima", type: "Wedding", time: "20:00", note: "Still undecided. Ask Mahnoor." },
  { id: "e7", date: daysFrom(17), title: "Baba’s birthday", type: "Birthday", time: "19:30", outfitId: "o7" },
  { id: "e8", date: daysFrom(24), title: "Hunza weekend", type: "Vacation", outfitId: "o6" },
];
