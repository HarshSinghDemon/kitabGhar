import { Suspense, lazy } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import AuthorDetailPage from '../pages/public/AuthorDetailPage.jsx';
import AuthorsPage from '../pages/public/AuthorsPage.jsx';
import BookDetailsPage from '../pages/public/BookDetailsPage.jsx';
import CategoriesPage from '../pages/public/CategoriesPage.jsx';
import ContactPage from '../pages/public/ContactPage.jsx';
import ExploreBooksPage from '../pages/public/ExploreBooksPage.jsx';
import FaqPage from '../pages/public/FaqPage.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import LibraryPage from '../pages/public/LibraryPage.jsx';
import PublisherDetailPage from '../pages/public/PublisherDetailPage.jsx';
import PublishersPage from '../pages/public/PublishersPage.jsx';

const SharedBookPage = lazy(() => import('../pages/public/SharedBookPage.jsx'));
const BookReaderPage = lazy(() => import('../pages/reader/BookReaderPage.jsx'));
const CustomerShell = lazy(() => import('../pages/customer/CustomerShell.jsx'));
const CustomerOverviewPage = lazy(() => import('../pages/customer/CustomerOverviewPage.jsx'));
const LibraryCollectionPage = lazy(() => import('../pages/customer/LibraryCollectionPage.jsx'));
const ReadingHistoryPage = lazy(() => import('../pages/customer/ReadingHistoryPage.jsx'));
const WishlistPage = lazy(() => import('../pages/customer/WishlistPage.jsx'));
const CartPage = lazy(() => import('../pages/customer/CartPage.jsx'));
const CheckoutPage = lazy(() => import('../pages/customer/CheckoutPage.jsx'));
const OrdersPage = lazy(() => import('../pages/customer/OrdersPage.jsx'));
const OrderDetailInvoicePage = lazy(() => import('../pages/customer/OrderDetailInvoicePage.jsx'));
const SubscriptionsPage = lazy(() => import('../pages/customer/SubscriptionsPage.jsx'));
const BookmarksPage = lazy(() => import('../pages/customer/BookmarksPage.jsx'));
const CustomerReviewsPage = lazy(() => import('../pages/customer/CustomerReviewsPage.jsx'));
const MemberLibraryPage = lazy(() => import('../pages/customer/MemberLibraryPage.jsx'));
const SupportTicketsPage = lazy(() => import('../pages/customer/SupportTicketsPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/customer/NotificationsPage.jsx'));
const ProfilePage = lazy(() => import('../pages/customer/ProfilePage.jsx'));
const AccountSettingsPage = lazy(() => import('../pages/customer/AccountSettingsPage.jsx'));
const LibraryDashboardPage = lazy(() => import('../pages/library/LibraryDashboardPage.jsx'));
const AuthorDashboardPage = lazy(() => import('../pages/author/AuthorDashboardPage.jsx'));
const PublisherDashboardPage = lazy(() => import('../pages/publisher/PublisherDashboardPage.jsx'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'));

function RouteLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center p-8 text-sm text-ink-muted dark:text-slate-400">
      Loading view...
    </div>
  );
}

function PublicWrapper() {
  return (
    <PublicLayout>
      <Outlet />
    </PublicLayout>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Public Bookstore & Auth Pages */}
        <Route element={<PublicWrapper />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/explore" element={<ExploreBooksPage />} />
          <Route path="/schedule" element={<ProtectedRoute><ReadingHistoryPage /></ProtectedRoute>} />
          <Route path="/bookmarks" element={<ProtectedRoute><BookmarksPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><AccountSettingsPage /></ProtectedRoute>} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/books/:idOrSlug" element={<BookDetailsPage />} />
          <Route path="/authors" element={<AuthorsPage />} />
          <Route path="/authors/:id" element={<AuthorDetailPage />} />
          <Route path="/publishers" element={<PublishersPage />} />
          <Route path="/publishers/:id" element={<PublisherDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route
            path="/subscriptions"
            element={
              <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
                <SubscriptionsPage />
              </div>
            }
          />
          <Route path="/shared/:token" element={<SharedBookPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Route>

        {/* Protected Customer Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <CustomerShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerOverviewPage />} />
          <Route path="library" element={<LibraryCollectionPage filter="all" heading="My Library" />} />
          <Route path="purchased" element={<LibraryCollectionPage filter="purchased" heading="Purchased Books" />} />
          <Route path="history" element={<ReadingHistoryPage />} />
          <Route path="bookmarks" element={<BookmarksPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailInvoicePage />} />
          <Route path="orders/:id/invoice" element={<OrderDetailInvoicePage invoiceMode />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          <Route path="reviews" element={<CustomerReviewsPage />} />
          <Route path="campus-library" element={<MemberLibraryPage />} />
          <Route path="support" element={<SupportTicketsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<AccountSettingsPage />} />
        </Route>

        {/* Protected Online eBook Reader */}
        <Route
          path="/reader/:ebookId"
          element={
            <ProtectedRoute>
              <BookReaderPage />
            </ProtectedRoute>
          }
        />
        <Route path="/read/:slug" element={<BookReaderPage />} />

        {/* Protected Institutional Library Operations Dashboard */}
        <Route
          path="/library-ops"
          element={
            <ProtectedRoute allowedRoles={['librarian', 'institutional_admin', 'admin']}>
              <LibraryDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Author Studio */}
        <Route
          path="/author-dashboard"
          element={
            <ProtectedRoute allowedRoles={['author', 'admin']}>
              <AuthorDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Publisher Portal */}
        <Route
          path="/publisher-dashboard"
          element={
            <ProtectedRoute allowedRoles={['publisher', 'admin']}>
              <PublisherDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Console */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <PublicLayout>
              <NotFoundPage />
            </PublicLayout>
          }
        />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
