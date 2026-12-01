'use client'

import { CheckCircle2 } from 'lucide-react'
import { useActionState, useEffect, useRef, useState } from 'react'

import { submitInquiry, type InquiryFormState } from '@/actions/submit-inquiry'
import type { Dictionary } from '@/i18n/dictionaries/en'
import { honeypotFieldName, inquiryTypes, type InquiryField } from '@/lib/inquiry-schema'

const initialState: InquiryFormState = { status: 'idle', invalidFields: [], values: {} }

interface InquiryFormProps {
  labels: Dictionary['form']
}

interface TextFieldProps {
  name: InquiryField
  label: string
  type?: 'text' | 'email' | 'tel'
  autoComplete: string
  required?: boolean
  optionalLabel: string
  /** Restores what the visitor typed after a failed submit. */
  defaultValue?: string
  error?: string
}

function TextField({
  name,
  label,
  type = 'text',
  autoComplete,
  required,
  optionalLabel,
  defaultValue,
  error,
}: TextFieldProps) {
  const id = `inquiry-${name}`
  return (
    <div>
      <label className="field-label" htmlFor={id}>
        {label}
        {!required && <span className="font-normal text-ink-soft"> ({optionalLabel})</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field"
      />
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

export function InquiryForm({ labels }: InquiryFormProps) {
  const [state, formAction, pending] = useActionState(submitInquiry, initialState)
  // The success panel is dismissed for one result only; the next result shows again.
  const [dismissedResult, setDismissedResult] = useState<InquiryFormState | null>(null)
  const dismissed = dismissedResult === state
  const feedback = useRef<HTMLParagraphElement>(null)

  // A new result moves focus to its message, so screen-reader users hear it.
  useEffect(() => {
    if (state.status !== 'idle') feedback.current?.focus()
  }, [state])

  const errorFor = (field: InquiryField) =>
    state.status === 'invalid' && state.invalidFields.includes(field)
      ? labels.errors.fields[field]
      : undefined

  if (state.status === 'success' && !dismissed) {
    return (
      <div className="card p-6 tab:p-8">
        <CheckCircle2 aria-hidden="true" className="size-9 text-steel-deep" />
        <p ref={feedback} tabIndex={-1} role="status" className="display-md mt-4 outline-none">
          {labels.success}
        </p>
        <button type="button" className="button button--ghost mt-6" onClick={() => setDismissedResult(state)}>
          {labels.sendAnother}
        </button>
      </div>
    )
  }

  const failure =
    state.status === 'invalid' || state.status === 'rate-limited' || state.status === 'error'
      ? labels.errors[state.status]
      : undefined

  return (
    <form action={formAction} className="card grid gap-4 p-5 tab:p-8" noValidate>
      <h3 className="display-md">{labels.title}</h3>

      <fieldset>
        <legend className="field-label">{labels.type}</legend>
        <div className="flex flex-wrap gap-2">
          {inquiryTypes.map((type, index) => (
            <label
              key={type}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line bg-white px-4 text-sm font-semibold has-checked:border-steel-deep has-checked:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-steel-deep"
            >
              <input
                type="radio"
                name="type"
                value={type}
                defaultChecked={state.values.type ? state.values.type === type : index === 0}
                className="size-4 accent-steel-deep"
              />
              {labels.types[type]}
            </label>
          ))}
        </div>
        {errorFor('type') && <p className="field-error">{errorFor('type')}</p>}
      </fieldset>

      <div className="grid gap-4 tab:grid-cols-2">
        <TextField
          name="name"
          label={labels.name}
          autoComplete="name"
          required
          optionalLabel={labels.optional}
          defaultValue={state.values.name}
          error={errorFor('name')}
        />
        <TextField
          name="company"
          label={labels.company}
          autoComplete="organization"
          optionalLabel={labels.optional}
          defaultValue={state.values.company}
          error={errorFor('company')}
        />
        <TextField
          name="email"
          label={labels.email}
          type="email"
          autoComplete="email"
          required
          optionalLabel={labels.optional}
          defaultValue={state.values.email}
          error={errorFor('email')}
        />
        <TextField
          name="phone"
          label={labels.phone}
          type="tel"
          autoComplete="tel"
          optionalLabel={labels.optional}
          defaultValue={state.values.phone}
          error={errorFor('phone')}
        />
      </div>

      <TextField
        name="country"
        label={labels.country}
        autoComplete="country-name"
        optionalLabel={labels.optional}
        defaultValue={state.values.country}
          error={errorFor('country')}
      />

      <div>
        <label className="field-label" htmlFor="inquiry-message">
          {labels.message}
        </label>
        <textarea
          id="inquiry-message"
          name="message"
          rows={4}
          required
          defaultValue={state.values.message}
          aria-invalid={errorFor('message') ? 'true' : undefined}
          aria-describedby={errorFor('message') ? 'inquiry-message-error' : undefined}
          className="field resize-y"
        />
        {errorFor('message') && (
          <p id="inquiry-message-error" className="field-error">
            {errorFor('message')}
          </p>
        )}
      </div>

      {/* Hidden from people; bots that fill every field reveal themselves here. */}
      <div aria-hidden="true" className="absolute -left-[200vw] size-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name={honeypotFieldName} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {failure && (
        <p ref={feedback} tabIndex={-1} role="alert" className="field-error text-[0.9rem] outline-none">
          {failure}
        </p>
      )}

      <button type="submit" className="button button--primary justify-self-start" disabled={pending}>
        {pending ? labels.sending : labels.submit}
      </button>
    </form>
  )
}
