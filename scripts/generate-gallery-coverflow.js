/* Generate the homepage gallery from the portfolio's curated category media. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { readImageSize } = require("./lib/image-size");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const data = {};
const context = vm.createContext({ window: data });
for (const file of ["gallery-categories-data", "home-previews", "publication-manifest", "reel-manifest"]) {
  vm.runInContext(read(`js/${file}.js`), context, { filename: file });
}

const en = JSON.parse(read("data/locales/en.json"));
const publication = data.PUBLICATION_MANIFEST.find(({ file }) => file === "porta-mobili-brand-deck-web.pdf");
const previewFor = (id, stem) => data.HOME_GALLERY_PREVIEWS[id]?.find((src) => path.basename(src, ".webp").replace(/-[^-]+$/, "") === stem);
const clipFor = (poster) => {
  if (!poster) return "";
  const reel = data.REEL_MANIFEST.find((entry) => entry.poster === poster);
  if (!reel?.preview) return "";
  const clip = `assets/videos/short-form-reels/${reel.preview}`;
  return fs.existsSync(path.join(root, clip)) ? encodeURI(clip) : "";
};

const artwork = {
  "editorial-layout": {
    src: publication?.cover && `assets/documents/editorial-layout/${publication.cover}`,
    alt: "Porta Mobili brand deck cover with a close-up of a sculpted wooden chair.",
    samples: [
      ["porta-mobili-brand-deck-web-page-02", "An interior page of the Porta Mobili brand deck."],
      ["hooga-living-room-collection-2026-web-page-02", "An interior page of the Hooga Living Room Collection catalogue."],
    ],
  },
  "social-media-campaigns": {
    src: previewFor("social-media-campaigns", "hms5"),
    alt: "Hooga Quiet Comfort campaign visual with a lounge chair in a sunlit field.",
    samples: [
      ["1-feather-recliner-v2", "A campaign visual for the Feather Recliner."],
      ["marw33-1", "Overhead campaign visual of a woman reading on a Mooni mattress."],
    ],
  },
  "print-brand-collateral": {
    src: previewFor("print-brand-collateral", "1-2"),
    alt: "Dunlopillo Wake Up Refreshed campaign shown on two outdoor billboards.",
    samples: [
      ["mockup-edsa-wall-mural", "An outdoor wall mural shown in an EDSA placement mockup."],
      ["34-2", "Etro Home Interiors print advertisement and matching delivery-truck wrap."],
    ],
  },
  "commercial-lifestyle-photography": {
    src: previewFor("commercial-lifestyle-photography", "dscf7388-hdr"),
    alt: "A warmly lit home photographed from the garden at dusk.",
    samples: [
      ["bw-2025-02", "Lifestyle photograph of a model posed on a sculpted sofa."],
      ["enea-velvet-nubola-techwall-2025", "Interior photograph of a dining room and shelving system."],
    ],
  },
  "short-form-video-reels": {
    src: previewFor("short-form-video-reels", "0904-9"),
    poster: "0904 9.jpg",
    alt: "Reel poster with a presenter in a white shirt inside a bright showroom.",
    samples: [
      ["mooni-july-1", "Hands holding a Mooni mattress campaign poster.", "MOONI JULY 1.jpg"],
      ["etro-living-lore", "An Etro Living Lore reel poster with a patterned living room.", "ETRO LIVING LORE.jpg"],
    ],
  },
};

const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const categories = data.GALLERY_CATEGORIES.map(({ id, number, title }) => {
  const { src, alt, poster, samples } = artwork[id];
  const href = `pages/${id}.html`;
  if (!src || !fs.existsSync(path.join(root, href))) throw new Error(`Missing cover or category route for ${id}`);
  const size = readImageSize(fs.readFileSync(path.join(root, src)), path.extname(src));
  if (!size) throw new Error(`Missing cover dimensions for ${src}`);
  const previews = samples.map(([stem, description, samplePoster]) => {
    const preview = previewFor(id, stem);
    if (!preview || !fs.existsSync(path.join(root, preview))) throw new Error(`Missing preview ${stem} for ${id}`);
    return { src: preview, alt: description, clip: clipFor(samplePoster) };
  });
  return {
    id, number, title, src, alt, href, previews, clip: clipFor(poster), ...size,
    description: en[`category.${id}.short`],
  };
});

const reelHost = (clip) => clip
  ? `<div class="gallery-coverflow-reel" data-preview-video="${escape(clip)}" aria-hidden="true"></div>`
  : "";

const cards = categories.map(({ src, alt, width, height, number, id, href, previews, clip }) => {
  const avif = src.replace(/\.webp$/, ".avif");
  const source = src !== avif && fs.existsSync(path.join(root, avif)) ? `<source srcset="${avif}" type="image/avif" />` : "";
  const media = previews.map((frame) => `              <div class="gallery-coverflow-frame" aria-hidden="true"><img data-src="${escape(frame.src)}" alt="${escape(frame.alt)}" decoding="async" />${reelHost(frame.clip)}</div>`).join("\n");
  return `          <div class="gallery-coverflow-card" data-category="${id}">
            <div class="gallery-coverflow-visuals">
              <div class="gallery-coverflow-frame gallery-coverflow-cover is-visible is-front"><picture>${source}<img src="${src}" width="${width}" height="${height}" alt="${escape(alt)}" loading="lazy" decoding="async" draggable="false" /></picture>${reelHost(clip)}</div>
${media}
            </div>
            <button type="button" class="gallery-coverflow-card-hit gallery-coverflow-card-select" aria-labelledby="gallery-category-${number}" tabindex="-1" hidden></button>
            <a class="gallery-coverflow-card-hit gallery-coverflow-card-open" href="${href}" aria-labelledby="gallery-explore-${number} gallery-category-${number}" draggable="false" hidden></a>
          </div>`;
}).join("\n");

const captions = categories.map(({ id, number, title, description, href }) => `          <div class="gallery-coverflow-caption">
            <h3 id="gallery-category-${number}" data-i18n="category.${id}.title">${escape(title)}</h3>
            <p data-i18n="category.${id}.short">${escape(description)}</p>
            <a class="gallery-coverflow-explore" id="gallery-explore-${number}" href="${href}" aria-describedby="gallery-category-${number}" data-i18n="gallery.exploreCategory">${escape(en["gallery.exploreCategory"])}</a>
          </div>`).join("\n");

const pagination = categories.map(({ title, number, id }, index) => `            <button type="button" class="gallery-coverflow-dot" aria-label="${index + 1} of ${categories.length}: ${escape(title)}" aria-controls="gallery-stage gallery-caption" data-i18n-attr="aria-label:featured.slideLabel" data-i18n-vars='{"index":${index + 1},"total":${categories.length},"title":"@category.${id}.title"}'${number === "01" ? ' aria-current="true"' : ""}></button>`).join("\n");

const block = `<!-- GALLERY COVERFLOW START -->
      <div class="gallery-coverflow" role="group" aria-roledescription="carousel" aria-label="Project Gallery categories" data-i18n-attr="aria-label:dockNav.label;aria-roledescription:a11y.carousel">
        <div class="gallery-coverflow-stage" id="gallery-stage">
${cards}
        </div>
        <div class="gallery-coverflow-controls" hidden>
          <button type="button" class="gallery-coverflow-arrow" data-gallery-step="-1" aria-label="Previous Category" aria-controls="gallery-stage gallery-caption" data-i18n-attr="aria-label:dockNav.prev"><span aria-hidden="true"></span></button>
          <div class="gallery-coverflow-dots" role="group" aria-label="Project Gallery categories" data-i18n-attr="aria-label:dockNav.label">
${pagination}
          </div>
          <button type="button" class="gallery-coverflow-arrow" data-gallery-step="1" aria-label="Next Category" aria-controls="gallery-stage gallery-caption" data-i18n-attr="aria-label:dockNav.next"><span aria-hidden="true"></span></button>
        </div>
        <div class="gallery-coverflow-captions" id="gallery-caption">
${captions}
        </div>
        <p class="gallery-coverflow-status" role="status"></p>
      </div>
      <!-- GALLERY COVERFLOW END -->`;

const indexPath = path.join(root, "index.html");
const html = read("index.html");
const markers = /<!-- GALLERY COVERFLOW START -->[\s\S]*?<!-- GALLERY COVERFLOW END -->/;
if (!markers.test(html)) throw new Error("Missing gallery coverflow markers");
const lineEnding = html.includes("\r\n") ? "\r\n" : "\n";
const output = html.replace(markers, () => block.replace(/\n/g, lineEnding));
if (output !== html) fs.writeFileSync(indexPath, output);
console.log(`[gallery-coverflow] Verified covers, previews and routes for ${categories.length} categories`);
