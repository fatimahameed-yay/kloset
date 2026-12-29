import type { Brand, Category, Product, Slot } from "../types";
import { occasions, seasons, slotFor } from "./wardrobe";

export const BRANDS: Brand[] = [
  { id: "khaadi", name: "Khaadi", origin: "Pakistan", url: "https://pk.khaadi.com", line: "Handwoven heritage, everyday kurtas", about: "Known for bringing handloom fabric into everyday Pakistani dressing, with kurtas, unstitched cloth and home textiles.", img: "photo/embroidery-tree" },
  { id: "sapphire", name: "Sapphire", origin: "Pakistan", url: "https://pk.sapphireonline.pk", line: "Print-led seasonal dressing", about: "Seasonal prints across ready-to-wear and unstitched fabric, from lawn in summer to khaddar in winter.", img: "photo/floral-rail" },
  { id: "generation", name: "Generation", origin: "Pakistan", url: "https://generation.com.pk", line: "Craft silhouettes with a modern cut", about: "One of the country’s longest-running womenswear labels, with a focus on traditional craft and contemporary shape.", img: "photo/embroidered-kurti" },
  { id: "sana", name: "Sana Safinaz", origin: "Pakistan", url: "https://www.sanasafinaz.com", line: "Formal embroidery and luxury lawn", about: "Recognised for embroidered formals, luxury lawn and occasion dressing.", img: "photo/white-dupatta" },
  { id: "limelight", name: "Limelight", origin: "Pakistan", url: "https://www.limelight.pk", line: "Accessible day-to-night pieces", about: "Affordable ready-to-wear, accessories and seasonal eastern wear.", img: "photo/festive-rail" },
  { id: "outfitters", name: "Outfitters", origin: "Pakistan", url: "https://outfitters.com.pk", line: "Denim and western casuals", about: "Denim, knitwear and casual basics aimed at a younger wardrobe.", img: "photo/denim-park" },
  { id: "nishat", name: "Nishat Linen", origin: "Pakistan", url: "https://nishatlinen.com", line: "Fabric first, from mill to wardrobe", about: "Textile-led eastern wear, with a large unstitched and ready-to-wear offer.", img: "photo/linen-weave" },
  { id: "mariab", name: "Maria B", origin: "Pakistan", url: "https://www.mariab.pk", line: "Bridal and occasion glamour", about: "Occasion wear, bridal couture and embroidered seasonal collections.", img: "photo/bride-red" },
  { id: "zara", name: "Zara", origin: "International", url: "https://www.zara.com", line: "Runway shapes, high turnover", about: "Spanish high-street label with trend-led tailoring, denim and outerwear.", img: "photo/milan-blue" },
  { id: "hm", name: "H&M", origin: "International", url: "https://www.hm.com", line: "Basics and seasonal hits", about: "Swedish high-street staples across every category.", img: "photo/white-rail" },
  { id: "mango", name: "Mango", origin: "International", url: "https://shop.mango.com", line: "Mediterranean ease", about: "Barcelona-based womenswear with relaxed tailoring and occasion dresses.", img: "photo/ivory-suit" },
  { id: "cos", name: "COS", origin: "International", url: "https://www.cos.com", line: "Considered, architectural basics", about: "Pared-back shapes, heavy cottons and fine knitwear.", img: "photo/white-set" },
  { id: "massimo", name: "Massimo Dutti", origin: "International", url: "https://www.massimodutti.com", line: "Polished tailoring and leather", about: "Refined tailoring, leather goods and natural fibres.", img: "photo/camel-coat" },
  { id: "nanha", name: "Nanha", origin: "KLOSET sample", url: "", line: "Everyday clothes for small people", about: "A fictional KLOSET children’s label, used to show how a child’s wishlist works.", img: "photo/buttons" },
  { id: "saahil", name: "Saahil Studio", origin: "KLOSET sample", url: "", line: "Small-batch coastal separates", about: "A fictional Karachi label created for this prototype. Its catalogue is managed from the brand representative view.", img: "photo/knit-rail" },
];

