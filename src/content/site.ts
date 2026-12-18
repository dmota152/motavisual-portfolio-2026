/**
 * Site copy. Header, hero, about, and contact all read from here
 * so wording can be edited in one place.
 */
export const site = {
  name: 'Danny Mota',
  lockup: 'DANNY MOTA',
  brand: 'Motavisual',
  documentTitle: 'Danny Mota — Apparel & Licensing Graphic Designer',
  description:
    'Vintage-inspired apparel graphics for music, fashion and culture brands. Danny Mota is a senior apparel and licensing graphic designer open to contract and full-time roles.',
  url: 'https://motavisual.com/',
  eyebrow: 'Apparel · Licensing · Brand Graphics',
  headline: 'Apparel & licensing',
  headlineAccent: 'graphic designer',
  tagline: 'Vintage-inspired apparel graphics for music, fashion and culture brands.',
  availability: 'Open to contract & full-time roles',
  resume: {
    label: 'Resume',
    href: 'https://www.linkedin.com/in/danny-mota/',
  },
  nav: {
    work: 'Work',
    about: 'About',
    contact: 'Contact',
  },
  about: {
    heading: 'About',
    paragraphs: [
      'An apparel and licensing graphic designer turning vintage-inspired ideas into graphics for music, fashion, and culture brands. With over two decades of experience working with influential artists and brands, the work is built to read clearly on a shirt, a poster, or a package.',
      'From licensed band graphics to logos, posters, and campaign art, the portfolio lives at the intersection of apparel, illustration, and culture.',
      'Every piece is drawn to hold up at a glance — and to still feel considered when you look closer.',
    ],
    clientsLabel: 'Worked with',
    clients: [
      'Major Music Labels',
      'Global Fashion Brands',
      'Political Organizations',
      'Fortune 500 Companies',
      'Entertainment Media',
      'Tech Startups',
    ],
    stats: [
      { value: '20+', label: 'Years Experience' },
      { value: '30+', label: 'High-Profile Organizations' },
      { value: '100+', label: 'Successful Campaigns' },
      { value: '30+', label: 'Viral Moments Created' },
    ],
  },
  contact: {
    heading: "Let's Create",
    lede: 'Open to contract and full-time roles.',
    email: 'dmota152@gmail.com',
    emailLabel: 'Get in touch',
    socials: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/danny-mota/' },
      { label: 'Instagram', href: 'https://www.instagram.com/dannymota152' },
    ],
    copyright: '© 2026 Motavisual. All rights reserved.',
  },
} as const;
