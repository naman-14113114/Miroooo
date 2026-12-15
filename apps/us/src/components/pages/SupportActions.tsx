'use client';

import { FileText, Mail, MessageCircle } from 'lucide-react';
import type { MouseEvent } from 'react';

const chatUrl = 'https://tawk.to/chat/6a94f3ac266bf9344afa81da/1k1atfn2e';
const supportEmail = 'support@trymiroooo.com';

type TawkChat = {
  showWidget?: () => void;
  maximize?: () => void;
};

function openLiveChat(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const chat = (window as Window & { Tawk_API?: TawkChat }).Tawk_API;
  if (typeof chat?.maximize !== 'function') return;

  try {
    chat.showWidget?.();
    chat.maximize();
    event.preventDefault();
  } catch {
    // The link still opens Tawk.to directly if the embedded widget fails.
  }
}

export function SupportActions({ onContactPage = false }: { onContactPage?: boolean }) {
  const buttonClass = onContactPage
    ? 'contact-pill button button--primary'
    : 'about-contact-pill about-btn-action';

  return (
    <>
      <a className={buttonClass} href={onContactPage ? '#contact-form' : '/pages/contact-us#contact-form'}>
        <span className="btn-fill" data-fill aria-hidden="true" />
        <span className="btn-text">
          <FileText size={16} aria-hidden="true" />
          <span>Contact Form</span>
        </span>
      </a>
      <a className={buttonClass} href={chatUrl} target="_blank" rel="noopener noreferrer" onClick={openLiveChat}>
        <span className="btn-fill" data-fill aria-hidden="true" />
        <span className="btn-text">
          <MessageCircle size={16} aria-hidden="true" />
          <span>Live Chat</span>
        </span>
      </a>
      <a className={buttonClass} href={`mailto:${supportEmail}`}>
        <span className="btn-fill" data-fill aria-hidden="true" />
        <span className="btn-text">
          <Mail size={16} aria-hidden="true" />
          <span>{supportEmail}</span>
        </span>
      </a>
    </>
  );
}
