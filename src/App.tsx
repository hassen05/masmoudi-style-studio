import { CartDrawer } from "@/components/cart-drawer";
import { SearchOverlay } from "@/components/search-overlay";
import { VariantQuickAddModal } from "@/components/variant-modal";

import AccountPage from "@/pages/account";
import AdminPage from "@/pages/admin";
import CheckoutPage from "@/pages/checkout";
import CollectionsPage from "@/pages/collections";
import HomePage from "@/pages/home";
import InfoPage from "@/pages/info";
import NotFoundPage from "@/pages/not-found";
import ProductPage from "@/pages/product";

import { SpaRouterProvider, useSpaRouter } from "@/lib/site-router";
import { StudioStoreProvider } from "@/lib/store";

function RoutedView() {
  const { route } = useSpaRouter();

  switch (route.name) {
    case "home":
      return <HomePage />;
    case "collections":
      return <CollectionsPage />;
    case "product":
      return <ProductPage productId={route.productId} />;
    case "account":
      return <AccountPage />;
    case "checkout":
      return <CheckoutPage />;
    case "info":
      return <InfoPage />;
    case "admin":
      return <AdminPage />;
    default:
      return <NotFoundPage />;
  }
}

export default function App() {
  return (
    <StudioStoreProvider>
      <SpaRouterProvider>
        <RoutedView />
        <CartDrawer />
        <SearchOverlay />
        <VariantQuickAddModal />
      </SpaRouterProvider>
    </StudioStoreProvider>
  );
}
