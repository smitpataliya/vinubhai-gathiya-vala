import { EDITORIAL_IMAGES, QUALITY_PILLARS } from '@/data/farsanCatalog';

/**
 * Brand Story section: renders stacked full-bleed mobile storytelling on <md
 * and a 12-column editorial split with dual preparation photos on tablet and desktop.
 */
export function BrandStorySection() {
  return (
    <section
      id="brand-story"
      className="py-section-sm md:py-section-lg bg-surface md:bg-surface-container-low border-b border-outline-variant"
    >
      {/* Mobile Brand Story */}
      <div className="md:hidden">
        <div className="px-gutter-md flex flex-col gap-gutter-md">
          <span className="font-gujarati text-gujarati-accent text-primary">
            પરંપરાનો સ્વાદ • જામનગર
          </span>
          <h2 className="font-display text-display-lg-mobile text-on-surface uppercase text-balance">
            ROOTED IN JAMNAGAR. LOVED EVERYWHERE.
          </h2>
        </div>
        <div className="mt-gutter-md mb-gutter-md">
          <img
            src={EDITORIAL_IMAGES.storyPreparation}
            alt="Traditional Gujarati farsan preparation in Jamnagar"
            className="w-full h-56 object-cover"
          />
        </div>
        <div className="px-gutter-md">
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Every bite carries the familiar flavours of Jamnagar. Discover the love of traditional
            Gujarati farsan and the joy of sharing delicious snacks with family and friends.
          </p>
        </div>
      </div>

      {/* Tablet & Desktop Brand Story */}
      <div className="hidden md:grid max-w-[1280px] mx-auto px-page-margin grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <span className="font-gujarati text-gujarati-accent text-primary">
            પરંપરાનો સ્વાદ • જામનગર
          </span>
          <h2 className="font-display text-display-lg text-on-surface uppercase text-balance">
            ROOTED IN TRADITION. MADE FOR EVERY GENERATION.
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            Every bite carries the familiar flavours of Gujarat. Discover the love of traditional
            farsan and the joy of sharing delicious snacks with family and friends.
          </p>
          <div className="pt-gutter-sm">
            <a
              href="#explore-farsan"
              className="inline-flex items-center gap-gutter-sm font-label text-label-lg uppercase text-primary hover:underline"
            >
              <span>Discover Our Varieties</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-12 gap-gutter-md items-end">
          <div className="col-span-7 rounded-xl overflow-hidden border border-outline-variant shadow-[0_14px_32px_rgba(53,35,28,0.08)]">
            <img
              src={EDITORIAL_IMAGES.storyPreparation}
              alt="Traditional Gujarati farsan preparation with brass strainer and spices"
              className="w-full h-80 object-cover"
            />
          </div>
          <div className="col-span-5 rounded-xl overflow-hidden border border-outline-variant shadow-[0_14px_32px_rgba(53,35,28,0.08)]">
            <img
              src={EDITORIAL_IMAGES.crispyGathiyaCloseup}
              alt="Close-up of crispy golden Gujarati gathiya on brass plate"
              className="w-full h-64 object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Quality and Freshness section showcasing the three editorial pillars of Jamnagar farsan craft.
 */
export function QualityFreshnessSection() {
  return (
    <section
      id="quality-freshness"
      className="py-section-sm md:py-section-lg bg-surface-container-low md:bg-surface border-b border-outline-variant"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin">
        <div className="md:text-center max-w-2xl md:mx-auto mb-gutter-md md:mb-gutter-xl">
          <h2 className="font-display text-display-md-mobile md:text-display-lg text-on-surface uppercase mb-gutter-sm">
            GOOD TASTE. GREAT MOMENTS.
          </h2>
        </div>

        {/* Mobile stacked icon cards */}
        <div className="md:hidden flex flex-col gap-gutter-sm">
          {QUALITY_PILLARS.map((pillarItem) => {
            const mobileTitle =
              'mobileTitle' in pillarItem ? pillarItem.mobileTitle : pillarItem.title;
            return (
              <article
                key={pillarItem.number}
                className="bg-surface border border-outline-variant rounded-lg p-gutter-md flex items-start gap-gutter-md"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-tertiary-container text-primary shrink-0">
                  <span className="material-symbols-outlined">{pillarItem.icon}</span>
                </span>
                <div>
                  <h3 className="font-headline text-title-lg text-on-surface">{mobileTitle}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {pillarItem.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Tablet & Desktop 3-column numbered cards */}
        <div className="hidden md:grid grid-cols-3 gap-gutter-lg items-stretch">
          {QUALITY_PILLARS.map((pillarItem) => {
            const desktopTitle =
              'desktopTitle' in pillarItem ? pillarItem.desktopTitle : pillarItem.title;
            return (
              <article
                key={pillarItem.number}
                className="bg-surface-container-low border border-outline-variant rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md shadow-[0_10px_28px_rgba(53,35,28,0.05)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-headline-lg text-primary">
                    {pillarItem.number}
                  </span>
                  <span className="material-symbols-outlined text-primary text-[28px]">
                    {pillarItem.icon}
                  </span>
                </div>
                <h3 className="font-headline text-headline-md text-on-surface">{desktopTitle}</h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {pillarItem.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
