import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const AUTOPLAY_MS = 6500;

function ArrowIcon({ direction = 'right' }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={direction === 'left' ? { transform: 'rotate(180deg)' } : undefined}
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export default function HeroSlider({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef(null);
  const count = slides.length;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || reduced) return undefined;
    const timer = setTimeout(() => {
      setIndex((i) => ((i >= count ? 0 : i) + 1) % count);
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [index, paused, reduced, count]);

  const go = useCallback(
    (dir) => {
      if (count < 2) return;
      setIndex((i) => ((i >= count ? 0 : i) + dir + count) % count);
    },
    [count],
  );

  if (!count) return null;
  const current = index < count ? index : 0;
  const slide = slides[current];
  const position = String(current + 1).padStart(2, '0');
  const total = String(count).padStart(2, '0');

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };

  return (
    <section
      className="home-hero"
      aria-roledescription="carousel"
      aria-label="Top stories"
      onKeyDown={handleKeyDown}
    >
      <div className="container">
        <div
          className={`hero-slider${paused ? ' is-paused' : ''}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
          }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <article key={slide.id} className="hero-slide">
            <div className="hero-slide-copy">
              <span className="hero-kicker">
                <span className="hero-kicker-dot" aria-hidden="true" />
                {slide.kicker}
                {slide.dateLabel && (
                  <span className="hero-kicker-date">{slide.dateLabel}</span>
                )}
              </span>

              <h1 className="hero-slide-title">
                <Link to={`/posts/${slide.slug}`}>{slide.title}</Link>
              </h1>

              {slide.summary && <p className="hero-slide-summary">{slide.summary}</p>}

              <div className="hero-slide-actions">
                <Link to={`/posts/${slide.slug}`} className="hero-cta">
                  Read story <ArrowIcon />
                </Link>
                {count > 1 && (
                  <span className="hero-slide-count" aria-hidden="true">
                    {position} <span>/ {total}</span>
                  </span>
                )}
              </div>
            </div>

            <Link
              to={`/posts/${slide.slug}`}
              className="hero-slide-media"
              tabIndex={-1}
              aria-hidden="true"
            >
              <img
                src={slide.image}
                alt=""
                loading="eager"
                fetchPriority={current === 0 ? 'high' : 'auto'}
                decoding="async"
              />
            </Link>
          </article>

          {count > 1 && (
            <div className="hero-controls">
              <div className="hero-dots" role="group" aria-label="Choose a story">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`hero-dot${i === current ? ' is-active' : ''}`}
                    aria-label={`Show story ${i + 1} of ${count}: ${s.title}`}
                    aria-current={i === current ? 'true' : undefined}
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>

              <div className="hero-nav">
                <button
                  type="button"
                  className="hero-arrow"
                  onClick={() => go(-1)}
                  aria-label="Previous story"
                >
                  <ArrowIcon direction="left" />
                </button>
                <button
                  type="button"
                  className="hero-arrow"
                  onClick={() => go(1)}
                  aria-label="Next story"
                >
                  <ArrowIcon />
                </button>
              </div>
            </div>
          )}

          {count > 1 && (
            <div className="hero-progress" aria-hidden="true">
              <span
                key={current}
                style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
