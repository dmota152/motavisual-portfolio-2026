import { site } from '../content/site';

export default function Hero() {
  return (
    <section className="intro" aria-labelledby="intro-heading">
      <div>
        <div className="eyebrow">{site.eyebrow}</div>
        <h1 id="intro-heading">
          {site.headline}
          <br />
          <span>{site.headlineAccent}</span>
        </h1>
      </div>
      <div className="intro-right">
        <p>{site.tagline}</p>
        <div className="avail">
          <span className="dot" aria-hidden="true" />
          {site.availability}
        </div>
      </div>
    </section>
  );
}
