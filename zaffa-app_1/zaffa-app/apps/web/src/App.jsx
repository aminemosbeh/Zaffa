import { Routes, Route } from 'react-router-dom';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Protected from './components/Protected.jsx';
import Home from './pages/public/Home.jsx';
import Search from './pages/public/Search.jsx';
import VendorProfile from './pages/public/VendorProfile.jsx';
import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';
import CoupleSpace from './pages/couple/Dashboard.jsx';
import VendorSpace from './pages/vendor/Dashboard.jsx';
import AdminSpace from './pages/admin/Dashboard.jsx';

export default function App() {
  return (
    <>
      <Nav />
      <main style={{ minHeight: '70vh' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recherche" element={<Search />} />
          <Route path="/prestataire/:id" element={<VendorProfile />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<Register />} />
          <Route path="/espace" element={<Protected role="COUPLE"><CoupleSpace /></Protected>} />
          <Route path="/pro" element={<Protected role="VENDOR"><VendorSpace /></Protected>} />
          <Route path="/admin" element={<Protected role="ADMIN"><AdminSpace /></Protected>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
