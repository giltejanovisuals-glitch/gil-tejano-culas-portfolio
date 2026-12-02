/*
 * Hand-authored metadata for videos in assets/videos/short-form-reels/,
 * keyed by filename exactly as it appears in that folder, read by the
 * split-screen showcase in video mode (js/print-collateral-showcase.js). On
 * phones each library tile shows `title` and the duration, and the
 * fullscreen viewer (js/reel-viewer.js) shows "brand — title". All fields
 * are optional: nothing derived from the filename is ever shown (no `title`
 * means no title), `type` falls back to "Reel", and `duration` (seconds,
 * or "m:ss") is read from the video file when omitted. `captions` is a
 * WebVTT file in the same folder — add one for any reel with speech.
 *
 * Accuracy rules for this file:
 * - `brand` only when the brand's logo or name is visible in the reel, or
 *   Gil's own filename names it (HOOGA, MOONI, PORTA, Dunlopillo/DP).
 * - `title` only from on-screen text or a product name shown in the reel.
 * - `year` only when the work itself states it (none currently do).
 * - `alt` describes what is actually on screen.
 * Display order and hidden reels: scripts/gallery-priority.js.
 *
 * Example:
 * window.REEL_META = {
 *   "mooni-launch-reel.mp4": {
 *     title: "Product Launch Reel",
 *     brand: "Mooni",
 *     type: "Product Reel",
 *     year: "2026",
 *     duration: "0:24",
 *     captions: "mooni-launch-reel.vtt",
 *     alt: "Mooni product launch Reel, close-up shots cut to a fast beat.",
 *   },
 * };
 */
