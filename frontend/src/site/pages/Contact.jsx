import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone, Mail, MessageCircle, ChevronDown, Check, AlertTriangle, Send, Clock } from 'lucide-react';
import { COUNTRIES, SUBJECT_OPTIONS } from '../../constants';
import { CHURCH } from '../content';
import { GATHERINGS } from '../lib/time';
import { PageHero, Reveal, Tilt, Eyebrow } from '../ui/motion';
import { NextGathering } from '../ui/blocks';
import { scrollToEl } from '../ui/chrome';
import { useDraft } from '../lib/useDraft';
import { API_BASE_URL } from '../../lib/api';

const QUICK = [
  { icon: Phone, label: 'Call us', phones: CHURCH.phones },
  { icon: MessageCircle, label: 'WhatsApp', value: 'Message us instantly', href: `https://wa.me/${CHURCH.whatsapp}`, external: true },
  { icon: Mail, label: 'Email', value: CHURCH.email, href: `mailto:${CHURCH.email}` },
];

const CountryPicker = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const ref = useRef(null);
  const current = COUNTRIES.find((c) => c.code === value) || { code: '+968', name: 'Oman' };
  const list = useMemo(() => {
    const t = term.toLowerCase();
    return COUNTRIES.filter((c) => !t || c.name.toLowerCase().includes(t) || c.code.includes(t));
  }, [term]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) { setOpen(false); setTerm(''); } };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  return (
    <div className="country" ref={ref}>
      <button type="button" className="field country-btn" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}>
        <span className="mono">{current.code}</span><span className="country-name">{current.name}</span><ChevronDown size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="country-pop glass" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <input className="field" autoFocus placeholder="Search countries…" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search countries" />
            <ul role="listbox">
              {list.map((c) => (
                <li key={`${c.code}-${c.name}`}>
                  <button type="button" role="option" aria-selected={c.code === value} className={c.code === value ? 'is-active' : ''} onClick={() => { onChange(c.code); setOpen(false); setTerm(''); }}>
                    <span className="mono">{c.code}</span> {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EMPTY_FORM = {
  fullName: '', email: '', countryCode: '+968', phone: '', subject: '', message: '',
  website: '', // honeypot: hidden from people, bots fill it in
};

export default function Contact() {
  const [params] = useSearchParams();
  const [formData, setFormData] = useDraft('contact', EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitOk, setSubmitOk] = useState(false);
  const formRef = useRef(null);
  const success = submitOk;

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      // Map frontend field names to backend/database field names
      const contactData = {
        fullname: formData.fullName,
        email: formData.email,
        countrycode: formData.countryCode,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
        website: formData.website
      };

      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contactData),
      });

      if (response.ok) {
        setSubmitOk(true);
        setSubmitMessage('Message sent successfully! We will get back to you soon.');
        setFormData(EMPTY_FORM);

        setTimeout(() => scrollToEl(formRef.current, -80), 100); // once the message is on the page

        // Auto-clear success message after 8 seconds (modern UX pattern)
        setTimeout(() => {
          setSubmitMessage('');
        }, 8000);
      } else {
        // 4xx answers carry a helpful reason (invalid email, too many messages…); 5xx do not.
        const problem = await response.json().catch(() => ({}));
        setSubmitOk(false);
        setSubmitMessage(response.status < 500 && problem.error ? problem.error : 'Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setSubmitOk(false);
      setSubmitMessage('Error sending message. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const subject = params.get('subject');
    const message = params.get('message');
    if (!subject && !message) return;
    setFormData((prev) => ({
      ...prev,
      ...(subject && SUBJECT_OPTIONS.some((s) => s.value === subject) ? { subject } : {}),
      ...(message && !prev.message ? { message } : {}),
    }));
  }, [params, setFormData]);

  return (
    <>
      <PageHero eyebrow="Contact" title="Let’s" accent="talk." lead="Planning a visit, need prayer, or just have a question? A real person from our church will get back to you.">
        <Reveal delay={0.5}><NextGathering compact /></Reveal>
      </PageHero>

      <section className="section-tight container">
        <div className="quick">
          {QUICK.map((q, i) => (
            <Reveal key={q.label} delay={i * 0.08}>
              <Tilt as="div" className="quick-card glass" max={8}>
                {q.phones ? (
                  <div className="quick-link">
                    <q.icon className="quick-icon" />
                    <span className="quick-label">{q.label}</span>
                    <span className="quick-phones">
                      {q.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`} className="quick-value">{p.display}</a>)}
                    </span>
                  </div>
                ) : (
                  <a href={q.href} {...(q.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="quick-link">
                    <q.icon className="quick-icon" />
                    <span className="quick-label">{q.label}</span>
                    <span className="quick-value">{q.value}</span>
                  </a>
                )}
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-tight container contact-split">
        <div className="contact-aside">
          <Reveal><Eyebrow>Gatherings</Eyebrow></Reveal>
          <ul className="contact-times">
            {GATHERINGS.map((g, i) => (
              <Reveal as="li" key={g.id} delay={i * 0.06}>
                <Clock size={16} />
                <div><strong>{g.name}</strong><span>{g.when}</span></div>
              </Reveal>
            ))}
          </ul>
          <Reveal delay={0.2}>
            <div className="callout">
              <strong>Planning to join us?</strong>
              <p>Let us know you’re coming and we’ll be ready to welcome you. Questions are always welcome too.</p>
            </div>
          </Reveal>
        </div>

        <Reveal className="contact-form-wrap">
          <form ref={formRef} onSubmit={handleSubmit} className="contact-form glass">
            <h2 className="form-title">Send us a message</h2>

            <AnimatePresence>
              {submitMessage && (
                <motion.div
                  className={`form-alert ${success ? 'is-ok' : 'is-err'}`}
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  role="status"
                >
                  {success ? <Check /> : <AlertTriangle />}
                  <div><strong>{success ? 'Message sent!' : 'Something went wrong'}</strong><p>{submitMessage}</p></div>
                </motion.div>
              )}
            </AnimatePresence>

            <fieldset className="subject-set">
              <legend>What’s it about?</legend>
              <div className="chips-row">
                {SUBJECT_OPTIONS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    className={`chip chip-btn ${formData.subject === s.value ? 'is-active' : ''}`}
                    onClick={() => setFormData((p) => ({ ...p, subject: s.value }))}
                    aria-pressed={formData.subject === s.value}
                  >
                    <s.icon size={14} /> {s.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <input className="hp-field" name="website" value={formData.website || ''} onChange={onChange} tabIndex={-1} autoComplete="off" aria-hidden="true" />

            <div className="form-row">
              <label className="float">
                <input className="field" name="fullName" value={formData.fullName} onChange={onChange} placeholder=" " required autoComplete="name" />
                <span>Full name</span>
              </label>
              <label className="float">
                <input className="field" type="email" name="email" value={formData.email} onChange={onChange} placeholder=" " required autoComplete="email" />
                <span>Email address</span>
              </label>
            </div>

            <div className="phone-row">
              <CountryPicker value={formData.countryCode} onChange={(code) => setFormData((p) => ({ ...p, countryCode: code }))} />
              <label className="float flex-1">
                <input className="field" type="tel" name="phone" value={formData.phone} onChange={onChange} placeholder=" " autoComplete="tel-national" />
                <span>Phone (optional)</span>
              </label>
            </div>

            <label className="float">
              <textarea className="field" name="message" rows={5} value={formData.message} onChange={onChange} placeholder=" " required />
              <span>How can we help?</span>
            </label>

            <button type="submit" className="btn btn-solid btn-lg w-full justify-center" disabled={isSubmitting}>
              <span className="btn-label">
                {isSubmitting ? <><span className="spinner" /> Sending…</> : <><Send size={16} /> Send message</>}
              </span>
            </button>
          </form>
        </Reveal>
      </section>
    </>
  );
}
