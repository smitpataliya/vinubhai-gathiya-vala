import { useEffect, useState } from 'react';
import {
  BestSellersSection,
  CtaBannerSection,
  TeaTimeBannerSection,
  TestimonialsSection,
} from '@/components/BestSellersAndEditorialSections';
import { CartDrawer } from '@/components/CartDrawer';
import { HeroSection } from '@/components/HeroSection';
import { ProductDiscoverySection } from '@/components/ProductDiscoverySection';
import { QuickViewModal } from '@/components/QuickViewModal';
import { SignatureShowcaseSection } from '@/components/SignatureShowcaseSection';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import {
  BrandStorySection,
  QualityFreshnessSection,
} from '@/components/StoryAndQualitySections';
import { WhatsAppOrderFab } from '@/components/WhatsAppOrderFab';
import { findProductById } from '@/data/farsanCatalog';
import {
  MAX_QUANTITY_PER_LINE,
  loadPersistedCartItems,
  persistCartItems,
} from '@/utils/cartStorage';
import { getUnitPriceInr } from '@/utils/pricing';
import type { CartItem, FarsanProduct, PacketWeight } from '@/types/farsan';

/**
 * Root application component coordinating unified shopping bag, localStorage persistence,
 * search query, 3D Quick View modal, and direct WhatsApp ordering to 8780749756.
 */
export function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadPersistedCartItems);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    persistCartItems(cartItems);
  }, [cartItems]);

  const totalCartCount = cartItems.reduce((runningSum, item) => runningSum + item.quantity, 0);
  const quickViewProduct = quickViewProductId ? findProductById(quickViewProductId) ?? null : null;

  /** Add a snack pouch at the chosen weight to the unified shopping bag and open the drawer. */
  function handleAddToCart(product: FarsanProduct, size: PacketWeight): void {
    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (cartItem) => cartItem.productId === product.id && cartItem.size === size
      );
      if (existingItem) {
        return previousItems.map((cartItem) =>
          cartItem.productId === product.id && cartItem.size === size
            ? { ...cartItem, quantity: Math.min(cartItem.quantity + 1, MAX_QUANTITY_PER_LINE) }
            : cartItem
        );
      }
      return [
        ...previousItems,
        {
          productId: product.id,
          title: product.title,
          size,
          quantity: 1,
          imageUrl: product.imageUrl,
          unitPriceInr: getUnitPriceInr(product, size),
        },
      ];
    });
    setIsCartOpen(true);
  }

  /** Increment or decrement item quantity, removing the line item when quantity reaches zero. */
  function handleUpdateQuantity(productId: string, size: PacketWeight, delta: number): void {
    setCartItems((previousItems) =>
      previousItems
        .map((cartItem) =>
          cartItem.productId === productId && cartItem.size === size
            ? {
                ...cartItem,
                quantity: Math.min(cartItem.quantity + delta, MAX_QUANTITY_PER_LINE),
              }
            : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0)
    );
  }

  /** Remove a specific product-weight entry from the shopping bag. */
  function handleRemoveItem(productId: string, size: PacketWeight): void {
    setCartItems((previousItems) =>
      previousItems.filter(
        (cartItem) => !(cartItem.productId === productId && cartItem.size === size)
      )
    );
  }

  /** Clear all items from the shopping bag. */
  function handleClearCart(): void {
    setCartItems([]);
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader
        totalCartCount={totalCartCount}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onQuickViewProduct={setQuickViewProductId}
      />

      <main className="flex-1">
        <HeroSection
          onQuickViewProduct={setQuickViewProductId}
          onAddToCart={handleAddToCart}
        />

        <ProductDiscoverySection
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onQuickViewProduct={setQuickViewProductId}
          onAddToCart={handleAddToCart}
        />

        <SignatureShowcaseSection onAddToCart={handleAddToCart} />

        <BrandStorySection />

        <QualityFreshnessSection />

        <BestSellersSection
          onAddToCart={handleAddToCart}
          onQuickViewProduct={setQuickViewProductId}
        />

        <TeaTimeBannerSection />

        <TestimonialsSection />

        <CtaBannerSection />
      </main>

      <SiteFooter />

      <WhatsAppOrderFab totalCartCount={totalCartCount} onOpenCart={() => setIsCartOpen(true)} />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProductId(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}

export default App;
