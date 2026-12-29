# KLOSET

A local, interactive prototype of a wardrobe, styling and fashion services platform.

    npm install
    npm run dev

Open http://localhost:3000.

- Everything runs in the browser. Data is kept in localStorage and uploaded photos in IndexedDB. There is no server, account, payment or AI service.
- Switch between customer, stylist, tailor, designer, brand and admin in Profile, under Demo role.
- Restore the starter data in Profile, under Account.
- Brand names are examples only and imply no partnership. Donation partners and professionals are fictional.
- Image sources and licences are listed in `public/img/credits.json`.

Two larger modules:

- **Family Closet** (`/family`): one wardrobe per person. The strip under the header on closet, studio, calendar, insights, shop and donate pages shows whose wardrobe is open. In `src/lib/store.ts` the open wardrobe sits at the top level and everyone else’s waits in `closets`, so items cannot mix.
- **The Wedding Edit** (`/wedding`): looks, designers, moodboards and appointments. Answer requests in the designer role at `/pro/atelier`. Real designer names are sample entries without prices, and every photograph is a stock image.
