'use client'

import {
  ClipboardEvent,
  MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ImagePlus,
  PackagePlus,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { ProductPickerDialog } from '@/components/Admin/ProductPickerDialog'
import { imageModel } from '@/services/models/imageModel'
import { ImageType, Product } from '@/types'

type TextBlockType = 'paragraph' | 'subheading'
type TextAlign = 'left' | 'center' | 'right' | 'justify'

const imagePattern = /^\[image:(.+?)(?:\|(.*?))?\]$/
const productPattern = /^\[product:(.+?)\]$/
const headingPattern = /^\[heading:(.+?)\]$/
const subheadingPattern = /^\[subheading:(.+?)\]$/
const alignPattern = /^\[align:(left|center|right|justify):(.+)\]$/

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const escapeAttr = (value: string) => escapeHtml(value).replace(/'/g, '&#39;')

const markdownToHtml = (value: string) =>
  escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

const withTextAlign = (html: string, align: TextAlign) => {
  if (align === 'left') return html

  return html.replace(/^<([a-z0-9]+)/i, `<$1 style="text-align: ${align}"`)
}

const htmlToMarkdown = (html: string) => {
  const root = document.createElement('div')
  root.innerHTML = html

  const walk = (node: ChildNode): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || ''
    if (node.nodeType !== Node.ELEMENT_NODE) return ''

    const element = node as HTMLElement

    if (element.dataset.articleRemove === 'true') return ''

    const content = Array.from(element.childNodes).map(walk).join('')

    if (element.tagName === 'B' || element.tagName === 'STRONG') {
      return `**${content}**`
    }

    return content
  }

  return Array.from(root.childNodes).map(walk).join('').trim()
}

const getProductImage = (product?: Product) =>
  product?.images?.[0]?.image_url || product?.image_url || ''

const getImageAlignStyle = (align: TextAlign) => {
  if (align === 'center') {
    return 'resize: horizontal; overflow: auto; width: 70%; display: block; margin-left: auto; margin-right: auto;'
  }
  if (align === 'right') {
    return 'resize: horizontal; overflow: auto; width: 70%; display: block; margin-left: auto; margin-right: 0;'
  }
  if (align === 'justify') {
    return 'resize: horizontal; overflow: auto; width: 100%; display: block; margin-left: 0; margin-right: 0;'
  }

  return 'resize: horizontal; overflow: auto; width: 70%; display: block; margin-left: 0; margin-right: auto;'
}

const createImageHtml = (
  src: string,
  caption = '',
  align: TextAlign = 'justify',
) => {
  const safeSrc = escapeAttr(src)
  const safeCaption = escapeAttr(caption)

  return `
    <figure class="article-doc-image group relative my-6 max-w-full rounded-md border border-slate-200 bg-white p-2" contenteditable="false" data-align="${align}" data-article-block="image" data-caption="${safeCaption}" data-src="${safeSrc}" style="${getImageAlignStyle(
    align,
  )}">
      <img alt="${
        safeCaption || 'Ảnh trong bài'
      }" class="aspect-[16/9] w-full rounded-md object-cover" src="${safeSrc}" />
      <span class="absolute right-2 top-2 hidden rounded-md bg-rose-500 p-2 text-white shadow-lg group-[.is-selected]:block" data-article-remove="true"><svg aria-hidden="true" class="h-4 w-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 16H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></span>
    </figure>
  `
}

const createProductHtml = (
  productId: string,
  productById: Map<string, Product>,
) => {
  const product = productById.get(productId)
  const imageUrl = getProductImage(product)

  return `
    <div class="article-doc-product group relative my-6 flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3" contenteditable="false" data-article-block="product" data-product-id="${escapeAttr(
      productId,
    )}">
      <div class="flex h-11 w-11 items-center justify-center rounded-md bg-white text-brand-mint">
        ${
          imageUrl
            ? `<img alt="${escapeAttr(
                product?.name || 'Sản phẩm',
              )}" class="h-full w-full rounded-md object-cover" src="${escapeAttr(
                imageUrl,
              )}" />`
            : '<span class="text-sm font-black">SP</span>'
        }
      </div>
      <div class="min-w-0 flex-1">
        <p class="line-clamp-1 text-sm font-black text-slate-900">${escapeHtml(
          product?.name || productId,
        )}</p>
        <p class="text-xs font-semibold text-slate-400">${escapeHtml(
          productId,
        )}</p>
      </div>
      <span class="absolute right-2 top-2 hidden rounded-md bg-rose-500 p-2 text-white shadow-lg group-[.is-selected]:block" data-article-remove="true"><svg aria-hidden="true" class="h-4 w-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 16H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></span>
    </div>
  `
}

const contentToHtml = (content: string, productById: Map<string, Product>) => {
  const blocks = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)

  if (!blocks.length) return '<p><br /></p>'

  return blocks
    .map((block) => {
      const alignMatch = block.match(alignPattern)
      const textAlign = (alignMatch?.[1] || 'left') as TextAlign
      const contentBlock = alignMatch?.[2]?.trim() || block

      const imageMatch = contentBlock.match(imagePattern)
      if (imageMatch) {
        return createImageHtml(
          imageMatch[1]?.trim() || '',
          imageMatch[2]?.trim() || '',
          textAlign,
        )
      }

      const productMatch = contentBlock.match(productPattern)
      if (productMatch) {
        return createProductHtml(productMatch[1]?.trim() || '', productById)
      }

      const headingMatch = contentBlock.match(headingPattern)
      if (headingMatch)
        return withTextAlign(
          `<h3>${markdownToHtml(headingMatch[1] || '')}</h3>`,
          textAlign,
        )

      const subheadingMatch = contentBlock.match(subheadingPattern)
      if (subheadingMatch) {
        return withTextAlign(
          `<h3>${markdownToHtml(subheadingMatch[1] || '')}</h3>`,
          textAlign,
        )
      }

      return withTextAlign(`<p>${markdownToHtml(contentBlock)}</p>`, textAlign)
    })
    .join('')
}

const serializeEditor = (editor: HTMLElement) => {
  return Array.from(editor.childNodes)
    .map((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent?.trim() || ''
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return ''

      const element = node as HTMLElement
      const blockType = element.dataset.articleBlock

      if (blockType === 'image') {
        const src = element.dataset.src || ''
        const caption = element.dataset.caption || ''
        const align = element.dataset.align || ''
        const serialized = `[image:${src}${
          caption.trim() ? `|${caption.trim()}` : ''
        }]`

        if (!src) return ''

        return ['center', 'right', 'left'].includes(align)
          ? `[align:${align}:${serialized}]`
          : serialized
      }

      if (blockType === 'product') {
        const productId = element.dataset.productId || ''
        return productId ? `[product:${productId}]` : ''
      }

      const text = htmlToMarkdown(element.innerHTML)
      if (!text) return ''

      const textAlign = element.style.textAlign as TextAlign
      const normalizedAlign = ['center', 'right', 'justify'].includes(textAlign)
        ? textAlign
        : ''
      const serialized =
        element.tagName === 'H3' ? `[subheading:${text}]` : text

      return normalizedAlign
        ? `[align:${normalizedAlign}:${serialized}]`
        : serialized
    })
    .filter(Boolean)
    .join('\n\n')
}

interface ArticleEditorProps {
  value: string
  products: Product[]
  onChange: (value: string) => void
}

export function ArticleEditor({
  value,
  products,
  onChange,
}: ArticleEditorProps) {
  const [currentStyle, setCurrentStyle] = useState<TextBlockType>('paragraph')
  const [currentAlign, setCurrentAlign] = useState<TextAlign>('left')
  const [isUploading, setIsUploading] = useState(false)
  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false)
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const lastValueRef = useRef(value)
  const savedSelectionRef = useRef<Range | null>(null)
  const selectedImageRef = useRef<HTMLElement | null>(null)
  const selectedObjectRef = useRef<HTMLElement | null>(null)

  const productById = useMemo(() => {
    return new Map(
      products.flatMap((product) => [
        [product.id, product],
        [product.public_id, product],
      ]),
    )
  }, [products])

  useEffect(() => {
    if (!editorRef.current || value === lastValueRef.current) return

    editorRef.current.innerHTML = contentToHtml(value, productById)
    lastValueRef.current = value
  }, [productById, value])

  useEffect(() => {
    if (!editorRef.current || editorRef.current.innerHTML.trim()) return

    editorRef.current.innerHTML = contentToHtml(value, productById)
  }, [productById, value])

  const commitEditor = () => {
    if (!editorRef.current) return

    const nextValue = serializeEditor(editorRef.current)
    lastValueRef.current = nextValue
    onChange(nextValue)
  }

  const focusEditor = () => {
    editorRef.current?.focus()
  }

  const clearSelectedObject = () => {
    selectedImageRef.current = null
    selectedObjectRef.current?.classList.remove(
      'is-selected',
      'ring-2',
      'ring-brand-mint',
    )
    selectedObjectRef.current = null
  }

  const selectObject = (element: HTMLElement) => {
    selectedObjectRef.current?.classList.remove(
      'is-selected',
      'ring-2',
      'ring-brand-mint',
    )
    selectedObjectRef.current = element
    element.classList.add('is-selected', 'ring-2', 'ring-brand-mint')
  }

  const saveSelection = () => {
    const selection = window.getSelection()
    if (!selection?.rangeCount) return

    const range = selection.getRangeAt(0)
    if (!editorRef.current?.contains(range.commonAncestorContainer)) return

    clearSelectedObject()
    savedSelectionRef.current = range.cloneRange()
  }

  const restoreSelection = () => {
    const selection = window.getSelection()
    if (!selection || !savedSelectionRef.current) return

    selection.removeAllRanges()
    selection.addRange(savedSelectionRef.current)
  }

  const insertHtmlAtCursor = (html: string) => {
    focusEditor()
    restoreSelection()
    document.execCommand('insertHTML', false, `${html}<p><br /></p>`)
    commitEditor()
  }

  const applyTextStyle = (style: TextBlockType) => {
    focusEditor()
    restoreSelection()
    document.execCommand(
      'formatBlock',
      false,
      style === 'subheading' ? 'h3' : 'p',
    )
    setCurrentStyle(style)
    commitEditor()
  }

  const applyTextAlign = (align: TextAlign) => {
    if (selectedImageRef.current) {
      selectedImageRef.current.dataset.align = align
      selectedImageRef.current.setAttribute('style', getImageAlignStyle(align))
      setCurrentAlign(align)
      commitEditor()
      return
    }

    focusEditor()
    restoreSelection()
    document.execCommand(
      {
        left: 'justifyLeft',
        center: 'justifyCenter',
        right: 'justifyRight',
        justify: 'justifyFull',
      }[align],
    )
    setCurrentAlign(align)
    commitEditor()
  }

  const applyBold = () => {
    focusEditor()
    restoreSelection()
    document.execCommand('bold')
    commitEditor()
  }

  const uploadInlineImage = async (file: File) => {
    if (!file.type.startsWith('image/')) return

    setIsUploading(true)
    try {
      const [uploads, error] = await imageModel.uploadCloudinary(
        [file],
        ImageType.POST,
      )
      if (error || !uploads?.[0]?.url) {
        throw new Error(error?.message || 'Không thể tải ảnh')
      }

      insertHtmlAtCursor(createImageHtml(uploads[0].url))
    } catch (error: any) {
      toast.error(error.message || 'Không thể tải ảnh')
    } finally {
      setIsUploading(false)
    }
  }

  const syncCurrentStyle = () => {
    const selection = window.getSelection()
    const node = selection?.anchorNode
    const element =
      node?.nodeType === Node.ELEMENT_NODE
        ? (node as HTMLElement)
        : node?.parentElement

    const block = element?.closest('p,h3') as HTMLElement | null

    setCurrentStyle(element?.closest('h3') ? 'subheading' : 'paragraph')
    setCurrentAlign((block?.style.textAlign as TextAlign) || 'left')
  }

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    const imageFile = Array.from(event.clipboardData.files).find((file) =>
      file.type.startsWith('image/'),
    )

    if (!imageFile) {
      window.setTimeout(commitEditor)
      return
    }

    event.preventDefault()
    uploadInlineImage(imageFile)
  }

  const handleClick = () => {
    saveSelection()
    syncCurrentStyle()
  }

  const handleEditorClick = (event: MouseEvent<HTMLDivElement>) => {
    const removeButton = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-article-remove="true"]',
    )

    if (removeButton) {
      removeButton.closest('[data-article-block]')?.remove()
      clearSelectedObject()
      commitEditor()
      return
    }

    const objectBlock = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-article-block]',
    )

    if (objectBlock) {
      selectObject(objectBlock)
      if (objectBlock.dataset.articleBlock === 'image') {
        selectedImageRef.current = objectBlock
        setCurrentAlign((objectBlock.dataset.align as TextAlign) || 'justify')
      } else {
        selectedImageRef.current = null
      }
      return
    }

    clearSelectedObject()
    handleClick()
  }

  const handleInput = () => {
    saveSelection()
    commitEditor()
  }

  const openProductPicker = () => {
    saveSelection()
    setIsProductPickerOpen(true)
  }

  const insertProduct = (product: Product) => {
    insertHtmlAtCursor(
      createProductHtml(product.public_id || product.id, productById),
    )
    setIsProductPickerOpen(false)
  }

  return (
    <>
      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-3">
          <select
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 outline-none"
            value={currentStyle}
            onChange={(event) =>
              applyTextStyle(event.target.value as TextBlockType)
            }
            onMouseDown={saveSelection}
          >
            <option value="paragraph">Thường</option>
            <option value="subheading">Tiêu đề nhỏ</option>
          </select>

          <button
            className="rounded-md border border-slate-200 bg-white p-2 text-slate-700 hover:text-brand-mint"
            type="button"
            onMouseDown={(event) => {
              event.preventDefault()
              applyBold()
            }}
          >
            <Bold className="h-4 w-4" />
          </button>

          <div className="flex overflow-hidden rounded-md border border-slate-200 bg-white">
            {[
              {
                align: 'left' as TextAlign,
                icon: AlignLeft,
                label: 'Căn trái',
              },
              {
                align: 'center' as TextAlign,
                icon: AlignCenter,
                label: 'Căn giữa',
              },
              {
                align: 'right' as TextAlign,
                icon: AlignRight,
                label: 'Căn phải',
              },
              {
                align: 'justify' as TextAlign,
                icon: AlignJustify,
                label: 'Căn đều',
              },
            ].map(({ align, icon: Icon, label }) => (
              <button
                key={align}
                aria-label={label}
                className={`p-2 transition hover:text-brand-mint ${
                  currentAlign === align
                    ? 'bg-brand-mint text-white hover:text-white'
                    : 'text-slate-700'
                }`}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault()
                  applyTextAlign(align)
                }}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          <button
            className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:text-brand-mint disabled:opacity-50"
            disabled={isUploading}
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onMouseDown={saveSelection}
          >
            <ImagePlus className="h-4 w-4" />
            {isUploading ? 'Đang tải ảnh' : 'Ảnh'}
          </button>

          <button
            className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:text-brand-mint"
            type="button"
            onClick={openProductPicker}
            onMouseDown={saveSelection}
          >
            <PackagePlus className="h-4 w-4" />
            Chèn sản phẩm
          </button>

          <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-slate-400">
            <PackagePlus className="h-4 w-4" />
            Soạn trực tiếp trên trang
          </div>

          <input
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            type="file"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) uploadInlineImage(file)
              event.target.value = ''
            }}
          />
        </div>

        <div
          ref={editorRef}
          aria-label="Nội dung bài viết"
          aria-multiline="true"
          className="article-doc-editor min-h-[560px] px-8 py-10 text-base font-medium leading-8 text-slate-700 outline-none [&_h3]:mb-4 [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-black [&_h3]:leading-8 [&_h3]:text-slate-950 [&_p]:mb-5 [&_p]:min-h-8"
          role="textbox"
          tabIndex={0}
          contentEditable
          suppressContentEditableWarning
          onClick={handleEditorClick}
          onInput={handleInput}
          onKeyUp={() => {
            saveSelection()
            syncCurrentStyle()
          }}
          onMouseUp={() => {
            saveSelection()
            syncCurrentStyle()
          }}
          onPaste={handlePaste}
        />
      </div>

      <ProductPickerDialog
        isOpen={isProductPickerOpen}
        products={products}
        title="Chèn sản phẩm"
        onOpenChange={setIsProductPickerOpen}
        onSelectProduct={insertProduct}
      />
    </>
  )
}
