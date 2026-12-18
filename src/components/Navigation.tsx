import { useEffect, useState } from 'react';
import Mark from './Mark';
import { site } from '../content/site';

const sections = ['work', 'about', 'contact'] as const;

export default function Navigation() {
  const [active, setActive] = useState<(typeof sections)[number]>('work');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const marker = window.scrollY + 96;
      let current: (typeof sections)[number] = 'work';
      for (const id of sections) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= marker) current = id;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 860) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-bar">
        <a className="brand" href="#top" onClick={closeMenu}>
          <Mark />
          <span className="name">{site.lockup}</span>
          <span className="sep" />
          <span className="sub">{site.brand}</span>
        </a>
        <nav className="nav" aria-label="Primary">
          <a className={`lnk${active === 'work' ? ' active' : ''}`} href="#work" onClick={closeMenu}>
            {site.nav.work}
          </a>
          <a className={`lnk${active === 'about' ? ' active' : ''}`} href="#about" onClick={closeMenu}>
            {site.nav.about}
          </a>
          <a className="btn-resume" href={site.resume.href} target="_blank" rel="noreferrer">
            {site.resume.label} <span aria-hidden="true">↓</span>
          </a>
          <a
            className={`lnk${active === 'contact' ? ' active' : ''}`}
            href="#contact"
            onClick={closeMenu}
          >
            {site.nav.contact}
          </a>
          <button
            type="button"
            className={`menu-btn${menuOpen ? ' open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <i />
            <i />
            <i />
          </button>
        </nav>
      </div>
      <div id="mobile-menu" className="mobile-menu" hidden={!menuOpen}>
        <a className={active === 'work' ? 'active' : undefined} href="#work" onClick={closeMenu}>
          {site.nav.work}
        </a>
        <a className={active === 'about' ? 'active' : undefined} href="#about" onClick={closeMenu}>
          {site.nav.about}
        </a>
        <a href="#contact" onClick={closeMenu}>
          {site.nav.contact}
        </a>
      </div>
    </header>
  );
}
