import { useAppData } from '../../lib/AppDataContext'
import { createProductImageFallback } from '../../lib/productImages'

const AboutPage = () => {
  const { about } = useAppData()

  return (
    <div className="container stack">
      <section className="panel">
        <div className="pill">About</div>
        <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)' }}>{about.title}</h1>
        <p className="hero-text">{about.subtitle}</p>
      </section>

      <section className="about-sections-grid">
        {about.sections.map((section) => (
          <article key={section.id} className={`panel about-section-card align-${section.imageAlign || 'top'}`}>
            {section.imageUrl && (
              <img
                src={section.imageUrl || createProductImageFallback(section.title || 'Section')}
                alt={section.title || 'About section image'}
                className="about-section-image"
                onError={(event) => {
                  const fallback = createProductImageFallback(section.title || 'Section')
                  if (event.currentTarget.src !== fallback) {
                    event.currentTarget.src = fallback
                  }
                }}
              />
            )}
            <div className="about-section-content">
              <h2 style={{ marginTop: 0 }}>{section.title}</h2>
              <p className="hero-text">{section.body}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="panel stack">
        <div className="section-heading">
          <h2>FAQs</h2>
        </div>
        {about.faqs.map((faq) => (
          <details key={faq.id} className="list-item">
            <summary style={{ fontWeight: 700, cursor: 'pointer' }}>{faq.question}</summary>
            <p className="muted" style={{ marginBottom: 0 }}>{faq.answer}</p>
          </details>
        ))}
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Trust Signals</h2>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {about.badges.map((badge) => (
            <div key={badge.id} className="list-item">
              <strong>{badge.label}</strong>
              <p className="muted" style={{ marginBottom: 0 }}>{badge.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default AboutPage
