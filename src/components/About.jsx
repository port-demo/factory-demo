export default function About() {
  return (
    <section className="about">
      <div className="section-head">
        <h2>About Port Shop</h2>
      </div>
      <p className="about-note">Placeholder content: real copy to be provided.</p>
      <article className="ds-card about-section">
        <h3>Company history</h3>
        <p>
          Port Shop started as a small team with a simple idea: make everyday shopping clear and
          friendly. We began with a handful of products and have grown one happy customer at a time.
        </p>
      </article>
      <article className="ds-card about-section">
        <h3>Contact</h3>
        <dl className="about-contact">
          <dt>Email</dt>
          <dd>hello@example.com</dd>
          <dt>Phone</dt>
          <dd>+1 (555) 010-0000</dd>
          <dt>Address</dt>
          <dd>123 Placeholder Street, Sample City, 00000</dd>
        </dl>
      </article>
      <a className="about-back" href="#">Back to shop</a>
    </section>
  )
}