// image | brand | name | category | colour | price | seasons | occasions | description | slot
const raw = `
tunic-madder|generation|Madder panelled tunic|Traditional wear|Red|16900|aw|wf|A long black tunic with madder-red embroidered panels at the yoke, sleeves and side seams.|top
kurta-plum-embroidered|sana|Plum tilla kurta|Traditional wear|Burgundy|24500|aw|f|Full-length kurta with dense metallic threadwork that builds from the neckline to the hem.
photo:shawl-ivory|khaadi|Paisley border shawl|Accessories|Cream|12900|w|wnf|An ivory wool shawl finished with a wide woven boteh border.
photo:shawl-paisley|generation|Heirloom medallion shawl|Accessories|Red|18900|w|nf|A densely patterned shawl in rose and madder with a central medallion.
earrings-sapphire|sana|Sapphire cluster drops|Jewellery|Navy|8900|psaw|nf|Statement drops with a blue centre stone and a clear crystal surround.
earrings-leaf|khaadi|Monstera leaf earrings|Jewellery|Mustard|1490|ps|et|Lightweight matte leaf earrings with a gold-tone stud.
earrings-check|limelight|Checkerboard hoops|Jewellery|Green|1290|ps|eu|Graphic green and white hoops for plain necklines.
blouse-floral-mint|sapphire|Mint garden blouse|Blouses|Teal|3990|ps|ewu|A soft printed viscose blouse in mint, coral and grey.
dress-blush-print|sapphire|Petal print day dress|Dresses|Pink|5990|ps|et|Cap-sleeve cotton dress in a scattered petal print with a drawn waist.
dress-ikat|nishat|Ikat drape dress|Dresses|Grey|7490|psa|n|Cowl-neck jersey dress in a blurred ikat stripe.
abaya-black|nishat|Open-front black abaya|Traditional wear|Black|11900|psaw|ewf|Fluid crepe abaya with a generous sweep and cropped sleeves.
skirt-green-floral|khaadi|Hibiscus maxi skirt|Skirts|Green|4290|s|et|A bright green maxi with oversized blooms.
gown-floral|mariab|Midnight bloom gown|Dresses|Black|38900|aw|nf|Off-shoulder gown with neon florals scattered on black.
gown-red|mariab|Scarlet column gown|Dresses|Red|42500|aw|nf|Strapless gown with a ruched bodice and a full satin skirt.
gown-black|mariab|Noir column gown|Dresses|Black|42500|aw|n|The strapless column in black satin.
heels-coral|limelight|Coral court heels|Shoes|Orange|4990|ps|nf|Pointed courts in a high-gloss coral.
jeans-light|outfitters|Light-wash cropped jeans|Jeans|Blue|5490|ps|eut|Easy mid-rise jeans in a pale summer wash.
jeans-flare|outfitters|Dark-rinse flares|Jeans|Navy|5990|paw|eun|Clean dark denim, fitted through the thigh and flared from the knee.
shirt-blue-check|outfitters|Blue gingham shirt|Shirts|Blue|4290|psa|eu|A crisp cotton check with a button-down collar.
hoodie-teal|outfitters|Deep teal hoodie|Tops|Teal|4790|aw|eut|Brushed-back fleece with a kangaroo pocket.
cap-washed|outfitters|Washed cotton cap|Accessories|Grey|1690|psa|et|Six-panel cap in a sun-faded charcoal.
backpack-rust|outfitters|Rust canvas backpack|Bags|Burgundy|7490|psaw|ut|A roomy day pack with a front organiser pocket.
hoodie-burgundy|hm|Burgundy zip hoodie|Tops|Burgundy|4990|aw|eu|A soft zip-through layer for cold lecture halls.
tee-navy|hm|Flutter-sleeve navy tee|T-shirts|Navy|2290|ps|ew|Cotton tee with a small flutter at the shoulder.
tee-berry|hm|Berry crew tee|T-shirts|Pink|1990|ps|eu|A saturated crew-neck tee in organic cotton.
cardigan-dot|hm|Dotted grey cardigan|Tops|Grey|4490|paw|ewu|Fine-gauge cardigan with a woven dot.
beanie-grey|hm|Chunky grey beanie|Accessories|Grey|1490|w|et|Hand-knit look with a deep cuff.
skirt-leopard|hm|Leopard mini skirt|Skirts|Tan|3990|pa|en|A clean A-line mini in an animal print.
flats-leopard|hm|Leopard ballet flats|Shoes|Brown|3990|pa|ewu|Round-toe flats that act like a neutral.
blazer-grey|zara|Grey double-breasted blazer|Outerwear|Grey|16990|paw|wu|Relaxed double-breasted tailoring in marled grey.
skirt-denim|zara|Bleached denim mini|Skirts|Blue|5990|ps|et|A-line mini with patch pockets.
cami-wine|zara|Wine satin slip top|Tops|Burgundy|4990|psaw|n|Bias-cut satin with a fine strap.
heels-strap|zara|Two-strap black heels|Shoes|Black|9990|ps|nf|Bold double straps on a slim heel.
heels-black|zara|Black leather courts|Shoes|Black|11990|psaw|wn|A pointed court with a tan leather lining.
jacket-buffalo|zara|Buffalo check overshirt|Outerwear|Black|12990|aw|eu|Brushed wool overshirt in ivory and black.
bag-navy|zara|Cobalt day tote|Bags|Navy|9990|psaw|wu|A structured tote with rolled handles.
dress-red|mango|Red wrap-front dress|Dresses|Red|9990|psaw|wn|A knee-length sheath with a crossed bodice.
dress-linen|mango|Linen button dress|Dresses|Beige|11900|s|ewt|Sleeveless linen, buttoned from neck to hem.
bag-woven-tan|mango|Woven leather hobo|Bags|Tan|15900|psa|ewt|Wide woven leather strips with a chain handle.
trousers-grey|mango|Pale blue-grey trousers|Trousers|Grey|7900|ps|wu|Straight-leg trousers in a cool, light weave.
hat-panama|mango|Natural panama|Accessories|Cream|4900|s|et|A classic woven panama for bright days.
sunglasses-clear|mango|Clear shield sunglasses|Accessories|White|4500|s|et|An oversized transparent frame.
shirt-white-collar|cos|Contrast-collar shirt|Shirts|White|12500|psaw|wu|Heavy white cotton with a black collar.
skirt-black-pencil|cos|Black column skirt|Skirts|Black|10900|psaw|wn|A narrow knit skirt that sits flat under blazers.
coat-lilac|cos|Lilac cocoon coat|Outerwear|Purple|32900|pa|wn|A rounded single-button coat with cropped sleeves.
longsleeve-grey|cos|Grey marl long-sleeve|Tops|Grey|6900|psaw|eut|Midweight cotton jersey with a clean crew neck.
boots-desert|cos|Midnight suede boots|Shoes|Navy|19900|aw|ewu|Lace-up ankle boots in ink-blue suede.
blouse-white-silk|massimo|White silk utility blouse|Blouses|White|22900|psaw|wn|Washed silk with two flap pockets and mother-of-pearl buttons.
cardigan-green|massimo|Emerald longline cardigan|Tops|Green|15900|aw|ew|A deep V-neck cardigan in fine merino.
bag-red|massimo|Vermilion top-handle bag|Bags|Red|44900|psaw|wnf|Polished leather with a sculpted clasp.
bag-orange|massimo|Tangerine basket bag|Bags|Orange|41900|ps|nt|Leather flap over a woven body.
mocs-navy|massimo|Navy suede moccasins|Shoes|Navy|16900|psa|ewt|Soft unlined suede with a tied bow.
chinos-olive|massimo|Olive slim chinos|Trousers|Olive|12900|pa|ewu|Garment-dyed cotton with a tapered leg.
blouse-ivory-kimono|saahil|Kimono-sleeve blouse|Blouses|Ivory|6800|ps|ewn|Raw-edged cotton silk with a deep open neckline.
skirt-white-button|saahil|Shell button skirt|Skirts|Ivory|7200|ps|et|Heavy cotton twill with real shell buttons.
poncho-cream|saahil|Fringed cotton poncho|Outerwear|Cream|8900|pa|et|Loose open knit with a hand-knotted fringe.
cami-taupe|saahil|Shore rib cami|Tops|Beige|3200|ps|et|Compact ribbed jersey in wet-sand taupe.
skirt-floral|saahil|Tideline floral skirt|Skirts|White|7900|ps|enf|White cotton with a border of painted blooms.
bag-teal|saahil|Lagoon satchel|Bags|Teal|14500|psaw|ewn|Pebbled leather in deep lagoon with a gold clasp.
`;
const DETAILS: Partial<Record<Slot, string[]>> = {
  top: ["Regular fit", "Machine wash cool, dry flat", "Sizes XS to XL"], bottom: ["Sits at the natural waist", "Wash inside out", "Sizes 6 to 16"], one: ["Lined through the body", "Dry clean recommended", "Sizes XS to XL"],
  outer: ["Fully lined", "Two outer pockets", "Sizes XS to XL"], shoes: ["True to size", "Wipe with a soft cloth", "Sizes 36 to 41"], bag: ["Detachable strap", "Interior zip pocket", "Dust bag included"], acc: ["One size", "Keep away from moisture"], jewel: ["Nickel free", "Store in the pouch provided"],
};
export const seedProducts = (): Product[] => raw.trim().split("\n").map((l) => {
  const [im, brandId, name, category, color, price, ss, oo, desc, slot] = l.split("|");
  const photo = im.startsWith("photo:");
  const s = (slot as Slot) ?? slotFor(category as Category);
  return { id: "p-" + im.replace("photo:", ""), img: photo ? im.replace(":", "/") : "cut/" + im, brandId, name, category: category as Category, slot: s, color, price: +price, seasons: seasons(ss), occasions: occasions(oo), desc, details: DETAILS[s]!, live: true };
});
const KIDS = `
b-jeans-navy|Turn-up navy jeans|Jeans|Navy|1990|paw|et|9M to 3Y
b-leggings-ink|Ink jersey leggings|Trousers|Navy|990|psaw|e|6M to 4Y
b-pants-grey|Grey marl joggers|Trousers|Grey|1190|psaw|et|6M to 4Y
k-dress-aqua|Aqua blossom dress|Dresses|Teal|2990|ps|et|3Y to 9Y
k-dress-ivory|Ivory smocked dress|Dresses|Ivory|4490|psa|f|2Y to 8Y
k-skirt-floral|Paintbox floral skirt|Skirts|White|1890|ps|et|3Y to 9Y
k-fur-brown|Cocoa teddy jacket|Outerwear|Brown|5490|w|enf|4Y to 10Y
k-parka-peach|Peach dot parka|Outerwear|Orange|4990|aw|eut|2Y to 7Y
k-blazer|Small tan blazer|Outerwear|Beige|4290|psa|fe|18M to 6Y`;
export const seedKidsProducts = (): Product[] => KIDS.trim().split("\n").map((l) => { const [im, name, category, color, price, ss, oo, size] = l.split("|"); return { id: "p-" + im, img: "cut/" + im, brandId: "nanha", name, category: category as Category, slot: slotFor(category as Category), color, price: +price, seasons: seasons(ss), occasions: occasions(oo), desc: "Soft on skin and easy to get on in a hurry.", details: ["Sizes " + size, "Machine wash warm", "Room to roll up the hems"], live: true, kids: true }; });
export const brandOf = (id: string) => BRANDS.find((b) => b.id === id)!;
