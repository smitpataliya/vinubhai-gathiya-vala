import { useLanguage } from '@/i18n/languageContext';
import { ORDER_CONTACT } from '@/utils/whatsappOrder';

interface WhatsAppOrderFabProps {
  totalCartCount: number;
  onOpenCart: () => void;
}

/**
 * Floating WhatsApp Order action button anchored bottom-right for instant ordering
 * directly to 8780749756 (opens Checkout Bag when items are queued, or direct WhatsApp chat).
 */
export function WhatsAppOrderFab({ totalCartCount, onOpenCart }: WhatsAppOrderFabProps) {
  const { t } = useLanguage();
  if (totalCartCount > 0) {
    return (
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={t('fab.orderItemsAria', {
          count: totalCartCount,
          number: ORDER_CONTACT.rawNumber,
        })}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-success text-on-success font-label text-label-md uppercase tracking-wider shadow-[0_12px_28px_rgba(46,107,62,0.38)] hover:scale-[1.04] active:scale-[0.98] transition-transform"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          chat
        </span>
        <span>{t('fab.orderBag', { count: totalCartCount })}</span>
      </button>
    );
  }

  return (
    <a
      href={ORDER_CONTACT.whatsappBaseUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('fab.whatsappAria', { phone: ORDER_CONTACT.displayPhone })}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-success text-on-success font-label text-label-md uppercase tracking-wider shadow-[0_12px_28px_rgba(46,107,62,0.38)] hover:scale-[1.04] active:scale-[0.98] transition-transform"
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        chat
      </span>
      <span>{t('fab.whatsappOrder')}</span>
    </a>
  );
}
