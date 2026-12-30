import { memo, useEffect, useRef, useState } from 'react';
import { STUDIO_CONTACT } from '../../config/portfolioData.js';
import {
  EnvelopeBackdropIllustration,
  EnvelopeForegroundOrnaments,
  WaxSealCurvedLabel,
} from './EnvelopeStageIllustration.jsx';
import { ContactMagicParticles } from './ContactMagicParticles.jsx';

const BASE = import.meta.env.BASE_URL || '/';

const MOOD_IMG_FILTER = {
  serene: undefined,
  melancholy: 'saturate(0.38) hue-rotate(175deg) brightness(0.99)',
  passion: 'sepia(0.22) hue-rotate(-14deg) saturate(1.16) brightness(0.99)',
  nocturne: undefined,
};

async function copyTextSafe(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted clipboard contexts
    }
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(el);
  return ok;
}

export const ContactSection = memo(function ContactSection({
  sectionRef,
  moodId = 'serene',
  isDark = false,
  isPaused = false,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [letter, setLetter] = useState('');
  const [phase, setPhase] = useState('composing'); // 'composing' | 'closing' | 'sealed' | 'opening'
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [endpointSent, setEndpointSent] = useState(false);
  const [burstTick, setBurstTick] = useState(0);
  const phaseTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const suffix = isDark ? '-dark' : '';
  const openSrc = `${BASE}images/envelope-open${suffix}.webp`;
  const letterSrc = `${BASE}images/envelope-letter${suffix}.webp`;
  const pocketSrc = `${BASE}images/envelope-pocket${suffix}.webp`;
  const topClosedSrc = `${BASE}images/envelope-top-closed${suffix}.webp`;
  const stampSrc = `${BASE}images/envelope-stamp${suffix}.webp`;
  const imgFilter = MOOD_IMG_FILTER[moodId];

  const isComposingIdle = phase === 'composing';
  const isClosing = phase === 'closing';
  const isOpening = phase === 'opening';
  const isSealed = phase === 'sealed';

  const formattedSubject = `Commission / Inquiry from ${name.trim() || 'Visitor'}`;
  const formattedBody = [
    `Dear Atelier,`,
    '',
    letter.trim(),
    '',
    `Yours faithfully,`,
    `${name.trim()}`,
    `Return Email: ${email.trim()}`,
  ].join('\n');

  const mailtoHref = `mailto:${STUDIO_CONTACT.email}?subject=${encodeURIComponent(
    formattedSubject
  )}&body=${encodeURIComponent(formattedBody)}`;

  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    STUDIO_CONTACT.email
  )}&su=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(formattedBody)}`;

  async function handleDispatchSubmit(e) {
    e.preventDefault();
    if (phase !== 'composing') return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedLetter = letter.trim();

    if (!trimmedName) {
      setErrorMsg('Please sign your name on the Name line before sealing.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid return Email address.');
      return;
    }
    if (trimmedLetter.length < 4) {
      setErrorMsg('Please write your message inside the Letter sheet.');
      return;
    }

    setErrorMsg('');
    setBurstTick((t) => t + 1);
    setPhase('closing');
    setEndpointSent(false);

    const briefCopied = await copyTextSafe(
      `TO: ${STUDIO_CONTACT.email}\nFROM: ${trimmedName} <${trimmedEmail}>\n\n${trimmedLetter}`
    );
    setCopiedBrief(briefCopied);

    if (STUDIO_CONTACT.formEndpoint) {
      try {
        const res = await fetch(STUDIO_CONTACT.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: trimmedName, email: trimmedEmail, message: trimmedLetter }),
        });
        if (res.ok) setEndpointSent(true);
      } catch {
        // Fallback dispatch controls in sealed state remain available
      }
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    phaseTimerRef.current = setTimeout(
      () => setPhase('sealed'),
      reducedMotion ? 160 : 1080
    );
  }

  function handleUnfoldAndEdit() {
    if (phase !== 'sealed') return;
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    setPhase('opening');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    phaseTimerRef.current = setTimeout(
      () => setPhase('composing'),
      reducedMotion ? 160 : 780
    );
  }

  async function handleCopyDirectEmail() {
    const ok = await copyTextSafe(STUDIO_CONTACT.email);
    if (ok) {
      setCopiedEmail(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedEmail(false), 2200);
    }
  }

  async function handleCopyBriefAgain() {
    const ok = await copyTextSafe(formattedBody);
    if (ok) {
      setCopiedBrief(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedBrief(false), 2200);
    }
  }

  const missiveAnimClass = isClosing
    ? 'env-missive-closing'
    : isOpening
      ? 'env-missive-opening'
      : isSealed
        ? 'translate-y-[56%] scale-[0.94] opacity-0 pointer-events-none'
        : 'translate-y-0 scale-100 opacity-100';

  const openFlapAnimClass = isClosing
    ? 'env-open-flap-closing'
    : isOpening
      ? 'env-open-flap-opening'
      : isSealed
        ? 'opacity-0'
        : 'opacity-100';

  const closedFlapAnimClass = isClosing
    ? 'env-closed-flap-closing'
    : isOpening
      ? 'env-closed-flap-opening'
      : isSealed
        ? 'opacity-100'
        : 'opacity-0';

  const hasDraftContent = Boolean(name.trim() || email.trim() || letter.trim());

  return (
    <section
      id="ContactSection"
      ref={sectionRef}
      aria-label="Contact & Correspondence Desk"
      className="snap-section scroll-mt-[72px] relative z-10 w-full min-h-[calc(100svh-124px)] max-w-[1520px] mx-auto px-3 sm:px-8 pt-2 pb-16 sm:pb-20 flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Unified Stage Frame hosting Backing Illustration + Ambient Particles + Physical Envelope */}
      <div className="relative w-full max-w-[1280px] flex items-center justify-center py-2 sm:py-4">
        <EnvelopeBackdropIllustration isPaused={isPaused} />
        <ContactMagicParticles
          isPaused={isPaused}
          hasDraftContent={hasDraftContent}
          burstTick={burstTick}
        />

        {/* Envelope Container: aspect matched precisely to aligned 1280x1271 WebP bounds */}
        <form
          onSubmit={handleDispatchSubmit}
          noValidate
          className="relative z-10 w-full max-w-[460px] sm:max-w-[530px] lg:max-w-[565px] aspect-[1280/1271] select-none"
        >
          {/* Single unified drop-shadow filter on envelope paper shell prevents internal horizontal seam lines */}
          <div className="grimoire-asset-shadow relative w-full h-full">
            {/* Layer 1 (z-10): Static Lower Pocket Interior (cropped cleanly along exact 48.23% fold crease) */}
            <img
              src={openSrc}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-fill z-10"
              style={{
                ...(imgFilter ? { filter: imgFilter } : null),
                clipPath: 'inset(48.23% 0 0 0)',
              }}
            />

            {/* Layer 1b: 3D-Hinging Open Top Flap (`0..48.23%`), pivoting forward around bottom seam */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[48.23%]"
              style={{
                perspective: '3200px',
                zIndex: isClosing || isOpening ? 34 : 10,
              }}
            >
              <div
                className={`relative w-full h-full overflow-hidden ${openFlapAnimClass}`}
              >
                <img
                  src={openSrc}
                  alt=""
                  aria-hidden="true"
                  className="w-full max-w-none block object-fill"
                  style={{
                    height: '207.34%',
                    ...(imgFilter ? { filter: imgFilter } : null),
                  }}
                />
              </div>
            </div>

            {/* Layer 2 (z-20): Clipped Interior Slot Containing Emerging Ruled Letter Sheet */}
            <div className="contact-pocket-slot absolute inset-x-0 top-[10.5%] bottom-[4.5%] z-20 overflow-hidden flex justify-center pointer-events-none">
              <div
                className={`contact-letter-sheet relative w-[71%] aspect-[900/1229] h-auto ${
                  isComposingIdle ? 'pointer-events-auto' : 'pointer-events-none'
                } ${missiveAnimClass}`}
              >
                <img
                  src={letterSrc}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-fill"
                  style={imgFilter ? { filter: imgFilter } : undefined}
                />

                {/* Form Fields Confined Cleanly Above Front Pocket Notch */}
                <div className="relative z-10 w-full h-[57%] sm:h-[63%] px-[13.5%] sm:px-[12.5%] pt-[8.5%] sm:pt-[9.5%] pb-[2%] flex flex-col text-ink">
                  <div className="text-center pb-1 sm:pb-2 border-y border-ink/55 mb-1.5 sm:mb-3">
                    <h2 className="font-serif text-[13px] sm:text-[19px] lg:text-[21px] tracking-[0.14em] uppercase text-ink leading-tight">
                      {STUDIO_CONTACT.heading}
                    </h2>
                  </div>

                  <label className="flex items-baseline gap-2 sm:gap-3.5 border-b border-ink/45 pb-0.5 sm:pb-1 mb-1.5 sm:mb-2.5 group">
                    <span className="font-mono text-[8.5px] sm:text-[10.5px] tracking-[0.18em] uppercase text-ink/85 shrink-0">
                      NAME
                    </span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      disabled={!isComposingIdle}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Your name"
                      className="w-full bg-transparent border-0 outline-none font-serif text-[13px] sm:text-[18px] text-ink placeholder:text-ink/30 leading-tight"
                    />
                  </label>

                  <label className="flex items-baseline gap-2 sm:gap-3.5 border-b border-ink/45 pb-0.5 sm:pb-1 mb-1.5 sm:mb-2.5 group">
                    <span className="font-mono text-[8.5px] sm:text-[10.5px] tracking-[0.18em] uppercase text-ink/85 shrink-0">
                      EMAIL
                    </span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      disabled={!isComposingIdle}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="you@domain.com"
                      className="w-full bg-transparent border-0 outline-none font-serif text-[13px] sm:text-[18px] text-ink placeholder:text-ink/30 leading-tight"
                    />
                  </label>

                  <div className="flex-1 min-h-0 flex flex-col">
                    <div className="flex items-center justify-between gap-2 pb-0.5">
                      <label
                        htmlFor="contactLetterInput"
                        className="font-mono text-[8.5px] sm:text-[10.5px] tracking-[0.18em] uppercase text-ink/85"
                      >
                        LETTER
                      </label>
                      <button
                        type="button"
                        onClick={handleCopyDirectEmail}
                        className="font-mono text-[7.5px] sm:text-[9px] tracking-[0.14em] uppercase text-ink-muted hover:text-ink transition-colors cursor-pointer"
                        title={`Copy direct email: ${STUDIO_CONTACT.email}`}
                      >
                        {copiedEmail ? 'COPIED ADDRESS ✓' : STUDIO_CONTACT.email}
                      </button>
                    </div>

                    <textarea
                      id="contactLetterInput"
                      name="letter"
                      required
                      disabled={!isComposingIdle}
                      value={letter}
                      onChange={(e) => {
                        setLetter(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Write your project brief, timeline, or creative inquiry here..."
                      className="missive-ruled-textarea w-full flex-1 min-h-0 max-h-[63px] sm:max-h-[120px] resize-none bg-transparent border-0 outline-none font-serif text-[12.5px] sm:text-[16.5px] text-ink placeholder:text-ink/30 overflow-y-auto"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.12em] uppercase text-ink bg-paper-card/90 border border-ink/40 rounded px-2 py-1 mt-1 text-center"
                    >
                      {errorMsg}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Layer 3 (z-30): Front Gusset Pocket Overlay Covering Lower Letter Corners */}
            <img
              src={pocketSrc}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-fill z-30"
              style={imgFilter ? { filter: imgFilter } : undefined}
            />

            {/* Layer 4 (z-35): Closed Compass-Rose Flap picking up seamlessly at 90deg edge-on */}
            <div
              className="pointer-events-none absolute z-[35] overflow-visible"
              style={{
                left: '1.3%',
                width: '97.39%',
                top: '48.23%',
                perspective: '3200px',
              }}
            >
              <img
                src={topClosedSrc}
                alt=""
                aria-hidden="true"
                className={`w-full h-auto block drop-shadow-[0_6px_10px_rgba(20,19,17,0.14)] ${closedFlapAnimClass}`}
                style={imgFilter ? { filter: imgFilter } : undefined}
              />
            </div>
          </div>

          {/* Layer 4b (z-[38]): Enchanted Lower Ink Vines & Central North-Star Knot */}
          <EnvelopeForegroundOrnaments isSealed={isSealed || isClosing} isPaused={isPaused} />

          {/* Layer 5a (z-40): Composing Eye Wax Seal Submit Button */}
          {(isComposingIdle || isClosing || isOpening) && (
            <button
              type="submit"
              disabled={!isComposingIdle}
              aria-label="Send Letter"
              title="Fold, seal, and dispatch missive"
              className={`contact-wax-seal group absolute left-1/2 -translate-x-1/2 bottom-[14.2%] z-40 w-[18%] sm:w-[17.5%] aspect-[460/448] rounded-full transition-transform duration-300 ${
                isComposingIdle
                  ? 'cursor-pointer hover:scale-105 active:scale-95'
                  : 'pointer-events-none'
              } ${
                isClosing
                  ? 'env-compose-seal-closing'
                  : isOpening
                    ? 'env-compose-seal-opening'
                    : ''
              } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink`}
            >
              <img
                src={stampSrc}
                alt="Send Letter Wax Seal"
                className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(20,19,17,0.34)] transition-transform duration-300 group-hover:rotate-[-4deg]"
              />
              <WaxSealCurvedLabel labelTop="SEND" labelBottom="LETTER" />
            </button>
          )}

          {/* Layer 5b (z-40): Stamped Wax Seal landing cleanly on closed seam apex */}
          {(isClosing || isSealed || isOpening) && (
            <div
              className={`contact-wax-seal absolute left-1/2 -translate-x-1/2 bottom-[4.5%] z-40 w-[18%] sm:w-[17.5%] aspect-[460/448] pointer-events-none ${
                isClosing
                  ? 'env-stamp-seal-closing'
                  : isOpening
                    ? 'env-stamp-seal-opening'
                    : 'opacity-100 scale-100'
              }`}
            >
              <img
                src={stampSrc}
                alt=""
                aria-hidden="true"
                className="w-full h-full object-contain drop-shadow-[0_8px_16px_rgba(20,19,17,0.38)]"
              />
              <WaxSealCurvedLabel labelTop="SEALED" labelBottom="POST" />
            </div>
          )}

          {/* Post-Dispatch Banner Seated Above Closed Flap */}
          {isSealed && (
            <div className="env-sealed-banner-in absolute left-1/2 top-[3%] sm:top-[5%] -translate-x-1/2 z-40 w-[92%] sm:w-[88%] rounded-xl border border-ink/55 bg-paper-light/95 backdrop-blur-sm px-4 py-3 sm:px-6 sm:py-4 text-center shadow-lg space-y-2.5">
              <div className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.22em] uppercase text-ink-muted">
                {endpointSent
                  ? 'DISPATCHED DIRECTLY'
                  : copiedBrief
                    ? 'SEALED & COPIED TO CLIPBOARD'
                    : 'MISSIVE FOLDED & SEALED'}
              </div>
              <h3 className="font-serif text-xl sm:text-2xl tracking-[0.06em] uppercase text-ink">
                YOUR LETTER IS READY FOR POST
              </h3>
              <p className="font-serif text-sm sm:text-base text-ink-soft leading-snug">
                {endpointSent
                  ? `Received for ${STUDIO_CONTACT.email}. Thank you, ${name.trim()}.`
                  : `Addressed to ${STUDIO_CONTACT.email}. Complete delivery via your preferred mail client or copy again.`}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <a
                  href={mailtoHref}
                  className="px-4 py-2 rounded-full bg-ink text-paper-light hover:opacity-85 font-mono text-[9.5px] sm:text-[10px] tracking-[0.18em] uppercase transition-opacity whitespace-nowrap"
                >
                  OPEN MAIL APP ↗
                </a>
                <a
                  href={gmailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-full border border-ink/45 text-ink hover:bg-ink hover:text-paper-light font-mono text-[9.5px] sm:text-[10px] tracking-[0.18em] uppercase transition-colors whitespace-nowrap"
                >
                  GMAIL WEB ↗
                </a>
                <button
                  type="button"
                  onClick={handleCopyBriefAgain}
                  className="px-3.5 py-2 rounded-full border border-ink/35 text-ink-soft hover:text-ink hover:border-ink font-mono text-[9px] tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedBrief ? 'COPIED ✓' : 'COPY LETTER'}
                </button>
                <button
                  type="button"
                  onClick={handleUnfoldAndEdit}
                  className="px-3.5 py-2 rounded-full text-ink-muted hover:text-ink underline underline-offset-4 font-mono text-[9px] tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                >
                  UNFOLD &amp; EDIT
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
});
