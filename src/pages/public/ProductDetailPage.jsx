import { Link, useParams } from 'react-router-dom'
import { useAppData } from '../../lib/AppDataContext'
import { createProductImageFallback } from '../../lib/productImages'
import { renderFormattedDescription } from '../../lib/productDescription'

const ProductDetailPage = () => {
  const { productId } = useParams()
  const { products } = useAppData()

  const product = products.find((item) => item.id === productId && item.active)

  if (!product) {
    return (
      <div className="container stack">
        <section className="panel stack">
          <h1 style={{ marginTop: 0 }}>Product not found</h1>
          <p className="muted">The product may have been removed or is not available.</p>
          <Link to="/products" className="btn btn-primary" style={{ width: 'fit-content' }}>Back to products</Link>
        </section>
      </div>
    )
  }

  return (
    <div className="container stack">
      <section className="panel product-detail-layout">
        <div className="product-detail-media">
          <img
            src={product.imageUrl || createProductImageFallback(product.name)}
            alt={product.name}
            className="product-detail-image"
            onError={(event) => {
              const fallback = createProductImageFallback(product.name)
              if (event.currentTarget.src !== fallback) {
                event.currentTarget.src = fallback
              }
            }}
          />
        </div>

        <div className="product-detail-content stack">
          <div className="chip-row">
            {(product.categoryNames?.length ? product.categoryNames : [product.categoryName]).map((categoryName) => (
              <span key={categoryName} className="pill">{categoryName}</span>
            ))}
          </div>

          <div>
            <h1 style={{ marginTop: 0, marginBottom: '0.35rem' }}>{product.name}</h1>
            <div className="price-row">
              <span className="price-main">Rs. {product.price}</span>
              <span className="price-muted">Rs. {product.mrp}</span>
              <span className="pill">{product.unit}</span>
            </div>
          </div>

          <div className="product-description formatted-description">
            {renderFormattedDescription(product.description)}
          </div>

          {product.searchTags && (
            <div className="stack">
              <h3 style={{ marginBottom: 0 }}>Search keywords</h3>
              <p className="muted" style={{ marginTop: 0 }}>{product.searchTags}</p>
            </div>
          )}

          <Link to="/products" className="btn btn-secondary" style={{ width: 'fit-content' }}>
            Back to products
          </Link>
        </div>
      </section>
    </div>
  )
}

export default ProductDetailPage
