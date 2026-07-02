import { Link } from 'react-router-dom'
import { useAppData } from '../../lib/AppDataContext'
import { createProductImageFallback } from '../../lib/productImages'
import { getDescriptionPreview } from '../../lib/productDescription'

const HomePage = () => {
  const { products, about } = useAppData()
  const featured = products.filter((item) => item.active && item.featured).slice(0, 3)

  return (
    <div className="container stack">
      <section className="hero-banner">
        <div className="hero-banner-inner">
          <p style={{ margin: 0, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.92 }}>Trusted Local Store</p>
          <h1 className="hero-title">Your Board Style, Now Online</h1>
          <p className="hero-text" style={{ color: 'rgba(255,255,255,0.94)', maxWidth: '760px', margin: '0 auto 1.5rem' }}>
            Browse products, search quickly, and explore your store story in a simple catalog-first experience.
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link to="/products" className="btn" style={{ background: 'white', color: '#0b667d', fontWeight: 700 }}>Shop Now</Link>
            <Link to="/about" className="btn" style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.6)', fontWeight: 700 }}>Explore Collection</Link>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Featured Products</h2>
          <Link to="/products" className="btn btn-secondary">See Full Catalog</Link>
        </div>
        <div className="grid grid-products">
          {featured.map((product) => (
            <article key={product.id} className="card product-card">
              <img
                src={product.imageUrl || createProductImageFallback(product.name)}
                alt={product.name}
                className="product-thumb"
                onError={(event) => {
                  const fallback = createProductImageFallback(product.name)
                  if (event.currentTarget.src !== fallback) {
                    event.currentTarget.src = fallback
                  }
                }}
              />
              <div className="product-body stack">
                <div className="chip-row">
                  {(product.categoryNames?.length ? product.categoryNames : [product.categoryName]).map((categoryName) => (
                    <span key={categoryName} className="pill">{categoryName}</span>
                  ))}
                </div>
                <h3 style={{ margin: 0 }}>{product.name}</h3>
                <p className="muted" style={{ margin: 0 }}>{getDescriptionPreview(product.description, 90)}</p>
                <div className="price-row">
                  <span className="price-main">Rs. {product.price}</span>
                  <span className="price-muted">Rs. {product.mrp}</span>
                  <span className="pill">{product.unit}</span>
                </div>
                <span className="muted" style={{ fontSize: '0.9rem', fontWeight: 600 }}>Open for more info</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="soft-section">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="icon-disc" style={{ margin: '0 auto 1rem' }}><span style={{ color: '#0c829f', fontSize: '1.4rem' }}>🛍</span></div>
            <h3>Easy Browsing</h3>
            <p className="muted">Simple product discovery and fast search.</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="icon-disc" style={{ margin: '0 auto 1rem' }}><span style={{ color: '#e73b57', fontSize: '1.4rem' }}>✓</span></div>
            <h3>Quality Products</h3>
            <p className="muted">Showcase only the products you want customers to see.</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="icon-disc" style={{ margin: '0 auto 1rem' }}><span style={{ color: '#0c829f', fontSize: '1.4rem' }}>⚙</span></div>
            <h3>Admin Managed</h3>
            <p className="muted">Update categories, products, and About content from one dashboard.</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
