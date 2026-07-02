import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { useAppData } from '../../lib/AppDataContext'
import { createProductImageFallback } from '../../lib/productImages'

const ProductsPage = () => {
  const { products, categories } = useAppData()
  const [query, setQuery] = useState('')
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([])
  const [sortOrder, setSortOrder] = useState('featured')

  const toggleCategory = (categoryId) => {
    setSelectedCategoryIds((current) => (
      current.includes(categoryId)
        ? current.filter((item) => item !== categoryId)
        : [...current, categoryId]
    ))
  }

  const selectedCategoryNames = categories
    .filter((category) => selectedCategoryIds.includes(category.id))
    .map((category) => category.name)

  const clearFilters = () => {
    setQuery('')
    setSelectedCategoryIds([])
    setSortOrder('featured')
  }

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const selectedSet = new Set(selectedCategoryIds)

    const filteredProducts = products.filter((product) => {
      if (!product.active) {
        return false
      }

      const productCategoryIds = Array.isArray(product.categoryIds) && product.categoryIds.length > 0
        ? product.categoryIds
        : product.categoryId
          ? [product.categoryId]
          : []

      if (selectedSet.size > 0 && !productCategoryIds.some((categoryId) => selectedSet.has(categoryId))) {
        return false
      }

      if (!needle) {
        return true
      }

      const haystack = [
        product.name,
        product.description,
        product.categoryName,
        Array.isArray(product.categoryNames) ? product.categoryNames.join(' ') : '',
        product.searchTags,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(needle)
    })

    const sortedProducts = [...filteredProducts].sort((left, right) => {
      if (sortOrder === 'price-asc') {
        return left.price - right.price || left.name.localeCompare(right.name)
      }

      if (sortOrder === 'price-desc') {
        return right.price - left.price || left.name.localeCompare(right.name)
      }

      return Number(right.featured) - Number(left.featured)
        || left.price - right.price
        || left.name.localeCompare(right.name)
    })

    return sortedProducts
  }, [products, query, selectedCategoryIds, sortOrder])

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
          <select className="select" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="featured">Sort: Featured first</option>
            <option value="price-asc">Sort: Price low to high</option>
            <option value="price-desc">Sort: Price high to low</option>
          </select>
        </div>

        <div className="filter-panel">
          <div className="section-heading">
            <h3>Filter by categories</h3>
            <button type="button" className="btn btn-secondary btn-small" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
          <details className="multi-select-dropdown" open>
            <summary className="multi-select-summary">
              <span>{selectedCategoryNames.length > 0 ? `${selectedCategoryNames.length} selected` : 'Select categories'}</span>
              <span className="muted" style={{ fontSize: '0.85rem' }}>
                {selectedCategoryNames.length > 0 ? selectedCategoryNames.join(', ') : 'Choose one or more to filter'}
              </span>
            </summary>
            <div className="multi-select-panel">
              <div className="filter-chip-grid">
                {categories.filter((item) => item.enabled).map((category) => (
                  <label key={category.id} className={`filter-chip ${selectedCategoryIds.includes(category.id) ? 'selected' : ''}`}>
                    <input
                      type="checkbox"
                      checked={selectedCategoryIds.includes(category.id)}
                      onChange={() => toggleCategory(category.id)}
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </details>
        </div>

        <div className="grid grid-products">
          {visibleProducts.map((product) => (
            <Link key={product.id} to={`/products/${product.id}`} className="product-card-link">
              <article className="card product-card">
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
                  <div className="price-row">
                    <span className="price-main">Rs. {product.price}</span>
                    <span className="price-muted">Rs. {product.mrp}</span>
                    <span className="pill">{product.unit}</span>
                  </div>
                  <span className="muted" style={{ fontSize: '0.9rem', fontWeight: 600 }}>View details</span>
                </div>
              </article>
            </Link>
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
