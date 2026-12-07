import StudioVisitor from "@/components/StudioVisitor";

export default function Hero() {
  return (
    <section id="home" className="exhibition" aria-labelledby="academy-wordmark">
      <div className="exhibition-intro">
        <h1 id="academy-wordmark" aria-label="Global Academy of Artistry">GAA.</h1>
        <p>
          Global Academy of Artistry is a studio school for drawing, design,
          motion and digital art.
        </p>
      </div>

      <div className="exhibition-art" aria-hidden="true" />
      <StudioVisitor />
      <a href="#courses" className="exhibition-entry">
        <span>Exhibition<br />this way</span>
        <span className="direction-arrow" aria-hidden="true" />
      </a>
    </section>
  );
}
