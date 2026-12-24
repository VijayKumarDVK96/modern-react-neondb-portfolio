import { useState } from 'react'
import { useUpdateContactMutation } from '../../hooks/useAdminPortfolio'
import type { Contact } from '../../lib/api'
import {
  calculateExperienceFromJoining,
  validateContact,
  type ContactFormValues,
  type FieldErrors,
} from '../../lib/validators'
import { Icon } from '../Icon'
import { AdminFieldWrapper } from './AdminField'

type ContactDetailsFormProps = {
  contact: Contact | undefined
  isLoading: boolean
}

function toContactForm(contact?: Contact): ContactFormValues {
  return {
    name: contact?.name ?? '',
    dateOfBirth: contact?.dateOfBirth ?? '',
    location: contact?.location ?? '',
    dateOfJoining: contact?.dateOfJoining ?? '',
    github: contact?.github ?? '',
    linkedin: contact?.linkedin ?? '',
    email: contact?.email ?? '',
    phone: contact?.phone ?? '',
  }
}

export function ContactDetailsForm({ contact, isLoading }: ContactDetailsFormProps) {
  const [form, setForm] = useState<ContactFormValues>(() => toContactForm(contact))
  const [errors, setErrors] = useState<FieldErrors<ContactFormValues>>({})
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const updateMutation = useUpdateContactMutation()

  function setField<K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const nextErrors = validateContact(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setBanner(null)
    try {
      await updateMutation.mutateAsync({
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth.trim() || null,
        location: form.location.trim(),
        dateOfJoining: form.dateOfJoining.trim() || null,
        github: form.github.trim() || null,
        linkedin: form.linkedin.trim() || null,
        email: form.email.trim(),
        phone: form.phone.trim() || null,
      })
      setBanner({ type: 'success', text: 'Contact details updated successfully.' })
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update contact details.',
      })
    }
  }

  const calculatedExperience = calculateExperienceFromJoining(form.dateOfJoining)

  if (isLoading && !contact) {
    return <p className="admin-muted">Loading contact details…</p>
  }

  return (
    <div className="admin-panel-section">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-section-title">Contact Details</h2>
          <p className="admin-section-subtitle">
            Manage personal details, social URLs, and joining date for automatic experience calculation.
          </p>
        </div>
        <div className="admin-exp-badge">
          <span>Calculated Experience:</span>
          <strong>{calculatedExperience}</strong>
        </div>
      </div>

      {banner && (
        <div className={`admin-alert ${banner.type}`} role="status">
          <Icon
            name={banner.type === 'success' ? 'FaCircleCheck' : 'FaCircleExclamation'}
            size={15}
          />
          <span>{banner.text}</span>
        </div>
      )}

      <form className="admin-form-card" onSubmit={handleSubmit} noValidate>
        <div className="admin-form-grid">
          <AdminFieldWrapper id="contact-name" label="Full Name" required error={errors.name}>
            <input
              id="contact-name"
              className="admin-input"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Vijay Kumar DVK"
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper id="contact-email" label="Email" required error={errors.email}>
            <input
              id="contact-email"
              type="email"
              className="admin-input"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="vijay.dvk96@gmail.com"
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper id="contact-phone" label="Phone Number" error={errors.phone}>
            <input
              id="contact-phone"
              type="tel"
              className="admin-input"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="+91 98765 43210"
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper id="contact-location" label="Location" required error={errors.location}>
            <input
              id="contact-location"
              className="admin-input"
              value={form.location}
              onChange={(e) => setField('location', e.target.value)}
              placeholder="Bengaluru, Karnataka, India"
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper id="contact-dob" label="Date of Birth" error={errors.dateOfBirth}>
            <input
              id="contact-dob"
              type="date"
              className="admin-input"
              value={form.dateOfBirth}
              onChange={(e) => setField('dateOfBirth', e.target.value)}
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper
            id="contact-doj"
            label="Date of Joining"
            hint={`Calculated experience: ${calculatedExperience}`}
            error={errors.dateOfJoining}
          >
            <input
              id="contact-doj"
              type="date"
              className="admin-input"
              value={form.dateOfJoining}
              onChange={(e) => setField('dateOfJoining', e.target.value)}
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper id="contact-github" label="GitHub Link" error={errors.github}>
            <input
              id="contact-github"
              type="url"
              className="admin-input"
              value={form.github}
              onChange={(e) => setField('github', e.target.value)}
              placeholder="https://github.com/VijayKumarDVK96"
            />
          </AdminFieldWrapper>

          <AdminFieldWrapper
            id="contact-linkedin"
            label="LinkedIn Profile URL"
            error={errors.linkedin}
          >
            <input
              id="contact-linkedin"
              type="url"
              className="admin-input"
              value={form.linkedin}
              onChange={(e) => setField('linkedin', e.target.value)}
              placeholder="https://linkedin.com/in/..."
            />
          </AdminFieldWrapper>
        </div>

        <div className="admin-form-actions">
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Saving…' : 'Save Contact Details'}
          </button>
        </div>
      </form>
    </div>
  )
}
