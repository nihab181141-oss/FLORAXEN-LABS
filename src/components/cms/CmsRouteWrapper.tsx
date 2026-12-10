import { lazy, Suspense, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Seo from '@/components/Seo';
import { useCms } from '@/context/CmsContext';
import { normalizeSlug } from '@/lib/sanitize';

const CmsRenderView = lazy(() => import('./CmsRenderView'));

interface CmsRouteWrapperProps {
  slug?: string;
  fallback: ReactNode;
}

export default function CmsRouteWrapper({ slug, fallback }: CmsRouteWrapperProps) {
  const location = useLocation();
  const { publishedPagesBySlug, globalSettings } = useCms();

  const targetSlug = normalizeSlug(slug || location.pathname);
  const cmsPage = publishedPagesBySlug[targetSlug];

  if (!cmsPage || !cmsPage.publishedData) {
    return <>{fallback}</>;
  }

  return (
    <>
      <Seo
        title={cmsPage.seo?.title || `${cmsPage.title} | ${globalSettings.seoDefaults.siteName}`}
        description={cmsPage.seo?.description || globalSettings.seoDefaults.defaultDescription}
        path={cmsPage.slug}
        image={cmsPage.seo?.ogImage}
        noindex={cmsPage.seo?.robots === 'noindex, nofollow'}
      />
      <Suspense fallback={fallback}>
        <CmsRenderView data={cmsPage.publishedData} />
      </Suspense>
    </>
  );
}
