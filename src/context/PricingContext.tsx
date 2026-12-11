import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_PRICING_CATALOG, type PricingCatalog } from '@/data/pricingData';
import { subscribePricingCatalog } from '@/lib/pricingService';

interface PricingContextValue {
  pricing: PricingCatalog;
  pricingLoaded: boolean;
}

const PricingContext = createContext<PricingContextValue>({
  pricing: DEFAULT_PRICING_CATALOG,
  pricingLoaded: false,
});

export function PricingProvider({ children }: { children: ReactNode }) {
  const [pricing, setPricing] = useState<PricingCatalog>(DEFAULT_PRICING_CATALOG);
  const [pricingLoaded, setPricingLoaded] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribePricingCatalog((next) => {
      setPricing(next);
      setPricingLoaded(true);
    });
    return () => unsubscribe();
  }, []);

  return (
    <PricingContext.Provider value={{ pricing, pricingLoaded }}>
      {children}
    </PricingContext.Provider>
  );
}

export function usePricing(): PricingCatalog {
  return useContext(PricingContext).pricing;
}

export function usePricingState(): PricingContextValue {
  return useContext(PricingContext);
}
