import Footer from '../components/Footer.jsx';
import Navbar from '../components/Navbar.jsx';

export function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default MainLayout;
