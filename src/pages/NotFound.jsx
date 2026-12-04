import { useRef } from 'react';
import { usePageReveal } from '../hooks/usePageReveal.js';
import { useSeo } from '../hooks/useSeo.js';
import Button from '../components/Button.jsx';
import { Line, SectionLabel } from '../components/Ui.jsx';

export default function NotFound() {
  const ref = useRef(null);
  useSeo('/404');
  usePageReveal(ref);
  return (
    <div className="page page--404" ref={ref}>
      <main id="main" tabIndex={-1} className="not-found">
        <SectionLabel data-hero-copy="">Error 404</SectionLabel>
        <h1 className="page-intro__title">
          <Line>This page</Line>
          <Line>
            <em className="serif">wandered off.</em>
          </Line>
        </h1>
        <div data-hero-copy="">
          <Button to="/">Back to the homepage</Button>
        </div>
      </main>
    </div>
  );
}
