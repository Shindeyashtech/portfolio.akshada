import { useEffect, useRef, useState } from 'react'
import { actions, useStore } from '../store'
import { portfolioData } from '../data/portfolioData'
import { copyText } from '../lib/clipboard'

function CopyRow({ label, value, href }: { label: string; value: string; href: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const copy = async () => {
    setState((await copyText(value)) ? 'ok' : 'fail')
    setTimeout(() => setState('idle'), 1800)
  }
  return (
    <div className="copyrow">
      <div>
        <small>{label}</small>
        <a href={href}>{value}</a>
      </div>
      <button className="btn ghost small" onClick={copy} aria-live="polite">
        {state === 'ok' ? 'Copied ✓' : state === 'fail' ? 'Press Ctrl/⌘+C' : 'Copy'}
      </button>
    </div>
  )
}

export function ContactPanel() {
  const open = useStore((s) => s.contactOpen)
  const { contact } = portfolioData
  const firstRef = useRef<HTMLButtonElement>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'mailto' | 'error'>('idle')

  useEffect(() => {
    if (open) {
      setStatus('idle')
      firstRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const data = Object.fromEntries(f.entries()) as Record<string, string>
    if (contact.formEndpoint) {
      setStatus('sending')
      try {
        const r = await fetch(contact.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        setStatus(r.ok ? 'sent' : 'error')
      } catch {
        setStatus('error')
      }
      return
    }
    const subject = encodeURIComponent(`${data.type} — enquiry from ${data.name}`)
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name}\n${data.email}`)
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
    setStatus('mailto')
  }

  return (
    <div className={`modal ${open ? 'open' : ''}`} aria-hidden={!open} onMouseDown={(e) => e.target === e.currentTarget && actions.closeContact()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-label={contact.heading}>
        <div className="drawer-top">
          <h2>{contact.heading}</h2>
          <button ref={firstRef} className="icon-btn" onClick={actions.closeContact} aria-label="Close contact form">
            ✕
          </button>
        </div>
        <p className="lead">Commissions, hand-painted fabrics, collaborations — say hello.</p>

        <CopyRow label="Email" value={contact.email} href={`mailto:${contact.email}`} />
        <CopyRow label="Phone" value={contact.phone} href={`tel:${contact.phone.replace(/\s/g, '')}`} />

        <form onSubmit={submit}>
          <div className="grid2">
            <label>
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Your email
              <input name="email" type="email" required autoComplete="email" />
            </label>
          </div>
          <label>
            I’m interested in
            <select name="type" defaultValue={contact.inquiryTypes[0]}>
              {contact.inquiryTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Message
            <textarea name="message" rows={4} required placeholder="Tell me about your idea — size, fabric, colours, timeline…" />
          </label>
          <button className="btn full" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send enquiry'}
          </button>
          <p className="form-note" role="status">
            {status === 'sent' && 'Thank you — your message is on its way. ✦'}
            {status === 'mailto' && 'Your email app should open with the message ready. If not, copy the address above.'}
            {status === 'error' && 'Something went wrong — please email directly using the address above.'}
            {status === 'idle' && (contact.formEndpoint ? '' : 'This opens your email app with the message filled in.')}
          </p>
        </form>

        <div className="socials">
          {contact.socials.map((s) =>
            s.url ? (
              <a key={s.label} href={s.url} target="_blank" rel="noreferrer noopener" className="chip-link">
                {s.label}
              </a>
            ) : (
              <span key={s.label} className="chip-link disabled" title="Link coming soon">
                {s.label} · soon
              </span>
            ),
          )}
        </div>
      </section>
    </div>
  )
}
