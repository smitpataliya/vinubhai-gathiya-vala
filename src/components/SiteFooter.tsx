import { BRAND_INFO } from '@/data/farsanCatalog';
import { useLanguage } from '@/i18n/languageContext';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';

/**
 * Deep Maroon heritage footer adapting cleanly between compact mobile 2-column layout
 * and 4-column desktop navigation/support layout with direct 8780749756 order & call links.
 */
export function SiteFooter() {
  const { language, t } = useLanguage();
  return (
    <footer
      id="contact-footer"
      className="bg-primary text-on-primary px-gutter-md md:px-0 py-section-sm md:pt-section-lg md:pb-gutter-xl"
    >
      <div className="max-w-[1280px] mx-auto md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg md:gap-gutter-xl pb-gutter-lg md:pb-section-sm border-b border-on-primary/20">
          <div className="flex flex-col gap-1 md:gap-gutter-sm">
            <span className="font-headline text-headline-md text-on-primary">
              {t('brand.name')}
            </span>
            {language === 'en' && (
              <span className="font-gujarati text-body-sm md:text-body-md text-tertiary">
                {BRAND_INFO.gujaratiName}
              </span>
            )}
            <p className="font-body text-body-sm text-on-primary/80 mt-1 md:mt-0">
              {t('brand.address')}
            </p>
          </div>

          <div className="grid grid-cols-2 md:contents gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md md:text-label-lg uppercase tracking-wider text-tertiary">
                {t('footer.navigation')}
              </h3>
              <ul className="flex flex-col gap-1.5 md:gap-gutter-xs font-body text-body-sm text-on-primary/85">
                <li>
                  <a href="#hero" className="hover:text-tertiary">
                    {t('nav.home')}
                  </a>
                </li>
                <li>
                  <a href="#explore-farsan" className="hover:text-tertiary">
                    {t('nav.products')}
                  </a>
                </li>
                <li>
                  <a href="#brand-story" className="hover:text-tertiary">
                    {t('nav.story')}
                  </a>
                </li>
                <li className="md:hidden">
                  <a href="#quality-freshness" className="hover:text-tertiary">
                    {t('footer.quality')}
                  </a>
                </li>
                <li className="hidden md:block">
                  <a href="#contact-footer" className="hover:text-tertiary">
                    {t('footer.contactUs')}
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:hidden flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md uppercase text-tertiary">
                {t('footer.directOrders')}
              </h3>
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
                    {t('footer.orderOnWhatsApp')}
                  </a>
                </li>
                <li>{t('footer.cityShort')}</li>
              </ul>
            </div>

            <div className="hidden md:flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-lg uppercase tracking-wider text-tertiary">
                {t('footer.hotline')}
              </h3>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-primary/85">
                <li>
                  <a href={ORDER_CONTACT.telHref} className="hover:text-tertiary font-semibold">
                    {t('footer.call', { phone: ORDER_CONTACT.displayPhone })}
                  </a>
                </li>
                <li>
                  <a
                    href={ORDER_CONTACT.whatsappBaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-tertiary"
                  >
                    {t('footer.whatsappOrders', { number: ORDER_CONTACT.rawNumber })}
                  </a>
                </li>
                <li>
                  <a href="#explore-farsan" className="hover:text-tertiary">
                    {t('footer.exploreFresh')}
                  </a>
                </li>
                <li>
                  <a href="#signature-showcase" className="hover:text-tertiary">
                    {t('footer.showcase')}
                  </a>
                </li>
                <li>
                  <a href="#best-sellers" className="hover:text-tertiary">
                    {t('footer.favourites')}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-center md:items-start gap-gutter-md md:gap-gutter-sm">
            <h3 className="hidden md:block font-label text-label-lg uppercase tracking-wider text-tertiary">
              {t('footer.connect')}
            </h3>
            <ul className="flex flex-row md:flex-col gap-gutter-md md:gap-gutter-xs font-label md:font-body text-label-md md:text-body-sm text-tertiary md:text-on-primary/85">
              <li>
                <a
                  href={ORDER_CONTACT.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-tertiary font-semibold"
                >
                  {t('footer.whatsappShort', { number: ORDER_CONTACT.rawNumber })}
                </a>
              </li>
              <li>
                <a href={ORDER_CONTACT.telHref} className="hover:text-tertiary">
                  {t('footer.callStore')}
                </a>
              </li>
              <li>
                <a href="#explore-farsan" className="hover:text-tertiary">
                  {t('footer.orderFarsan')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-gutter-md md:pt-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm font-body text-body-sm text-on-primary/70 md:text-on-primary/75">
          <p>{t('footer.rights', { name: t('brand.name') })}</p>
          <p className="hidden sm:block">
            {t('footer.tagline', {
              region: t('brand.cityRegion'),
              phone: ORDER_CONTACT.displayPhone,
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}
