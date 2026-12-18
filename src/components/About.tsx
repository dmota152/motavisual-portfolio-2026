import { site } from '../content/site';

export default function About() {
  return (
    <section id="about" className="about">
      <div className="about-wrap">
        <div className="about-grid">
          <div className="about-copy">
            <h2 className="section-title">{site.about.heading}</h2>
            {site.about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <h3 className="clients-label">{site.about.clientsLabel}</h3>
            <div className="clients">
              {site.about.clients.map((client) => (
                <span key={client}>{client}</span>
              ))}
            </div>
          </div>
          <div className="stats">
            {site.about.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <b>{stat.value}</b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
