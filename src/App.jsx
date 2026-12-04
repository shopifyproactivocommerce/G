import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { initSmoothScroll } from './lib/scroll.js';
import { TransitionProvider } from './components/PageTransition.jsx';
import Header from './components/Header.jsx';
import SocialRail from './components/SocialRail.jsx';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Contact from './pages/Contact.jsx';
import Reviews from './pages/Reviews.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    return initSmoothScroll();
  }, []);

  return (
    <TransitionProvider>
      <Header />
      <SocialRail />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TransitionProvider>
  );
}
