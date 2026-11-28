import { BRAND_INFO } from '@/data/farsanCatalog';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';

/**
 * Deep Maroon heritage footer adapting cleanly between compact mobile 2-column layout
 * and 4-column desktop navigation/support layout with direct 8780749756 order & call links.
 */
export function SiteFooter() {
  return (
    <footer
      id="contact-footer"
      className="bg-primary text-on-primary px-gutter-md md:px-0 py-section-sm md:pt-section-lg md:pb-gutter-xl"
    >
      <div className="max-w-[1280px] mx-auto md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg md:gap-gutter-xl pb-gutter-lg md:pb-section-sm border-b border-on-primary/20">
          <div className="flex flex-col gap-1 md:gap-gutter-sm">
            <span className="font-headline text-headline-md text-on-primary">
              {BRAND_INFO.englishName}
            </span>
            <span className="font-gujarati text-body-sm md:text-body-md text-tertiary">
              {BRAND_INFO.gujaratiName}
            </span>
            <p className="font-body text-body-sm text-on-primary/80 mt-1 md:mt-0">
              {BRAND_INFO.shopAddress}
            </p>
          </div>

          <div className="grid grid-cols-2 md:contents gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md md:text-label-lg uppercase tracking-wider text-tertiary">
                Navigation
              </h3>
              <ul className="flex flex-col gap-1.5 md:gap-gutter-xs font-body text-body-sm text-on-primary/85">
                <li>
                  <a href="#hero" className="hover:text-tertiary">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#explore-farsan" className="hover:text-tertiary">
                    Our Products
                  </a>
                </li>
                <li>
                  <a href="#brand-story" className="hover:text-tertiary">
                    Our Story
                  </a>
                </li>
                <li className="md:hidden">
                  <a href="#quality-freshness" className="hover:text-tertiary">
                    Quality
                  </a>
                </li>
                <li className="hidden md:block">
                  <a href="#contact-footer" className="hover:text-tertiary">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:hidden flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md uppercase text-tertiary">Direct Orders</h3>
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-primary/85">
                <li>
                  <a href={ORDER_CONTACT.telHref} className="hover:text-tertiary font-semibold">
                    {ORDER_CONTACT.displayPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={ORDER_CONTACT.whatsappBaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-tertiary"
                  >
                    Order on WhatsApp
                  </a>
                </li>
                <li>Jamnagar, Gujarat</li>
              </ul>
            </div>

            <div className="hidden md:flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-lg uppercase tracking-wider text-tertiary">
                Direct Order Hotline
              </h3>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-primary/85">
                <li>
                  <a href={ORDER_CONTACT.telHref} className="hover:text-tertiary font-semibold">
                    Call: {ORDER_CONTACT.displayPhone}
                  </a>
                </li>
                <li>
                  <a
                    href={ORDER_CONTACT.whatsappBaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-tertiary"
                  >
                    WhatsApp Orders: {ORDER_CONTACT.rawNumber}
                  </a>
                </li>
                <li>
                  <a href="#explore-farsan" className="hover:text-tertiary">
                    Explore Fresh Varieties
                  </a>
                </li>
                <li>
                  <a href="#signature-showcase" className="hover:text-tertiary">
                    3D Pouch Showcase
                  </a>
                </li>
                <li>
                  <a href="#best-sellers" className="hover:text-tertiary">
                    Crowd Favourites
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-center md:items-start gap-gutter-md md:gap-gutter-sm">
            <h3 className="hidden md:block font-label text-label-lg uppercase tracking-wider text-tertiary">
              Connect
            </h3>
            <ul className="flex flex-row md:flex-col gap-gutter-md md:gap-gutter-xs font-label md:font-body text-label-md md:text-body-sm text-tertiary md:text-on-primary/85">
              <li>
                <a
                  href={ORDER_CONTACT.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-tertiary font-semibold"
                >
                  WhatsApp ({ORDER_CONTACT.rawNumber})
                </a>
              </li>
              <li>
                <a href={ORDER_CONTACT.telHref} className="hover:text-tertiary">
                  Call Store
                </a>
              </li>
              <li>
                <a href="#explore-farsan" className="hover:text-tertiary">
                  Order Farsan
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-gutter-md md:pt-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm font-body text-body-sm text-on-primary/70 md:text-on-primary/75">
          <p>© {BRAND_INFO.englishName}. All rights reserved.</p>
          <p className="hidden sm:block">
            Authentic Gujarati Farsan • {BRAND_INFO.cityRegion} • Order: {ORDER_CONTACT.displayPhone}
          </p>
        </div>
      </div>
    </footer>
  );
}
