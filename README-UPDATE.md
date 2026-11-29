# CareDental project - updated copy

## What changed
- Added page-level classes to the seven existing SPA sections.
- Added reusable classes for the Home hero, services section, and image gallery.
- Added a responsive clinic image gallery to the Home page.
- Added a clinic image to the About page.
- Replaced the broken video block: the original archive referenced `media/clinic_tour.mp4` and `media/clinic_poster.svg`, but neither file existed in the supplied project.
- Kept the original section IDs, JavaScript hooks, API endpoints, booking form, and navigation behavior unchanged.

## Images
The new images are remote image URLs. They require an internet connection and should be replaced with locally licensed/approved images before final submission if your instructor requires all assets to be bundled.

## Run
1. Install Node.js and MySQL.
2. Run `npm install`.
3. Configure database credentials in `config/db.js`.
4. Import `database.sql` into MySQL.
5. Run `npm start`.
6. Open `http://localhost:3000`.
