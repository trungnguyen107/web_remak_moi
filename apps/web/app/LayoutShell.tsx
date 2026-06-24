'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';
import AddToCartPopup from './components/cart/AddToCartPopup';
import AIChatAssistant from './components/ui/AIChatAssistant';
import ZaloWidget from './components/ui/ZaloWidget';
import CartSyncProvider from './components/CartSyncProvider';

interface Props {
  isAuthenticated: boolean;
  isAdmin: boolean;
  customerName: string | null;
  settings: Record<string, string>;
  headerProps: Record<string, any>;
  footerProps: Record<string, any>;
  children: React.ReactNode;
}

export default function LayoutShell({
  isAuthenticated,
  isAdmin,
  customerName,
  settings,
  headerProps,
  footerProps,
  children,
}: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isEditMode = searchParams?.get('edit') === 'true';
  const isAdminRoute = pathname?.startsWith('/admin') || isEditMode;

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        customerName={customerName}
        settings={settings}
        {...headerProps}
      />
      <CartSyncProvider isAuthenticated={isAuthenticated} />
      {children}
      <Footer settings={settings} {...footerProps} />
      <CartDrawer isAuthenticated={isAuthenticated} />
      <AddToCartPopup />
      <ZaloWidget />
      <AIChatAssistant />
    </>
  );
}
