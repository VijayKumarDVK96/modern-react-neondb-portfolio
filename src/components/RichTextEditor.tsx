import { useEffect, useRef } from 'react'

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  id?: string
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write project description…',
  id,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const isInternalChange = useRef(false)

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    if (isInternalChange.current) {
      isInternalChange.current = false
      return
    }
    if (el.innerHTML !== value) {
      el.innerHTML = value || ''
    }
  }, [value])

  function exec(command: string, arg?: string) {
    editorRef.current?.focus()
    document.execCommand(command, false, arg)
    if (editorRef.current) {
      isInternalChange.current = true
      onChange(editorRef.current.innerHTML)
    }
  }

  function handleLink() {
    const url = window.prompt('Enter URL (https://...)')
    if (url) {
      exec('createLink', url)
    }
  }

  function handleInput() {
    if (!editorRef.current) return
    isInternalChange.current = true
    onChange(editorRef.current.innerHTML)
  }

  return (
    <div className="wysiwyg">
      <div className="wysiwyg__toolbar" role="toolbar" aria-label="Formatting options">
        <button type="button" onClick={() => exec('bold')} title="Bold" aria-label="Bold">
          <strong>B</strong>
        </button>
        <button type="button" onClick={() => exec('italic')} title="Italic" aria-label="Italic">
          <em>I</em>
        </button>
        <button type="button" onClick={() => exec('underline')} title="Underline" aria-label="Underline">
          <u>U</u>
        </button>
        <span className="wysiwyg__divider" aria-hidden="true" />
        <button type="button" onClick={() => exec('formatBlock', 'H2')} title="Heading 2">
          H2
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'H3')} title="Heading 3">
          H3
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'P')} title="Paragraph">
          P
        </button>
        <span className="wysiwyg__divider" aria-hidden="true" />
        <button type="button" onClick={() => exec('insertUnorderedList')} title="Bullet List">
          • List
        </button>
        <button type="button" onClick={() => exec('insertOrderedList')} title="Numbered List">
          1. List
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'BLOCKQUOTE')} title="Quote">
          “ ”
        </button>
        <button type="button" onClick={handleLink} title="Insert Link">
          Link
        </button>
        <span className="wysiwyg__divider" aria-hidden="true" />
        <button type="button" onClick={() => exec('removeFormat')} title="Clear Formatting">
          Clear
        </button>
      </div>

      <div
        id={id}
        ref={editorRef}
        className="wysiwyg__editor"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={handleInput}
      />
    </div>
  )
}
