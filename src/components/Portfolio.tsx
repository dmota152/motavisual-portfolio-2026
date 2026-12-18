import { useEffect, useState } from 'react';
import { filterWork, workCategories, type WorkFilter, type WorkPiece } from '../content/work';

export default function Portfolio() {
  const [filter, setFilter] = useState<WorkFilter>('All');
  const [active, setActive] = useState<WorkPiece | null>(null);
  const pieces = filterWork(filter);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActive(null);
        return;
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const index = pieces.findIndex((piece) => piece.id === active.id);
      if (index < 0) return;
      const next =
        event.key === 'ArrowRight'
          ? pieces[(index + 1) % pieces.length]
          : pieces[(index - 1 + pieces.length) % pieces.length];
      setActive(next);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, pieces]);

  const showPiece = (direction: -1 | 1) => {
    if (!active) return;
    const index = pieces.findIndex((piece) => piece.id === active.id);
    if (index < 0) return;
    const next = pieces[(index + direction + pieces.length) % pieces.length];
    setActive(next);
  };

  return (
    <section id="work">
      <h2 className="sr-only">Selected work</h2>
      <div className="filters">
        <div className="chips" role="tablist" aria-label="Filter work">
          {workCategories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={filter === category}
              className={filter === category ? 'chip on' : 'chip'}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="work-grid">
        {pieces.map((piece, index) => (
          <button
            key={piece.id}
            type="button"
            className="card"
            onClick={() => setActive(piece)}
          >
            <div className="thumb">
              <img
                src={piece.src}
                srcSet={piece.srcSet}
                sizes="(max-width: 860px) 46vw, 22vw"
                alt={piece.title}
                width={piece.width}
                height={piece.height}
                loading={index < 8 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={index < 4 ? 'high' : 'auto'}
              />
            </div>
            <div className="cap">
              <span className="t">{piece.title}</span>
              <span className="c">{piece.category}</span>
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <button type="button" className="lightbox-close" aria-label="Close" onClick={() => setActive(null)}>
            ×
          </button>
          <button
            type="button"
            className="lightbox-nav prev"
            aria-label="Previous piece"
            onClick={(event) => {
              event.stopPropagation();
              showPiece(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lightbox-nav next"
            aria-label="Next piece"
            onClick={(event) => {
              event.stopPropagation();
              showPiece(1);
            }}
          >
            ›
          </button>
          <figure className="lightbox-figure" onClick={(event) => event.stopPropagation()}>
            <img src={active.src} alt={active.title} />
            <figcaption>
              <strong>{active.title}</strong>
              <span>{active.category}</span>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
