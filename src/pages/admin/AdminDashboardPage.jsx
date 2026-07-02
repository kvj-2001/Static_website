import { useEffect, useMemo, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useAppData } from '../../lib/AppDataContext'
import { uploadProductImage } from '../../lib/imageUpload'
import { createProductImageFallback, normalizeProductImageUrl } from '../../lib/productImages'
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'
import { sanitizeRichTextHtml } from '../../lib/productDescription'

const emptyProduct = {
  id: '',
  name: '',
  categoryId: '',
  categoryIds: [],
  description: '',
  price: '',
  mrp: '',
  unit: '',
  imageUrl: '',
  active: true,
  featured: false,
  searchTags: '',
}

const emptyCategory = {
  id: '',
  name: '',
  enabled: true,
}

const createSection = () => ({
  id: `about-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
  title: '',
  body: '',
  imageUrl: '',
  imageAlign: 'top',
})
const createFaq = () => ({ id: `faq-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, question: '', answer: '' })
const createBadge = () => ({ id: `badge-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, label: '', description: '' })

const AdminDashboardPage = () => {
  const { activeSection } = useOutletContext()
  const {
    categories,
    products,
    about,
    metrics,
    isLoading,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
    saveAbout,
  } = useAppData()

  const [categoryForm, setCategoryForm] = useState(emptyCategory)
  const [productForm, setProductForm] = useState({ ...emptyProduct })
  const [aboutDraft, setAboutDraft] = useState(about)
  const [productQuery, setProductQuery] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [aboutUploadingSectionId, setAboutUploadingSectionId] = useState('')
  const [draggedSectionId, setDraggedSectionId] = useState(null)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [showProductModal, setShowProductModal] = useState(false)
  const descriptionRef = useRef(null)

  useEffect(() => {
    setAboutDraft(about)
  }, [about])

  const runAdminAction = async (label, action, successText) => {
    setErrorMessage('')
    setSuccessMessage('')
    setBusyAction(label)

    try {
      await action()
      setSuccessMessage(successText)
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      setErrorMessage(error.message || 'Something went wrong while saving your changes.')
    } finally {
      setBusyAction('')
    }
  }

  const filteredProducts = useMemo(() => {
    const needle = productQuery.trim().toLowerCase()
    if (!needle) {
      return products
    }
    return products.filter((product) => [product.name, product.categoryName, Array.isArray(product.categoryNames) ? product.categoryNames.join(' ') : '', product.searchTags].filter(Boolean).join(' ').toLowerCase().includes(needle))
  }, [products, productQuery])

  const toggleProductCategory = (categoryId) => {
    setProductForm((current) => {
      const categoryIds = current.categoryIds || []
      const nextCategoryIds = categoryIds.includes(categoryId)
        ? categoryIds.filter((item) => item !== categoryId)
        : [...categoryIds, categoryId]

      return {
        ...current,
        categoryIds: nextCategoryIds,
        categoryId: nextCategoryIds[0] || '',
      }
    })
  }

  const selectedProductCategoryNames = categories
    .filter((category) => productForm.categoryIds?.includes(category.id))
    .map((category) => category.name)

  const syncDescriptionEditor = () => {
    const editor = descriptionRef.current
    if (!editor) {
      return
    }

    const nextHtml = sanitizeRichTextHtml(productForm.description || '')
    if (editor.innerHTML !== nextHtml) {
      editor.innerHTML = nextHtml
    }
  }

  useEffect(() => {
    if (showProductModal) {
      syncDescriptionEditor()
    }
  }, [showProductModal, productForm.id])

  const updateDescriptionFromEditor = () => {
    const editor = descriptionRef.current
    if (!editor) {
      return
    }

    setProductForm((current) => ({ ...current, description: editor.innerHTML }))
  }

  const execDescriptionCommand = (command, value = null) => {
    const editor = descriptionRef.current
    if (!editor) {
      return
    }

    editor.focus()
    document.execCommand(command, false, value)
    updateDescriptionFromEditor()
  }

  const updateAboutSection = (index, patch) => {
    setAboutDraft((current) => {
      const sections = [...current.sections]
      sections[index] = { ...sections[index], ...patch }
      return { ...current, sections }
    })
  }

  const handleAboutSectionImageUpload = async (section, index, event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    setErrorMessage('')
    setAboutUploadingSectionId(section.id)

    try {
      const imageUrl = await uploadProductImage(file)
      updateAboutSection(index, { imageUrl })
      setSuccessMessage('Section image uploaded successfully.')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      setErrorMessage(error.message || 'Failed to upload section image.')
    } finally {
      setAboutUploadingSectionId('')
      event.target.value = ''
    }
  }

  const handleSectionDragStart = (e, sectionId) => {
    setDraggedSectionId(sectionId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleSectionDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleSectionDrop = (e, targetIndex) => {
    e.preventDefault()
    if (!draggedSectionId) return

    const draggedIndex = aboutDraft.sections.findIndex((s) => s.id === draggedSectionId)
    if (draggedIndex === -1 || draggedIndex === targetIndex) {
      setDraggedSectionId(null)
      return
    }

    setAboutDraft((current) => {
      const sections = [...current.sections]
      const [draggedSection] = sections.splice(draggedIndex, 1)
      sections.splice(targetIndex, 0, draggedSection)
      return { ...current, sections }
    })

    setDraggedSectionId(null)
  }

  const handleCategorySave = async (event) => {
    event.preventDefault()
    if (!categoryForm.name.trim()) {
      return
    }
    await runAdminAction('category', () => saveCategory({ ...categoryForm, name: categoryForm.name.trim() }), categoryForm.id ? 'Category updated.' : 'Category added.')
    setCategoryForm(emptyCategory)
    setShowCategoryModal(false)
  }

  const handleProductSave = async (event) => {
    event.preventDefault()
    if (!productForm.name.trim()) {
      return
    }
    await runAdminAction(
      'product',
      () => saveProduct({
        ...productForm,
        categoryIds: productForm.categoryIds?.length ? productForm.categoryIds : (productForm.categoryId ? [productForm.categoryId] : []),
        price: Number(productForm.price || 0),
        mrp: Number(productForm.mrp || 0),
        name: productForm.name.trim(),
        description: productForm.description.trim(),
        unit: productForm.unit.trim(),
        imageUrl: productForm.imageUrl.trim(),
        searchTags: productForm.searchTags.trim(),
      }),
      productForm.id ? 'Product updated.' : 'Product added.'
    )
    setProductForm({ ...emptyProduct })
    setShowProductModal(false)
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setErrorMessage('')

    try {
      const imageUrl = await uploadProductImage(file)
      setProductForm((current) => ({ ...current, imageUrl }))
      setSuccessMessage('Image uploaded successfully.')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (error) {
      setErrorMessage(error.message || 'Failed to upload image.')
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  const handleAboutSave = async (event) => {
    event.preventDefault()
    await runAdminAction('about', () => saveAbout(aboutDraft), 'About page updated.')
  }

  const handleEditCategory = (category) => {
    setCategoryForm(category)
    setShowCategoryModal(true)
  }

  const handleEditProduct = (product) => {
    setProductForm({
      ...emptyProduct,
      ...product,
      categoryIds: Array.isArray(product.categoryIds) && product.categoryIds.length > 0
        ? product.categoryIds
        : product.categoryId
          ? [product.categoryId]
          : [],
      categoryId: product.categoryId || product.categoryIds?.[0] || '',
    })
    setShowProductModal(true)
  }

  const handleDeleteCategory = async (categoryId) => {
    if (!window.confirm('Delete this category?')) return
    await runAdminAction('delete-category', () => deleteCategory(categoryId), 'Category deleted.')
  }

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Delete this product?')) return
    await runAdminAction('delete-product', () => deleteProduct(productId), 'Product deleted.')
  }

  if (isLoading) {
    return (
      <div className="admin-section">
        <div className="panel stack">
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
            <p className="muted">Loading your catalog...</p>
          </div>
        </div>
      </div>
    )
  }

  const renderDashboard = () => (
    <div className="admin-section">
      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-label">Total Categories</div>
          <div className="stat-value">{metrics.categories}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Products</div>
          <div className="stat-value">{metrics.activeProducts}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Featured Products</div>
          <div className="stat-value">{metrics.featuredProducts}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">About Sections</div>
          <div className="stat-value">{metrics.aboutSections}</div>
        </div>
      </div>

      <div className="panel stack">
        <h2 style={{ marginTop: 0 }}>Welcome to Admin Dashboard</h2>
        <p className="muted">Manage your product catalog, categories, and About page. This is a simplified static version without cart or checkout.</p>
        <div className="quicklinks">
          <a href="/admin?section=categories" className="btn btn-primary">Manage Categories</a>
          <a href="/admin?section=products" className="btn btn-primary">Manage Products</a>
          <a href="/admin?section=about" className="btn btn-primary">Edit About Page</a>
        </div>
      </div>
    </div>
  )

  const renderCategories = () => (
    <div className="admin-section">
      <div className="section-header">
        <h2>Categories</h2>
        <button className="btn btn-primary" onClick={() => { setCategoryForm(emptyCategory); setShowCategoryModal(true) }}>
          <FiPlus size={18} /> Add Category
        </button>
      </div>

      <div className="categories-grid">
        {categories.length === 0 ? (
          <div className="panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 1rem' }}>
            <p className="muted">No categories yet. Create one to get started.</p>
          </div>
        ) : (
          categories.map((category) => (
            <div key={category.id} className="panel category-card">
              <div className="card-header">
                <h3 style={{ marginTop: 0 }}>{category.name}</h3>
                <span className={`status-badge ${category.enabled ? 'enabled' : 'disabled'}`}>
                  {category.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <div className="card-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => handleEditCategory(category)}
                  disabled={busyAction === 'category'}
                >
                  <FiEdit2 size={16} /> Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDeleteCategory(category.id)}
                  disabled={busyAction === 'delete-category'}
                >
                  <FiTrash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )

  const renderProducts = () => (
    <div className="admin-section">
      <div className="section-header">
        <h2>Products</h2>
        <button className="btn btn-primary" onClick={() => { setProductForm({ ...emptyProduct }); setShowProductModal(true) }}>
          <FiPlus size={18} /> Add Product
        </button>
      </div>

      <div className="search-box">
        <input
          className="input"
          placeholder="Search products by name, category, or keyword..."
          value={productQuery}
          onChange={(event) => setProductQuery(event.target.value)}
        />
      </div>

      <div className="products-grid">
        {filteredProducts.length === 0 ? (
          <div className="panel" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 1rem' }}>
            <p className="muted">{productQuery ? 'No products matched your search.' : 'No products yet. Create one to get started.'}</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="panel product-card-admin">
              <img
                src={product.imageUrl || createProductImageFallback(product.name)}
                alt={product.name}
                className="product-preview"
                onError={(event) => {
                  const fallback = createProductImageFallback(product.name)
                  if (event.currentTarget.src !== fallback) {
                    event.currentTarget.src = fallback
                  }
                }}
              />
              <div className="card-body">
                <h3 style={{ marginTop: 0 }}>{product.name}</h3>
                <div className="chip-row" style={{ marginBottom: '0.5rem' }}>
                  {(product.categoryNames?.length ? product.categoryNames : [product.categoryName]).map((categoryName) => (
                    <span key={categoryName} className="pill">{categoryName}</span>
                  ))}
                </div>
                <div className="price-section">
                  <span className="price">Rs. {product.price}</span>
                  <span className="mrp">Rs. {product.mrp}</span>
                </div>
                <div className="product-status">
                  <span className={`badge ${product.active ? 'active' : 'inactive'}`}>
                    {product.active ? 'Active' : 'Inactive'}
                  </span>
                  {product.featured && <span className="badge featured">Featured</span>}
                </div>
              </div>
              <div className="card-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => handleEditProduct(product)}
                  disabled={busyAction === 'product'}
                >
                  <FiEdit2 size={16} /> Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDeleteProduct(product.id)}
                  disabled={busyAction === 'delete-product'}
                >
                  <FiTrash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )

  const renderAbout = () => (
    <div className="admin-section">
      <div className="section-header">
        <h2>About Page CMS</h2>
      </div>

      <div className="about-editor">
        <div className="panel stack">
          <h3>Basic Information</h3>
          <div>
            <label className="label">Title</label>
            <input className="input" value={aboutDraft.title} onChange={(event) => setAboutDraft((current) => ({ ...current, title: event.target.value }))} />
          </div>
          <div>
            <label className="label">Subtitle</label>
            <textarea className="textarea" value={aboutDraft.subtitle} onChange={(event) => setAboutDraft((current) => ({ ...current, subtitle: event.target.value }))} />
          </div>
          <div>
            <label className="label">Hero Note (shown on homepage)</label>
            <textarea className="textarea" value={aboutDraft.heroNote} onChange={(event) => setAboutDraft((current) => ({ ...current, heroNote: event.target.value }))} />
          </div>
        </div>

        <div className="panel stack">
          <div className="section-header">
            <h3 style={{ marginTop: 0 }}>About Sections</h3>
            <button className="btn btn-secondary" onClick={() => setAboutDraft((current) => ({ ...current, sections: [...current.sections, createSection()] }))}>
              <FiPlus size={16} /> Add Section
            </button>
          </div>
          {aboutDraft.sections.map((section, index) => (
            <div key={section.id} className="section-item">
              <input
                className="input"
                placeholder="Section title"
                value={section.title}
                onChange={(event) => updateAboutSection(index, { title: event.target.value })}
              />
              <textarea
                className="textarea"
                placeholder="Section body"
                value={section.body}
                onChange={(event) => updateAboutSection(index, { body: event.target.value })}
              />

              <div className="form-row">
                <div>
                  <label className="label">Section Image URL</label>
                  <input
                    className="input"
                    placeholder="https://..."
                    value={section.imageUrl || ''}
                    onChange={(event) => updateAboutSection(index, { imageUrl: normalizeProductImageUrl(event.target.value) })}
                  />
                </div>
                <div>
                  <label className="label">Image Alignment</label>
                  <select
                    className="select"
                    value={section.imageAlign || 'top'}
                    onChange={(event) => updateAboutSection(index, { imageAlign: event.target.value })}
                  >
                    <option value="top">Top</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Upload Section Image</label>
                <input
                  type="file"
                  accept="image/*"
                  className="input"
                  onChange={(event) => handleAboutSectionImageUpload(section, index, event)}
                  disabled={aboutUploadingSectionId === section.id}
                />
                <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  {aboutUploadingSectionId === section.id ? 'Uploading...' : 'JPG, PNG, WebP, GIF (max 5 MB)'}
                </p>
              </div>

              {section.imageUrl && (
                <img
                  src={section.imageUrl || createProductImageFallback(section.title || 'Section')}
                  alt={section.title || 'Section image'}
                  className="about-section-editor-image"
                  onError={(event) => {
                    const fallback = createProductImageFallback(section.title || 'Section')
                    if (event.currentTarget.src !== fallback) {
                      event.currentTarget.src = fallback
                    }
                  }}
                />
              )}

              <button className="btn btn-danger btn-small" onClick={() => setAboutDraft((current) => ({
                ...current,
                sections: current.sections.filter((_, i) => i !== index)
              }))}>
                Remove Section
              </button>
            </div>
          ))}
        </div>

        <div className="panel stack">
          <div className="section-header">
            <h3 style={{ marginTop: 0 }}>FAQs</h3>
            <button className="btn btn-secondary" onClick={() => setAboutDraft((current) => ({ ...current, faqs: [...current.faqs, createFaq()] }))}>
              <FiPlus size={16} /> Add FAQ
            </button>
          </div>
          {aboutDraft.faqs.map((faq, index) => (
            <div key={faq.id} className="section-item">
              <input className="input" placeholder="Question" value={faq.question} onChange={(event) => setAboutDraft((current) => {
                const faqs = [...current.faqs]
                faqs[index] = { ...faqs[index], question: event.target.value }
                return { ...current, faqs }
              })} />
              <textarea className="textarea" placeholder="Answer" value={faq.answer} onChange={(event) => setAboutDraft((current) => {
                const faqs = [...current.faqs]
                faqs[index] = { ...faqs[index], answer: event.target.value }
                return { ...current, faqs }
              })} />
              <button className="btn btn-danger btn-small" onClick={() => setAboutDraft((current) => ({
                ...current,
                faqs: current.faqs.filter((_, i) => i !== index)
              }))}>
                Remove FAQ
              </button>
            </div>
          ))}
        </div>

        <div className="panel stack">
          <div className="section-header">
            <h3 style={{ marginTop: 0 }}>Trust Badges</h3>
            <button className="btn btn-secondary" onClick={() => setAboutDraft((current) => ({ ...current, badges: [...current.badges, createBadge()] }))}>
              <FiPlus size={16} /> Add Badge
            </button>
          </div>
          {aboutDraft.badges.map((badge, index) => (
            <div key={badge.id} className="section-item">
              <input className="input" placeholder="Badge title" value={badge.label} onChange={(event) => setAboutDraft((current) => {
                const badges = [...current.badges]
                badges[index] = { ...badges[index], label: event.target.value }
                return { ...current, badges }
              })} />
              <textarea className="textarea" placeholder="Badge description" value={badge.description} onChange={(event) => setAboutDraft((current) => {
                const badges = [...current.badges]
                badges[index] = { ...badges[index], description: event.target.value }
                return { ...current, badges }
              })} />
              <button className="btn btn-danger btn-small" onClick={() => setAboutDraft((current) => ({
                ...current,
                badges: current.badges.filter((_, i) => i !== index)
              }))}>
                Remove Badge
              </button>
            </div>
          ))}
        </div>

        <div className="panel stack">
          <h3 style={{ marginTop: 0 }}>Review Before Publishing</h3>
          <div className="publish-review-stats">
            <span className="pill">Sections: {aboutDraft.sections.length}</span>
            <span className="pill">FAQs: {aboutDraft.faqs.length}</span>
            <span className="pill">Badges: {aboutDraft.badges.length}</span>
          </div>
          <div className="publish-review-grid">
              {aboutDraft.sections.map((section, index) => (
                <article
                  key={section.id}
                  className={`section-review-card align-${section.imageAlign || 'top'} ${draggedSectionId === section.id ? 'dragging' : ''}`}
                  draggable
                  onDragStart={(e) => handleSectionDragStart(e, section.id)}
                  onDragOver={handleSectionDragOver}
                  onDrop={(e) => handleSectionDrop(e, index)}
                  onDragEnd={() => setDraggedSectionId(null)}
                  style={{
                    cursor: 'grab',
                    opacity: draggedSectionId === section.id ? 0.5 : 1,
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  <div className="section-review-drag-handle" style={{ fontSize: '0.85rem', color: '#0c829f' }}>⋮⋮ Drag to reorder</div>
                  {section.imageUrl && (
                    <img
                      src={section.imageUrl || createProductImageFallback(section.title || 'Section')}
                      alt={section.title || 'Section image'}
                      className="section-review-image"
                      onError={(event) => {
                        const fallback = createProductImageFallback(section.title || 'Section')
                        if (event.currentTarget.src !== fallback) {
                          event.currentTarget.src = fallback
                        }
                      }}
                    />
                  )}
                  <div className="section-review-content">
                    <h4 style={{ margin: 0 }}>{section.title || 'Untitled section'}</h4>
                    <p className="muted" style={{ margin: 0 }}>{section.body || 'No description yet.'}</p>
                  </div>
                </article>
            ))}
            {aboutDraft.sections.length === 0 && (
              <div className="empty-state">Add sections to preview publishing layout.</div>
            )}
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" onClick={handleAboutSave} disabled={busyAction === 'about' || Boolean(aboutUploadingSectionId)}>
              {busyAction === 'about' ? 'Publishing...' : 'Publish About Page'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Alerts */}
      {errorMessage && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          background: '#fee',
          color: '#b0382a',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          border: '1px solid #fcc',
          zIndex: 1000,
          maxWidth: '400px',
        }}>
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          background: '#efe',
          color: '#256f46',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          border: '1px solid #cfc',
          zIndex: 1000,
          maxWidth: '400px',
        }}>
          {successMessage}
        </div>
      )}

      {/* Main content */}
      {activeSection === 'dashboard' && renderDashboard()}
      {activeSection === 'categories' && renderCategories()}
      {activeSection === 'products' && renderProducts()}
      {activeSection === 'about' && renderAbout()}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ marginTop: 0 }}>{categoryForm.id ? 'Edit Category' : 'Add Category'}</h2>
              <button className="modal-close" onClick={() => setShowCategoryModal(false)}>
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleCategorySave} className="modal-body">
              <div>
                <label className="label">Category Name</label>
                <input className="input" value={categoryForm.name} onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))} />
              </div>
              <label className="checkbox-label">
                <input type="checkbox" checked={categoryForm.enabled} onChange={(event) => setCategoryForm((current) => ({ ...current, enabled: event.target.checked }))} />
                <span>Enabled</span>
              </label>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary" disabled={busyAction === 'category'}>
                  {busyAction === 'category' ? 'Saving...' : 'Save'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCategoryModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ marginTop: 0 }}>{productForm.id ? 'Edit Product' : 'Add Product'}</h2>
              <button className="modal-close" onClick={() => setShowProductModal(false)}>
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleProductSave} className="modal-body product-form">
              <div className="form-row">
                <div>
                  <label className="label">Product Name *</label>
                  <input className="input" value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} required />
                </div>
                <div>
                  <label className="label">Categories</label>
                  <p className="muted" style={{ marginTop: 0, marginBottom: '0.5rem', fontSize: '0.85rem' }}>Choose one or more categories for this product.</p>
                  <details className="multi-select-dropdown">
                    <summary className="multi-select-summary">
                      <span>{selectedProductCategoryNames.length > 0 ? `${selectedProductCategoryNames.length} selected` : 'Select categories'}</span>
                      <span className="muted" style={{ fontSize: '0.85rem' }}>
                        {selectedProductCategoryNames.length > 0 ? selectedProductCategoryNames.join(', ') : 'Choose one or more'}
                      </span>
                    </summary>
                    <div className="multi-select-panel admin-category-grid">
                      {categories.map((category) => (
                        <label key={category.id} className={`filter-chip ${productForm.categoryIds?.includes(category.id) ? 'selected' : ''}`}>
                          <input
                            type="checkbox"
                            checked={productForm.categoryIds?.includes(category.id)}
                            onChange={() => toggleProductCategory(category.id)}
                          />
                          <span>{category.name}</span>
                        </label>
                      ))}
                    </div>
                  </details>
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label className="label">Price (Rs.)</label>
                  <input type="number" className="input" value={productForm.price} onChange={(event) => setProductForm((current) => ({ ...current, price: event.target.value }))} />
                </div>
                <div>
                  <label className="label">MRP (Rs.)</label>
                  <input type="number" className="input" value={productForm.mrp} onChange={(event) => setProductForm((current) => ({ ...current, mrp: event.target.value }))} />
                </div>
                <div>
                  <label className="label">Unit</label>
                  <input className="input" value={productForm.unit} onChange={(event) => setProductForm((current) => ({ ...current, unit: event.target.value }))} />
                </div>
              </div>

              <div>
                <label className="label">Description</label>
                <div className="rich-text-toolbar">
                  <button type="button" className="rich-text-button" onClick={() => execDescriptionCommand('bold')} aria-label="Bold">
                    <strong>B</strong>
                  </button>
                  <button type="button" className="rich-text-button" onClick={() => execDescriptionCommand('italic')} aria-label="Italic">
                    <em>I</em>
                  </button>
                  <button type="button" className="rich-text-button" onClick={() => execDescriptionCommand('insertUnorderedList')} aria-label="Bullet list">
                    • List
                  </button>
                  <button type="button" className="rich-text-button" onClick={() => execDescriptionCommand('insertOrderedList')} aria-label="Numbered list">
                    1. List
                  </button>
                  <button type="button" className="rich-text-button" onClick={() => execDescriptionCommand('insertParagraph')} aria-label="New line">
                    ↵ New line
                  </button>
                </div>
                <div
                  ref={descriptionRef}
                  className="rich-text-editor"
                  contentEditable
                  suppressContentEditableWarning
                  role="textbox"
                  aria-multiline="true"
                  data-placeholder="Write the product description here..."
                  onInput={updateDescriptionFromEditor}
                  onBlur={updateDescriptionFromEditor}
                />
                <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  Type directly like a text editor. Enter creates new lines, and you can format text with the toolbar above.
                </p>
              </div>

              <div>
                <label className="label">Product Image</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="input" 
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  {uploadingImage ? 'Uploading...' : 'JPG, PNG, WebP, GIF (max 5 MB)'}
                </p>
              </div>

              {productForm.imageUrl && (
                <div>
                  <label className="label">Image Preview</label>
                  <img 
                    src={productForm.imageUrl || createProductImageFallback(productForm.name || 'Preview')} 
                    alt="Product preview" 
                    style={{ maxWidth: '100%', height: 'auto', maxHeight: '200px', borderRadius: '12px' }}
                    onError={(event) => {
                      const fallback = createProductImageFallback(productForm.name || 'Preview')
                      if (event.currentTarget.src !== fallback) {
                        event.currentTarget.src = fallback
                      }
                    }}
                  />
                </div>
              )}

              <div>
                <label className="label">Search Tags</label>
                <input className="input" value={productForm.searchTags} onChange={(event) => setProductForm((current) => ({ ...current, searchTags: event.target.value }))} />
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={productForm.active} onChange={(event) => setProductForm((current) => ({ ...current, active: event.target.checked }))} />
                  <span>Active</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={productForm.featured} onChange={(event) => setProductForm((current) => ({ ...current, featured: event.target.checked }))} />
                  <span>Featured</span>
                </label>
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn btn-primary" disabled={busyAction === 'product'}>
                  {busyAction === 'product' ? 'Saving...' : 'Save Product'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowProductModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default AdminDashboardPage