/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Layout } from './components/Layout.tsx';
import { ProductDetailsModal } from './components/ProductDetailsModal.tsx';
import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { HomePage } from './pages/HomePage.tsx';

const MenuPage = lazy(() =>
  import('./pages/MenuPage.tsx').then((m) => ({ default: m.MenuPage })),
);
const OffersPage = lazy(() =>
  import('./pages/OffersPage.tsx').then((m) => ({ default: m.OffersPage })),
);
const CartCheckoutPage = lazy(() =>
  import('./pages/CartCheckoutPage.tsx').then((m) => ({ default: m.CartCheckoutPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage })),
);
const PolicyPage = lazy(() =>
  import('./pages/PolicyPages.tsx').then((m) => ({ default: m.PolicyPage })),
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetailsPage.tsx').then((m) => ({ default: m.ProductDetailsPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage })),
);

function RouteFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="h-64 rounded-2xl bg-[#20201E]/5 animate-pulse" />
    </div>
  );
}

function AppRoutes() {
  const { currentPath } = useStore();
  const pathOnly = currentPath.split('?')[0];

  let page = <NotFoundPage />;
  if (pathOnly === '/' || pathOnly === '') {
    page = <HomePage />;
  } else if (pathOnly === '/menu') {
    page = <MenuPage />;
  } else if (pathOnly.startsWith('/product/')) {
    const productId = pathOnly.slice('/product/'.length);
    page = <ProductDetailsPage key={productId} productId={productId} />;
  } else if (pathOnly === '/offers') {
    page = <OffersPage />;
  } else if (pathOnly === '/cart') {
    page = <CartCheckoutPage />;
  } else if (pathOnly === '/about') {
    page = <AboutPage />;
  } else if (pathOnly === '/contact') {
    page = <ContactPage />;
  } else if (pathOnly === '/privacy') {
    page = <PolicyPage kind="privacy" />;
  } else if (pathOnly === '/terms') {
    page = <PolicyPage kind="terms" />;
  } else if (pathOnly === '/refund-policy') {
    page = <PolicyPage kind="refund" />;
  }

  return (
    <Layout>
      <Suspense fallback={<RouteFallback />}>{page}</Suspense>
      <ProductDetailsModal />
    </Layout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <StoreProvider>
            <AppRoutes />
          </StoreProvider>
        </MotionConfig>
      </LazyMotion>
    </ErrorBoundary>
  );
}
