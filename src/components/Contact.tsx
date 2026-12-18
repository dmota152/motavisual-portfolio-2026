import { site } from '../content/site';

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-wrap">
        <h2 className="section-title">{site.contact.heading}</h2>
        <p className="lede">{site.contact.lede}</p>
        <a className="email-btn" href={`mailto:${site.contact.email}`}>
          {site.contact.emailLabel}
        </a>
        <div className="socials">
          {site.contact.socials.map((social) => (
            <a key={social.label} href={social.href} target="_blank" rel="noreferrer">
              {social.label}
            </a>
          ))}
        </div>
        <p className="copyright">{site.contact.copyright}</p>
      </div>
    </section>
  );
}
