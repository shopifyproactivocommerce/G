import { useRef } from 'react';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import Footer from '../components/Footer.jsx';
import Story from '../sections/home/Story.jsx';
import Approach from '../sections/home/Approach.jsx';
import VideoReviews from '../sections/home/VideoReviews.jsx';
import Recognition from '../sections/home/Recognition.jsx';

export default function Home() {
  const ref = useRef(null);
  useSeo('/');
  usePageReveal(ref);
  return (
    <div className="page page--home" ref={ref}>
      <main id="main" tabIndex={-1}>
        {/* Story contains the hero (they share one sticky stage on desktop). */}
        <Story />
        <Approach />
        <VideoReviews />
        <Recognition />
      </main>
      <Footer />
    </div>
  );
}
