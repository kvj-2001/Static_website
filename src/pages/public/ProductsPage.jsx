import { useMemo, useState } from 'react'
import { useAppData } from '../../lib/AppDataContext'
import { createProductImageFallback } from '../../lib/productImages'

const ProductsPage = () => {
  const { products, categories } = useAppData()
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('all')

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLowerCase()

    return products.filter((product) => {
      if (!product.active) {
        return false
      }
      if (categoryId !== 'all' && product.categoryId !== categoryId) {
        return false
      }
      if (!needle) {
        return true
      }

      const haystack = [
        product.name,
        product.description,
        product.categoryName,
        product.searchTags,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(needle)
    })
  }, [products, query, categoryId])

  return (
    <div className="container stack">
      <section className="panel">
        <h1 style={{ marginTop: 0, color: '#0f5061' }}>Products</h1>
        <p className="muted">Customers can search and browse products here. Cart and checkout are intentionally removed.</p>

        <div className="toolbar">
          <input
            className="input"
            placeholder="Search products by name, category, or keyword"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select className="select" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="all">All categories</option>
            {categories.filter((item) => item.enabled).map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-products">
          {visibleProducts.map((product) => (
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
                <div className="pill">{product.categoryName}</div>
                <h3 style={{ margin: 0 }}>{product.name}</h3>
                <p className="muted" style={{ margin: 0 }}>{product.description}</p>
                <div className="price-row">
                  <span className="price-main">Rs. {product.price}</span>
                  <span className="price-muted">Rs. {product.mrp}</span>
                  <span className="pill">{product.unit}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {visibleProducts.length === 0 && (
          <div className="empty-state">No products matched the current search.</div>
        )}
      </section>
    </div>
  )
}

export default ProductsPage