window.REEL_META = {
  "MOONI FW20202.3.mp4": {
    title: "GRWM to Sleep",
    brand: "Mooni",
    type: "Lifestyle Reel",
    alt: "A woman in green loungewear gets ready for bed beside a Mooni mattress in a softly lit bedroom.",
  },
  "0202 (4).mp4": {
    title: "Wanda Pendant Lights",
    brand: "Metal-Lite",
    type: "Product Reel",
    alt: "Clusters of glowing cube-shaped pendant lights hang above a dark showroom.",
  },
  "HOOGA JR1.mp4": {
    title: "Damari Dining Table & Daxon Dining Chair",
    brand: "Hooga",
    type: "Product Reel",
    alt: "A round dining table with cream upholstered chairs set in a warmly lit Hooga room.",
  },
  "1120JUNE-REELS_Dunlopillo-Dr.Flex.mp4": {
    title: "Dr. Flex",
    brand: "Dunlopillo",
    type: "Showroom Reel",
    alt: "A view through an arched doorway into a Dunlopillo bedroom display with a made-up bed.",
  },
  "MOONI REEL.mp4": {
    title: "A Day with Mooni",
    brand: "Mooni",
    type: "Lifestyle Reel",
    alt: "A woman walks toward the SMX Convention Center under the on-screen title “A day with Mooni.”",
  },
  "0904 4 THOMAS.mp4": {
    title: "Thomas Sofa",
    brand: "Hooga",
    type: "Product Reel",
    alt: "A collage of a grey sofa with chevron-patterned cushions and close-ups of its upholstery.",
  },
  "MYW16.mp4": {
    title: "Morning",
    type: "Product Reel",
    alt: "A living room lit for a “Morning” scene, with a hand selecting lighting settings on a tablet.",
  },
  "PORTA.mp4": {
    brand: "Porta Mobili",
    type: "Showroom Reel",
    alt: "A cream sofa layered with textured cushions in a softly lit Porta Mobili living room.",
  },
  "h08129.mp4": {
    title: "Tate",
    brand: "Hooga",
    type: "Product Reel",
    alt: "A dark upholstered Tate armchair against a pale grey backdrop beneath the Hooga name.",
  },
  "MOONI JULY 1.mp4": {
    title: "Still Can't Sleep?",
    brand: "Mooni",
    type: "Lifestyle Reel",
    alt: "Hands hold a Mooni poster reading “Still can't sleep? This is your sign to replace your mattress.”",
  },
  "0624(1).mp4": {
    brand: "BW",
    type: "Showroom Reel",
    alt: "A pale sofa, dried-grass arrangement, and glass coffee table in a dark showroom, with the BW logo on the sofa.",
  },
  "WALL_MINI_JARDIM_LOOP.mp4": {
    title: "Wall Mini Jardim",
    type: "Product Reel",
    alt: "Outdoor wall lights cast soft beams down a dark facade beside a lit window at night.",
  },
  "reel2.2.mp4": {
    type: "Process Reel",
    alt: "A hand sketches a chair design in pencil on paper beside material samples.",
  },
  "HOOGA JR2.mp4": {
    title: "Luxurious",
    brand: "Hooga",
    type: "Product Reel",
    alt: "A cream bouclé armchair with a green cushion, captioned “Your home should feel as luxurious as your dreams.”",
  },
  "JUNE-REELS_Dunlopillo-FirmRest.mp4": {
    title: "Firm Rest",
    brand: "Dunlopillo",
    type: "Product Reel",
    alt: "A close view of a Dunlopillo Firm Rest mattress and pillow on a bed.",
  },
  "MOONI JR1.mp4": {
    brand: "Mooni",
    type: "Lifestyle Reel",
    alt: "A woman carrying a shopping bag walks through a mall under the caption “POV: You finally…”",
  },
  "0727(1).mp4": {
    type: "Brand Reel",
    alt: "A warm, blurred abstract frame with the line “Beautiful homes don't just begin with furniture.”",
  },
  "MAY3.mp4": {
    brand: "Mooni",
    type: "Product Reel",
    alt: "A contoured Mooni pillow resting on a mattress.",
  },
  "HOOGA JUL 1.mp4": {
    brand: "Hooga",
    type: "Showroom Reel",
    alt: "A marble-top dining table and chairs under a brass pendant lamp in a Hooga showroom.",
  },
  "0904 6.mp4": {
    title: "Walden Recliner",
    type: "Product Reel",
    alt: "A collage of a tan leather Walden recliner from several angles.",
  },
  "3.mp4": {
    brand: "Hooga",
    type: "Product Reel",
    alt: "A wooden dining table and chair with a woven seat, shown close up beneath the Hooga name.",
  },
  "6.mp4": {
    type: "Product Reel",
    alt: "A close-up of a cream leather dining chair over a marble-look floor.",
  },
  "9.mp4": {
    title: "Radia — The RQ Collection",
    type: "Showroom Reel",
    alt: "A grey sofa and a marble coffee table in a bright showroom, titled “Radia, The RQ Collection.”",
  },
  "0904  2.mp4": {
    title: "Torino Sofa",
    type: "Product Reel",
    alt: "A collage of a tan Torino sectional sofa in a showroom and close-ups of its cushions.",
  },
  "0904 4.mp4": {
    title: "Taylor Sofa",
    type: "Product Reel",
    alt: "A collage of a curved cream Taylor sofa shown from several angles in a showroom.",
  },
  "0904 8.mp4": {
    title: "Zion Sofa",
    type: "Product Reel",
    alt: "A collage of a textured cream Zion sofa and a round coffee table in a showroom.",
  },
  "0904 9.mp4": {
    type: "Showroom Reel",
    alt: "A woman in a white shirt speaks to camera in a bright showroom.",
  },
  "2601_3 HOOGA REELS.mp4": {
    brand: "Hooga",
    type: "Product Reel",
    alt: "A textured dining chair beside a grey marble tabletop, seen close up.",
  },
  "260116_Hooga_Week1Content1.mp4": {
    brand: "Hooga",
    type: "Lifestyle Reel",
    alt: "A person in a white shirt walks past a cream sofa, framed closely from the waist down.",
  },
  "260116_MIM_FebContentWeek1.1.mp4": {
    type: "Showroom Reel",
    alt: "A dim living room with a lit media wall and a low sofa.",
  },
  "260429 3.mp4": {
    type: "Product Reel",
    alt: "A close-up of a mattress's wave-quilted surface.",
  },
  "260429 6.mp4": {
    title: "Alloy Mattress",
    type: "Product Reel",
    alt: "An Alloy mattress on a green upholstered bed with a Union Jack cushion.",
  },
  "DP JR1.mp4": {
    brand: "Dunlopillo",
    type: "Showroom Reel",
    alt: "The blue Dunlopillo sign on a glass wall at the entrance of a showroom.",
  },
  "DP JR2.mp4": {
    title: "Firm Rest",
    brand: "Dunlopillo",
    type: "Product Reel",
    alt: "A Dunlopillo Firm Rest mattress with a branded pillow and tufted headboard.",
  },
  "h08122.mp4": {
    title: "Modern",
    type: "Product Reel",
    alt: "A rounded blue armchair and a small upholstered ottoman on a pale background titled “modern.”",
  },
  "HOOGA JULY 2.mp4": {
    brand: "Hooga",
    type: "Showroom Reel",
    alt: "A cream sectional sofa and a marble coffee table in a Hooga showroom with a wooden slat ceiling.",
  },
  "HOOGA JULY 3.mp4": {
    brand: "Hooga",
    type: "Product Reel",
    alt: "A textured grey sofa photographed low and close on a glossy showroom floor.",
  },
  "hooga july 4.mp4": {
    brand: "Hooga",
    type: "Showroom Reel",
    alt: "Tan leather lounge chairs around a slatted wooden coffee table.",
  },
  "m0904 1.mp4": {
    type: "Lifestyle Reel",
    alt: "The glass facade of the SMX Convention Center seen from across the street.",
  },
  "m08121.mp4": {
    title: "How Is Your Mattress?",
    type: "Lifestyle Reel",
    alt: "A firmness gauge titled “How is your mattress?” above a woman sleeping on a white pillow.",
  },
  "MAY6.mp4": {
    type: "Product Reel",
    alt: "A close-up of a mattress cover's embroidered quilting.",
  },
  "MAY9.mp4": {
    type: "Product Reel",
    alt: "A close-up of a tan upholstered surface.",
  },
  "MIM JR1.mp4": {
    type: "Product Reel",
    alt: "Glowing cube pendant lights hang over a dark showroom lounge.",
  },
  "MOONI.mp4": {
    brand: "Mooni",
    type: "Lifestyle Reel",
    alt: "A woman in a green knit set walks through a mall under the caption “POV: You finally…”",
  },
  "MYW13.mp4": {
    type: "Showroom Reel",
    alt: "A glass chandelier glows above a dining table in a dark showroom.",
  },
  "portajul0624(1).mp4": {
    brand: "Porta Mobili",
    type: "Product Reel",
    alt: "A close-up of a green bouclé armchair's curved back.",
  },
  // Widescreen brand films (BW, Etro Home Interiors, Riflessi), added 2026-12-01.
  // Titles come from the product or project names in the source filenames.
  "BW IMAGE HISTORY.mp4": {
    title: "Image History",
    brand: "BW",
    type: "Brand Film",
    alt: "An archive scene of guests in a 1960s lounge with colourful upholstered armchairs and a bar.",
  },
  "BW NIMBO.mp4": {
    title: "Nimbo",
    brand: "BW",
    type: "Product Film",
    alt: "Green curved modular sofa pieces arranged on a seamless white floor.",
  },
  "BW DARON.mp4": {
    title: "Daron",
    brand: "BW",
    type: "Product Film",
    alt: "A close-up of a woven, textured upholstered sofa arm.",
  },
  "BW INSPIRATION.mp4": {
    title: "Inspiration",
    brand: "BW",
    type: "Brand Film",
    alt: "A craftsman in a polo shirt embroidered with the BW logo looks down at his work.",
  },
  "ETRO LIVING LORE.mp4": {
    title: "Living Lore",
    brand: "Etro Home Interiors",
    type: "Catalogue Film",
    alt: "A living room with patterned sofas, a pink rug, and a lattice window, styled with Etro textiles.",
  },
  "ETRO MAKING OF ORNAMENTA.mp4": {
    title: "Making of Ornamenta",
    brand: "Etro Home Interiors",
    type: "Making-Of Film",
    alt: "A paisley-upholstered armchair in front of tall embroidered screens in a bare concrete room.",
  },
  "ETRO MAKING OF REED.mp4": {
    title: "Making of Reed",
    brand: "Etro Home Interiors",
    type: "Making-Of Film",
    alt: "A close view of a red floral-embroidered armchair with green piping on a metal frame.",
  },
  "ETRO RETRO MAXIMALISM.mp4": {
    title: "Retro Maximalism",
    brand: "Etro Home Interiors",
    type: "Catalogue Film",
    alt: "Two chairs upholstered in yellow and blue damask in front of round mirrors and flowers.",
  },
  "ETRO QUILTANA.mp4": {
    title: "Quiltana",
    brand: "Etro Home Interiors",
    type: "Product Film",
    alt: "A floral quilted armchair on a low plinth in a dim, panelled room.",
  },
  "ETRO HALO SS27.mp4": {
    title: "Halo SS27",
    brand: "Etro",
    type: "Runway Show",
    alt: "A model in an embroidered pastel gown walks a runway past dried grasses and seated guests.",
  },
  "RIFLESSI NUBOLA.mp4": {
    title: "Nubola",
    brand: "Riflessi",
    type: "Product Reel",
    alt: "A smoky glass globe lamp with a glowing filament bulb against a white wall.",
  },
  "RIFLESSI FUORISALONE 2025.mp4": {
    title: "Fuorisalone 2025",
    brand: "Riflessi",
    type: "Event Film",
    alt: "A dining table and chairs in a street-front showroom window as a tram passes outside.",
  },
  "RIFLESSI ILLUMINAZIONE.mp4": {
    title: "Illuminazione",
    brand: "Riflessi",
    type: "Making-Of Film",
    alt: "Hands assemble a brass lighting fixture with two glowing bulbs.",
  },
  "RIFLESSI MADE IN ITALY.mp4": {
    title: "Made in Italy",
    brand: "Riflessi",
    type: "Brand Film",
    alt: "Ring-shaped pendant lights hang in a showroom under the on-screen words “Lived in Italy.”",
  },
  "RIFLESSI STORE BRESCIA.mp4": {
    title: "Store Brescia",
    brand: "Riflessi",
    type: "Showroom Film",
    alt: "A Riflessi showroom with a dining table, white chairs, a red armchair, and round mirrors.",
  },
  "RIFLESSI 2024.mp4": {
    title: "Riflessi 2024",
    brand: "Riflessi",
    type: "Brand Film",
    alt: "A stone-top dining table with an X-shaped metal base and pots of ornamental grass.",
  },
};
