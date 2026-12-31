import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useContact, useProfile } from '../hooks/usePortfolio'
import { api } from '../lib/api'
import { Icon } from './Icon'

type FieldErrors = {
  name?: string
  email?: string
  message?: string
}

const MAX_MESSAGE = 2000

export function Contact() {
  const { data: contact, isLoading } = useContact()
  const { data: profile } = useProfile()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const sendMutation = useMutation({
    mutationFn: (input: { name: string; email: string; message: string }) =>
      api.sendMessage(input),
  })

  function validateField(field: keyof FieldErrors, value: string): string | undefined {
    const trimmed = value.trim()
    if (field === 'name' && trimmed.length < 2) {
      return 'Enter your name with at least 2 characters.'
    }
    if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Enter a valid email address.'
    }
    if (field === 'message') {
      if (trimmed.length < 10) {
        return 'Enter a message with at least 10 characters.'
      }
      if (value.length > MAX_MESSAGE) {
        return `Message must be ${MAX_MESSAGE} characters or fewer.`
      }
    }
    return undefined
  }

  function handleBlur(field: keyof FieldErrors, value: string) {
    const err = validateField(field, value)
    setErrors((prev) => ({ ...prev, [field]: err }))
  }

  function handleFieldChange(field: keyof FieldErrors, value: string) {
    if (field === 'name') setName(value)
    if (field === 'email') setEmail(value)
    if (field === 'message') setMessage(value)

    if (errors[field]) {
      const nextErr = validateField(field, value)
      setErrors((prev) => ({ ...prev, [field]: nextErr }))
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FieldErrors = {
      name: validateField('name', name),
      email: validateField('email', email),
      message: validateField('message', message),
    }
    setErrors(nextErrors)

    if (nextErrors.name) {
      nameRef.current?.focus()
      setStatusMessage(null)
      return
    }
    if (nextErrors.email) {
      emailRef.current?.focus()
      setStatusMessage(null)
      return
    }
    if (nextErrors.message) {
      messageRef.current?.focus()
      setStatusMessage(null)
      return
    }

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()

    sendMutation.mutate(
      { name: trimmedName, email: trimmedEmail, message: trimmedMessage },
      {
        onSuccess: () => {
          setName('')
          setEmail('')
          setMessage('')
          setErrors({})
          setStatusMessage(`Message sent from ${trimmedName}. I reply within 24 hours.`)
        },
        onError: () => {
          const recipient = contact?.email ?? profile?.email ?? 'vijay.dvk96@gmail.com'
          const subject = encodeURIComponent(`Portfolio enquiry from ${trimmedName}`)
          const body = encodeURIComponent(
            `From: ${trimmedName} (${trimmedEmail})\n\n${trimmedMessage}`,
          )
          window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`
          setStatusMessage('Opening your email client with the draft message.')
        },
      },
    )
  }

  async function handleCopyEmail() {
    const targetEmail = contact?.email ?? profile?.email ?? 'vijay.dvk96@gmail.com'
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(targetEmail)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      window.location.href = `mailto:${targetEmail}`
    }
  }

  const emailAddr = contact?.email ?? profile?.email ?? 'vijay.dvk96@gmail.com'

  return (
    <section id="contact" className="section contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <header className="section__header">
          <span className="section__eyebrow caption-4">06 / Contact</span>
          <h2 id="contact-heading" className="section__title heading-3">
            Start a conversation
          </h2>
          <p className="section__subtitle body-3">
            {isLoading || !contact
              ? 'Loading contact details.'
              : `${contact.availability}. ${contact.responseTime}.`}
          </p>
        </header>

        <div className="contact-grid">
          <div className="contact-info-card">
            <div className="contact-info-list">
              <div className="contact-info-item">
                <span className="contact-info-item__icon" aria-hidden="true">
                  <Icon name="FaEnvelope" size={16} />
                </span>
                <div className="contact-info-item__body">
                  <p className="contact-info-item__label caption-4">Email</p>
                  <p className="contact-info-item__val body-5">{emailAddr}</p>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm button-sm"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                >
                  <Icon name={copiedEmail ? 'FaCheck' : 'FaRegCopy'} size={14} />
                  <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {contact?.phone && (
                <div className="contact-info-item">
                  <span className="contact-info-item__icon" aria-hidden="true">
                    <Icon name="FaPhone" size={16} />
                  </span>
                  <div className="contact-info-item__body">
                    <p className="contact-info-item__label caption-4">Phone</p>
                    <p className="contact-info-item__val body-5">{contact.phone}</p>
                  </div>
                </div>
              )}

              {contact?.location && (
                <div className="contact-info-item">
                  <span className="contact-info-item__icon" aria-hidden="true">
                    <Icon name="FaLocationDot" size={16} />
                  </span>
                  <div className="contact-info-item__body">
                    <p className="contact-info-item__label caption-4">Location</p>
                    <p className="contact-info-item__val body-5">{contact.location}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="dev-card__footer">
              <span className="caption-4 contact-info-item__label">Profiles</span>
              <div className="dev-card__socials">
                {(contact?.github ?? profile?.github) && (
                  <a
                    href={contact?.github ?? profile?.github ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="dev-card__social"
                    aria-label="GitHub profile"
                  >
                    <Icon name="FaGithub" size={18} />
                  </a>
                )}
                {(contact?.linkedin ?? profile?.linkedin) && (
                  <a
                    href={contact?.linkedin ?? profile?.linkedin ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="dev-card__social"
                    aria-label="LinkedIn profile"
                  >
                    <Icon name="FaLinkedinIn" size={18} />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="contact-form-card">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="contact-field">
                <label htmlFor="contact-name" className="contact-field__label body-5">
                  Name <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameRef}
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  className="contact-field__input body-3"
                  placeholder="Your full name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={(e) => handleBlur('name', e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                />
                {errors.name && (
                  <p id="contact-name-error" className="contact-field__error caption-2" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email" className="contact-field__label body-5">
                  Email <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={emailRef}
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  className="contact-field__input body-3"
                  placeholder="you@company.com"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={(e) => handleBlur('email', e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                />
                {errors.email && (
                  <p id="contact-email-error" className="contact-field__error caption-2" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="contact-field">
                <div className="contact-field__meta">
                  <label htmlFor="contact-message" className="contact-field__label body-5">
                    Message <span aria-hidden="true">*</span>
                  </label>
                  <span className="caption-4" aria-live="polite">
                    {message.length}/{MAX_MESSAGE}
                  </span>
                </div>
                <textarea
                  ref={messageRef}
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={MAX_MESSAGE}
                  className="contact-field__textarea body-3"
                  placeholder="Share details about the role, project scope, or timeline."
                  value={message}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  onBlur={(e) => handleBlur('message', e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                />
                {errors.message && (
                  <p id="contact-message-error" className="contact-field__error caption-2" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              {statusMessage && (
                <div className="contact-status body-6" role="status" aria-live="polite">
                  {statusMessage}
                </div>
              )}

              <button
                type="submit"
                className="btn btn--primary button-md"
                disabled={sendMutation.isPending}
              >
                <span>{sendMutation.isPending ? 'Sending message' : 'Send message'}</span>
                <Icon name="FaPaperPlane" size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
