const allowedTags = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li', 'div', 'span'])

const escapeHtml = (value) => String(value || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const applyInlineFormatting = (value) => {
  const escaped = escapeHtml(value)
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
}

const convertPlainTextToHtml = (value) => {
  const normalized = String(value || '').replace(/\r\n/g, '\n').trim()

  if (!normalized) {
    return ''
  }

  const blocks = normalized.split(/\n{2,}/)

  return blocks.map((block) => {
    const lines = block.split('\n')
    const isList = lines.length > 1 && lines.every((line) => /^[-*]\s+/.test(line.trim()))

    if (isList) {
      return `<ul>${lines.map((line) => `<li>${applyInlineFormatting(line.replace(/^[-*]\s+/, '').trim())}</li>`).join('')}</ul>`
    }

    return `<p>${lines.map((line) => applyInlineFormatting(line)).join('<br />')}</p>`
  }).join('')
}

export const sanitizeRichTextHtml = (value = '') => {
  const normalized = String(value || '').replace(/\r\n/g, '\n').trim()

  if (!normalized) {
    return ''
  }

  if (!/<[a-z][\s\S]*>/i.test(normalized)) {
    return convertPlainTextToHtml(normalized)
  }

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return convertPlainTextToHtml(normalized)
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div>${normalized}</div>`, 'text/html')
  const root = doc.body.firstElementChild

  if (!root) {
    return ''
  }

  Array.from(root.querySelectorAll('*')).forEach((element) => {
    const tagName = element.tagName.toLowerCase()

    if (!allowedTags.has(tagName)) {
      const replacement = doc.createTextNode(element.textContent || '')
      element.replaceWith(replacement)
      return
    }

    Array.from(element.attributes).forEach((attribute) => {
      element.removeAttribute(attribute.name)
    })
  })

  return root.innerHTML
}

const stripTags = (html) => html.replace(/<[^>]+>/g, ' ')

export const getDescriptionPreview = (value = '', maxLength = 120) => {
  const html = sanitizeRichTextHtml(value)
  const plainText = stripTags(html).replace(/\s+/g, ' ').trim()

  if (!plainText) {
    return ''
  }

  return plainText.length > maxLength ? `${plainText.slice(0, maxLength).trim()}…` : plainText
}

export const renderFormattedDescription = (value = '') => {
  const html = sanitizeRichTextHtml(value)

  if (!html) {
    return null
  }

  return <div dangerouslySetInnerHTML={{ __html: html }} />
}
