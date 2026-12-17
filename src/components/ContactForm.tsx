'use client';

import { useState, type FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/content';

export function ContactForm() {
  const [status, setStatus] = useState('The form opens a pre-filled email draft.');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!name || !email || !message) {
      setStatus('Please complete all fields first.');
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    setStatus('Opening your email application…');
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label>
          <span>YOUR NAME</span>
          <input name="name" autoComplete="name" placeholder="How should I call you?" required />
        </label>
        <label>
          <span>EMAIL ADDRESS</span>
          <input name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
        </label>
      </div>
      <label>
        <span>MESSAGE</span>
        <textarea name="message" rows={4} placeholder="Tell me a little about your idea…" required />
      </label>
      <div className="form-bottom">
        <p aria-live="polite">{status}</p>
        <button type="submit" className="form-submit" data-cursor="Send">
          SEND MESSAGE <ArrowUpRight size={17} strokeWidth={1.7} />
        </button>
      </div>
    </form>
  );
}
