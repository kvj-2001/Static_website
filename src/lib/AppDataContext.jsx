import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabaseClient'
import { defaultAbout } from './defaultAbout'
import { normalizeProductImageUrl } from './productImages'
import { sanitizeRichTextHtml } from './productDescription'

const AppDataContext = createContext(null)

const normalizeCategoryIds = (product) => {
  const categoryIds = []

  if (Array.isArray(product?.categoryIds)) {
    categoryIds.push(...product.categoryIds)
  }

  if (Array.isArray(product?.category_ids)) {
    categoryIds.push(...product.category_ids)
  }

  if (product?.categoryId) {
    categoryIds.push(product.categoryId)
  }

  if (product?.category_id) {
    categoryIds.push(product.category_id)
  }

  return [...new Set(categoryIds.filter(Boolean))]
}

const withCategoryNames = (product, categories) => {
  const categoryIds = normalizeCategoryIds(product)
  const categoryNames = categoryIds
    .map((categoryId) => categories.find((item) => item.id === categoryId)?.name)
    .filter(Boolean)

  const fallbackNames = Array.isArray(product.categoryNames)
    ? product.categoryNames.filter(Boolean)
    : product.categoryName
      ? [product.categoryName]
      : []

  const resolvedCategoryNames = categoryNames.length > 0 ? categoryNames : fallbackNames

  return {
    ...product,
    categoryId: categoryIds[0] || product.categoryId || product.category_id || null,
    categoryIds,
    categoryNames: resolvedCategoryNames,
    categoryName: resolvedCategoryNames.join(', ') || 'Unassigned',
  }
}

const allowedSectionAlignments = ['top', 'left', 'right']

const normalizeAboutSection = (section, index) => {
  const imageAlign = allowedSectionAlignments.includes(section?.imageAlign) ? section.imageAlign : 'top'
  return {
    id: section?.id || `section-${index}`,
    title: section?.title || '',
    body: section?.body || '',
    imageUrl: normalizeProductImageUrl(section?.imageUrl || ''),
    imageAlign,
  }
}

export const AppDataProvider = ({ children }) => {
  const [state, setState] = useState({
    categories: [],
    products: [],
    about: defaultAbout,
  })
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  const fetchData = async () => {
    setIsLoading(true)

    try {
      const [{ data: categoriesData, error: categoriesError }, { data: productsData, error: productsError }, { data: aboutData, error: aboutError }] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('about_page').select('*').limit(1).maybeSingle(),
      ])

      if (categoriesError) {
        throw categoriesError
      }
      if (productsError) {
        throw productsError
      }
      if (aboutError) {
        throw aboutError
      }

      const categories = categoriesData || []
      const products = (productsData || []).map((product) => withCategoryNames({
        id: product.id,
        name: product.name,
        categoryId: product.category_id,
        categoryIds: Array.isArray(product.category_ids) ? product.category_ids : [],
        description: product.description || '',
        price: Number(product.price || 0),
        mrp: Number(product.mrp || 0),
        unit: product.unit || '',
        imageUrl: normalizeProductImageUrl(product.image_url || ''),
        active: Boolean(product.active),
        featured: Boolean(product.featured),
        searchTags: product.search_tags || '',
      }, categories))

      const about = aboutData
        ? {
            title: aboutData.title || defaultAbout.title,
            subtitle: aboutData.subtitle || '',
            heroNote: aboutData.hero_note || '',
            sections: Array.isArray(aboutData.sections)
              ? aboutData.sections.map((section, index) => normalizeAboutSection(section, index))
              : [],
            faqs: Array.isArray(aboutData.faqs) ? aboutData.faqs : [],
            badges: Array.isArray(aboutData.badges) ? aboutData.badges : [],
            recordId: aboutData.id,
          }
        : defaultAbout

      setState({ categories, products, about })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) {
        return
      }
      setSession(data.session || null)
    })

    fetchData().catch((error) => {
      console.error(error)
      setIsLoading(false)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession || null)
      }
    })

    return () => {
      mounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const login = async (email, password) => {
    setAuthError('')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setAuthError(error.message)
      return { ok: false, message: error.message }
    }

    setSession(data.session || null)
    return { ok: true }
  }

  const logout = () => {
    supabase.auth.signOut()
    setSession(null)
  }

  const saveCategory = async (payload) => {
    const row = {
      name: payload.name,
      enabled: payload.enabled,
    }

    let error
    if (payload.id) {
      ({ error } = await supabase.from('categories').update(row).eq('id', payload.id))
    } else {
      ({ error } = await supabase.from('categories').insert(row))
    }

    if (error) {
      throw error
    }

    await fetchData()
  }

  const deleteCategory = async (categoryId) => {
    const { error } = await supabase.from('categories').delete().eq('id', categoryId)
    if (error) {
      throw error
    }
    await fetchData()
  }

  const saveProduct = async (payload) => {
    const existingCategoryIds = new Set(state.categories.map((category) => category.id))
    const categoryIds = [...new Set((payload.categoryIds || []).filter((categoryId) => existingCategoryIds.has(categoryId)))]
    const primaryCategoryId = categoryIds[0] || (existingCategoryIds.has(payload.categoryId) ? payload.categoryId : null)

    const row = {
      name: payload.name,
      category_id: primaryCategoryId,
      category_ids: categoryIds,
      price: payload.price,
      mrp: payload.mrp,
      unit: payload.unit,
      image_url: normalizeProductImageUrl(payload.imageUrl),
      active: payload.active,
      featured: payload.featured,
      search_tags: payload.searchTags,
      description: sanitizeRichTextHtml(payload.description),
    }

    let error
    if (payload.id) {
      ({ error } = await supabase.from('products').update(row).eq('id', payload.id))
    } else {
      ({ error } = await supabase.from('products').insert(row))
    }

    if (error) {
      throw error
    }

    await fetchData()
  }

  const deleteProduct = async (productId) => {
    const { error } = await supabase.from('products').delete().eq('id', productId)
    if (error) {
      throw error
    }
    await fetchData()
  }

  const saveAbout = async (payload) => {
    const row = {
      title: payload.title,
      subtitle: payload.subtitle,
      hero_note: payload.heroNote,
      sections: (payload.sections || []).map((section, index) => normalizeAboutSection(section, index)),
      faqs: payload.faqs,
      badges: payload.badges,
    }

    let error
    if (state.about.recordId) {
      ({ error } = await supabase.from('about_page').update(row).eq('id', state.about.recordId))
    } else {
      ({ error } = await supabase.from('about_page').insert(row))
    }

    if (error) {
      throw error
    }

    await fetchData()
  }

  const metrics = useMemo(() => ({
    activeProducts: state.products.filter((item) => item.active).length,
    featuredProducts: state.products.filter((item) => item.featured).length,
    categories: state.categories.length,
    aboutSections: state.about.sections.length,
  }), [state])

  const value = {
    ...state,
    isAdminAuthenticated: Boolean(session),
    isLoading,
    authError,
    refreshData: fetchData,
    login,
    logout,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
    saveAbout,
    metrics,
  }

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export const useAppData = () => {
  const context = useContext(AppDataContext)
  if (!context) {
    throw new Error('useAppData must be used inside AppDataProvider')
  }
  return context
}
