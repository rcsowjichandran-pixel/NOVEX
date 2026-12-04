import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Building2,
  Check,
  CircleDollarSign,
  LayoutDashboard,
  Menu,
  Search,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import './style.css';
import './performance-theme.css';
import './admin-workspace.css';
import SiteAssistant from './SiteAssistant';
import retailLaunch from './assets/concepts/retail-launch.jpg';
import saasGrowth from './assets/concepts/saas-growth.jpg';
import lifestyleIdentity from './assets/concepts/lifestyle-identity.jpg';

const conceptImages = [
  { id: 'retail-launch', label: 'Retail launch', src: retailLaunch, alt: 'Lime sneaker on a dark studio pedestal' },
  { id: 'saas-growth', label: 'SaaS growth', src: saasGrowth, alt: 'Laptop showing an illustrative analytics dashboard in a blue studio' },
  { id: 'lifestyle-identity', label: 'Lifestyle identity', src: lifestyleIdentity, alt: 'Sculptural ceramics and warm-toned packaging in angled sunlight' },
];

function getConceptImage(item) {
  return conceptImages.find((image) =>
    item.image === undefined ? image.label === item.title : image.id === item.image,
  );
}

const sectionTypes = {
  navigation: 'Header and navigation', hero: 'Hero', enquiry: 'Enquiry form', brands: 'Industries served',
  trusted: 'Trusted by', services: 'Services', pricing: 'Pricing', portfolio: 'Campaign concepts', 'case-studies': 'Case studies',
  credentials: 'Credentials and partners', awards: 'Awards', measurement: 'Measurement', process: 'Process',
  about: 'Why NOVEX', testimonials: 'Testimonials', faq: 'FAQs', contact: 'Final call to action',
  footer: 'Footer', privacy: 'Analytics preferences', assistant: 'Website assistant', custom: 'Custom section',
};

const actionFields = { button: 'Button label', href: 'Button destination' };
const sectionFields = {
  navigation: { ...actionFields, menu: 'Mobile menu label', skip: 'Skip link label' },
  hero: { ...actionFields, secondary: 'Second button label', secondaryHref: 'Second button destination' },
  enquiry: { button: 'Submit button label', consent: 'Consent checkbox', note: 'Form note', success: 'Success message', error: 'Error message' },
  portfolio: { label: 'Card label', note: 'Card note' },
  measurement: { ...actionFields, chartTitle: 'Chart title', chartNote: 'Chart note', chartCaption: 'Chart caption',
    chartStart: 'First axis label', chartMiddle: 'Middle axis label', chartEnd: 'Last axis label',
    chartValues: 'Chart bar heights (comma-separated percentages)' },
  about: actionFields, faq: actionFields, contact: actionFields,
  footer: { copyright: 'Copyright text', privacy: 'Privacy button label' },
  privacy: { allow: 'Accept button label', decline: 'Decline button label' },
  assistant: {
    launch: 'Launcher label', close: 'Close label', note: 'Assistant subtitle', input: 'Question placeholder',
    send: 'Send button label', outOfScope: 'Out-of-scope reply', missingAnswer: 'Unanswered marketing question reply',
    enquiries: 'Contact request reply',
    careers: 'Careers reply', partnerships: 'Partnerships reply', enquiryButton: 'Enquiry button label',
    careersButton: 'Careers button label', partnershipsButton: 'Partnership button label',
    name: 'Name field label', email: 'Email field label', message: 'Message field label', consent: 'Contact consent',
    submit: 'Enquiry submit label', cancel: 'Back to chat label', sent: 'Enquiry success', submitError: 'Enquiry error',
  },
};

function EditorText({ label, value, onChange, multiline = false, ...props }) {
  const Control = multiline ? 'textarea' : 'input';
  return <label>{label}<Control {...props} value={value ?? ''} onChange={(event) => onChange(event.target.value)} /></label>;
}

function SectionEditor({ section, onChange, sections }) {
  const { kind, content, items } = section;
  const form = kind === 'enquiry';
  const links = ['navigation', 'footer'].includes(kind);
  const picture = ['portfolio', 'trusted', 'case-studies', 'credentials', 'awards', 'testimonials', 'brands', 'custom'].includes(kind);
  const listVisible = !['contact', 'privacy'].includes(kind);
  const copyFields = layoutKinds.has(kind) || form ? sectionFields[kind] : {
    eyebrow: 'Section label', ...sectionFields[kind],
    ...(!['hero', 'services', 'portfolio', 'process', 'measurement', 'about', 'faq', 'contact'].includes(kind) && actionFields),
  };
  function set(key, value) {
    onChange({ ...section, [key]: value });
  }
  function updateItem(index, key, value) {
    set('items', items.map((item, position) => position === index ? { ...item, [key]: value } : item));
  }
  function moveItem(index, step) {
    const ordered = [...items];
    [ordered[index], ordered[index + step]] = [ordered[index + step], ordered[index]];
    set('items', ordered);
  }

  return (
    <>
      <label>Section type
        <select value={kind} onChange={(event) => set('kind', event.target.value)}>
          {!sectionTypes[kind] && <option value={kind}>{kind}</option>}
          {Object.entries(sectionTypes).map(([value, label]) => (
            <option key={value} value={value} disabled={value !== 'custom' && value !== kind
              && sections.some((entry) => entry.kind === value && entry.id !== section.id)}>{label}</option>
          ))}
        </select>
      </label>
      <EditorText label="Title" value={section.title} onChange={(value) => set('title', value)} required maxLength={200} />
      <EditorText label="Description" value={section.subtitle} onChange={(value) => set('subtitle', value)} multiline />
      <div className="section-editor-options">
        <EditorText label="Display order" type="number" min={0} required value={section.order}
          onChange={(value) => set('order', Number(value))} />
        <label>Animation
          <select value={section.animation} onChange={(event) => set('animation', event.target.value)}>
            {['fade', 'slide', 'scale', 'none'].map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <EditorText label="Duration in seconds" type="number" min={0} max={2} step={.05} required
          value={section.duration} onChange={(value) => set('duration', Number(value))} />
        <label>Published<input type="checkbox" checked={section.visible} onChange={(event) => set('visible', event.target.checked)} /></label>
      </div>
      <fieldset className="concept-editor">
        <legend>Labels and actions</legend>
        {Object.entries(copyFields || {}).map(([key, label]) => (
          <EditorText key={key} label={label} value={content?.[key]}
            list={key.toLowerCase().endsWith('href') ? 'landing-destinations' : undefined}
            onChange={(value) => set('content', { ...content, [key]: value })} />
        ))}
        <datalist id="landing-destinations">
          {sections.filter((entry) => !layoutKinds.has(entry.kind)).map((entry) => (
            <option key={entry.id} value={'#' + sectionAnchor(entry)}>{entry.title}</option>
          ))}
          <option value="@email">Site contact email</option>
        </datalist>
      </fieldset>
      {listVisible && <fieldset className="concept-editor">
        <legend>{form ? 'Form fields' : links ? 'Links' : 'Section items'}</legend>
        {form && <small>Name and email are required to receive enquiries. Enter dropdown options one per line.</small>}
        {items.map((item, index) => {
          const image = kind === 'portfolio' ? getConceptImage(item) : null;
          const preview = imageSource(item.imageUrl) || image?.src;
          return (
            <fieldset className="concept-editor-card" key={index}>
              <legend>{form ? 'Field' : links ? 'Link' : 'Item'} {index + 1}</legend>
              <EditorText label={form || links ? 'Label' : 'Title'} value={item.title} required
                onChange={(value) => updateItem(index, 'title', value)} />
              {form ? <>
                <label>Lead field
                  <select value={item.key || ''} onChange={(event) => updateItem(index, 'key', event.target.value)}>
                    <option value="">Additional field</option>
                    {['name', 'email'].map((key) => (
                      <option key={key} disabled={items.some((entry, position) => position !== index && entry.key === key)}>{key}</option>
                    ))}
                  </select>
                </label>
                {!['name', 'email'].includes(item.key) && <>
                  <label>Input type
                    <select value={item.type || 'text'} onChange={(event) => updateItem(index, 'type', event.target.value)}>
                      {['text', 'email', 'tel', 'url', 'number', 'textarea', 'select'].map((value) => <option key={value}>{value}</option>)}
                    </select>
                  </label>
                  <label>Required<input type="checkbox" checked={!!item.required} onChange={(event) => updateItem(index, 'required', event.target.checked)} /></label>
                </>}
                <EditorText label="Placeholder" value={item.placeholder} onChange={(value) => updateItem(index, 'placeholder', value)} />
                {item.type === 'select' && <EditorText label="Dropdown options" value={item.text} multiline
                  onChange={(value) => updateItem(index, 'text', value)} />}
              </> : <>
                {!links && kind !== 'hero' && <EditorText label={kind === 'testimonials' ? 'Quote' : 'Description'}
                  value={item.text} multiline onChange={(value) => updateItem(index, 'text', value)} />}
                {(picture || kind === 'measurement') && <EditorText label={kind === 'testimonials' ? 'Attribution' : 'Detail or result'}
                  value={item.detail} onChange={(value) => updateItem(index, 'detail', value)} />}
                {picture && <EditorText label="Card label" value={item.label}
                  onChange={(value) => updateItem(index, 'label', value)} />}
                {kind === 'assistant' && <label>Show as a quick question
                  <input type="checkbox" checked={item.label === 'Shortcut'}
                    onChange={(event) => updateItem(index, 'label', event.target.checked ? 'Shortcut' : '')} />
                </label>}
                {kind === 'case-studies' && <>
                  <EditorText label="Campaign support" value={item.support} multiline
                    onChange={(value) => updateItem(index, 'support', value)} />
                  <EditorText label="Metrics (one per line, label: value)" value={item.metrics} multiline
                    onChange={(value) => updateItem(index, 'metrics', value)} />
                </>}
                {kind !== 'hero' && kind !== 'measurement' && <>
                  {!links && <EditorText label="Button label" value={item.button} onChange={(value) => updateItem(index, 'button', value)} />}
                  <EditorText label="Link destination" value={item.href} list="landing-destinations"
                    onChange={(value) => updateItem(index, 'href', value)} />
                </>}
                {kind === 'portfolio' && <label>Built-in image
                  <select value={image?.id ?? ''} onChange={(event) => updateItem(index, 'image', event.target.value)}>
                    <option value="">None</option>
                    {conceptImages.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </select>
                </label>}
                {picture && <>
                  <EditorText label="Image URL" value={item.imageUrl} onChange={(value) => updateItem(index, 'imageUrl', value)} />
                  <EditorText label="Image description" value={item.alt} onChange={(value) => updateItem(index, 'alt', value)} />
                  {preview && <img src={preview} alt={item.alt || image?.alt || ''} loading="lazy" />}
                </>}
              </>}
              <div className="section-item-actions">
                <button type="button" className="quiet" disabled={index === 0} onClick={() => moveItem(index, -1)}>Move up</button>
                <button type="button" className="quiet" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)}>Move down</button>
                <button type="button" className="quiet" onClick={() => set('items', items.filter((_, position) => position !== index))}>Remove</button>
              </div>
            </fieldset>
          );
        })}
        <button type="button" className="quiet" onClick={() => set('items', [...items, { title: '', text: '' }])}>
          {form ? 'Add field' : links ? 'Add link' : 'Add item'}
        </button>
      </fieldset>}
    </>
  );
}

const base = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/').replace(/\/?$/, '/');

async function api(path, method = 'GET', data, token) {
  const response = await fetch(base + path, {
    method,
    keepalive: path === 'event/',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  if (!response.ok) throw Error(await response.text());
  return response.status === 204 ? null : response.json();
}

function readAnalyticsPreference() {
  try {
    const preference = localStorage.getItem('analytics');
    return preference === 'yes' || preference === 'no' ? preference : null;
  } catch {
    return null;
  }
}

function positionCardLight(event) {
  if (event.pointerType !== 'mouse') return;
  const card = event.target.closest('[data-spotlight]');
  if (!card) return;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
  card.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
}

function GrowthPlanForm({ section }) {
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const copy = section.content || {};
  const fields = section.items || [];
  const fieldKey = (field, index) => ['name', 'email'].includes(field.key) ? field.key : `extra-${index}`;
  const canSubmit = fields.some((field) => field.key === 'name') && fields.some((field) => field.key === 'email');

  async function submit(event) {
    event.preventDefault();
    if (!canSubmit || pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const details = fields.flatMap((field, index) => {
      const key = fieldKey(field, index);
      return key.startsWith('extra-') && values.get(key) ? [`${field.title}: ${values.get(key)}`] : [];
    }).join('\n');

    setPending(true);
    try {
      await api('lead/', 'POST', {
        name: values.get('name'),
        email: values.get('email'),
        message: details || section.title,
        kind: 'performance-marketing',
      });
      setMessage(copy.success || '');
      form.reset();
    } catch {
      setMessage(copy.error || 'Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="growth-form" id="lead-form" onSubmit={submit} data-spotlight>
      <div className="growth-form-heading">
        <span className="growth-form-icon"><TrendingUp size={19} /></span>
        <div><h2>{section.title}</h2><p>{section.subtitle}</p></div>
      </div>
      <div className="growth-form-fields">
        {fields.map((field, index) => {
          const key = fieldKey(field, index);
          const type = key === 'name' ? 'text' : key === 'email' ? 'email' : field.type;
          const props = { name: key, required: key === 'name' || key === 'email' || field.required };
          return (
            <label key={key}>
              {field.title}
              {type === 'select' ? (
                <select {...props} defaultValue="">
                  <option value="" disabled={props.required}>{field.placeholder}</option>
                  {(field.text || '').split('\n').filter(Boolean).map((option, position) => (
                    <option key={position}>{option}</option>
                  ))}
                </select>
              ) : type === 'textarea' ? (
                <textarea {...props} placeholder={field.placeholder} />
              ) : (
                <input {...props} type={['text', 'email', 'tel', 'url', 'number'].includes(type) ? type : 'text'}
                  placeholder={field.placeholder} maxLength={key === 'name' ? 120 : undefined}
                  autoComplete={key === 'email' ? 'email' : key === 'name' ? 'name' : undefined} />
              )}
            </label>
          );
        })}
      </div>
      {copy.consent && (
        <label className="growth-consent">
          <input type="checkbox" required />
          <span>{copy.consent}</span>
        </label>
      )}
      {canSubmit && copy.button && (
        <button className="growth-submit" disabled={pending}>
          {copy.button} <ArrowRight size={17} />
        </button>
      )}
      <p className="growth-form-status" role="status">{message}</p>
      {copy.note && <small className="growth-form-note">{copy.note}</small>}
    </form>
  );
}

const sectionAnchors = {
  hero: 'home', enquiry: 'lead-form', process: 'approach', about: 'why-novex', faq: 'faqs', contact: 'contact',
};
const layoutKinds = new Set(['navigation', 'footer', 'privacy', 'assistant']);

function sectionAnchor(section) {
  return sectionAnchors[section.kind] || (section.kind === 'custom' ? 'section-' + section.id : section.kind);
}

function imageSource(value) {
  return typeof value === 'string' && /^https?:\/\/[^\s]+$/i.test(value) ? value : '';
}

function safeLink(value) {
  if (typeof value !== 'string') return '';
  return /^(#[\w-]+|https?:\/\/[^\s]+|mailto:[^\s]+|tel:\+?[\d(). -]+)$/i.test(value) ? value : '';
}

function LandingCards({ section, id, reveal, linkFor, track }) {
  const { kind, title, subtitle, content, items } = section;
  const sectionLink = linkFor(content?.href);
  const CardIcon = {
    trusted: Building2,
    awards: Award,
    'case-studies': BarChart3,
  }[kind];
  return (
    <motion.section className={`performance-section landing-cards landing-${kind}`} id={id} {...reveal()}>
      <div className="section-heading">
        <div>
          {content?.eyebrow && <span className="section-eyebrow">{content.eyebrow}</span>}
          <h2>{title}</h2>
        </div>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {!!items.length && <div className="proof-grid">
        {items.map((item, index) => {
          const image = imageSource(item.imageUrl);
          const link = linkFor(item.href);
          const metrics = kind === 'case-studies' ? (item.metrics || '').split('\n').flatMap((line) => {
            const boundary = line.indexOf(':');
            if (boundary < 1) return [];
            const name = line.slice(0, boundary).trim();
            const result = line.slice(boundary + 1).trim();
            return name && result ? [{ name, result }] : [];
          }) : [];
          return (
            <motion.article className="proof-card" data-spotlight key={index} {...reveal(Math.min(index * .06, .3))}>
              {(CardIcon || item.label) && (
                <div className="proof-card-heading">
                  {CardIcon && <span className="proof-icon"><CardIcon size={18} aria-hidden="true" /></span>}
                  {item.label && <span className="proof-label">{item.label}</span>}
                </div>
              )}
              {image && <img src={image} alt={item.alt || ''} loading="lazy" decoding="async" />}
              <h3>{item.title}</h3>
              {kind === 'testimonials' && item.text ? <blockquote>{item.text}</blockquote> : item.text && <p>{item.text}</p>}
              {kind === 'case-studies' && item.support && (
                <div className="report-support"><h4>Campaign support</h4><p>{item.support}</p></div>
              )}
              {!!metrics.length && (
                <dl className="report-metrics">
                  {metrics.map(({ name, result }, position) => (
                    <div key={position}><dt>{name}</dt><dd>{result}</dd></div>
                  ))}
                </dl>
              )}
              {item.detail && <strong>{item.detail}</strong>}
              {link && item.button && <a href={link} onClick={() => track('click', item.button)}>{item.button} <ArrowUpRight size={14} /></a>}
            </motion.article>
          );
        })}
      </div>}
      {sectionLink && content.button && (
        <a className="card-action" href={sectionLink} onClick={() => track('click', content.button)}>
          {content.button} <ArrowRight size={16} />
        </a>
      )}
    </motion.section>
  );
}
function Site() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [consent, setConsent] = useState(readAnalyticsPreference);
  const [privacyOpen, setPrivacyOpen] = useState(() => !readAnalyticsPreference());
  const [privacyStatus, setPrivacyStatus] = useState('');
  const decision = useRef(0);
  const pageRequest = useRef(null);
  const seenScroll = useRef(new Set());
  const privacy = data?.sections.find((section) => section.kind === 'privacy');
  const canTrack = Boolean(privacy) && consent === 'yes';

  const track = useCallback((action, target) => {
    if (canTrack) api('event/', 'POST', { action, target: target.slice(0, 150) }).catch(() => {});
  }, [canTrack]);

  const recordPage = useCallback(() => {
    if (!pageRequest.current) {
      pageRequest.current = api('event/', 'POST', { action: 'page', target: 'home' }).catch((error) => {
        pageRequest.current = null;
        throw error;
      });
    }
    return pageRequest.current;
  }, []);
  const reduceMotion = useReducedMotion();
  const reveal = (delay = 0) => reduceMotion ? {} : {
    initial: { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.16 },
    transition: { duration: 0.55, delay, ease: [0.22, 0.68, 0, 1] },
  };

  useEffect(() => {
    api('site/')
      .then(setData)
      .catch(() => setError('Cannot connect to Django. Start the backend and reload.'));
  }, []);

  useEffect(() => {
    if (canTrack) recordPage().catch(() => {});
  }, [canTrack, recordPage]);

  useEffect(() => {
    if (!canTrack) return;
    function onScroll() {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      if (range <= 0) return;
      const progress = range - window.scrollY <= 1 ? 100 : (100 * window.scrollY) / range;
      [25, 50, 75, 100].forEach((threshold) => {
        if (progress >= threshold && !seenScroll.current.has(threshold)) {
          seenScroll.current.add(threshold);
          track('scroll', String(threshold));
        }
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [canTrack, track]);

  if (!data) return <main role="status">{error || 'Loading experience…'}</main>;

  const { settings, sections } = data;
  const byKind = (kind) => sections.find((section) => section.kind === kind);
  const hero = byKind('hero');
  const enquiry = byKind('enquiry');
  const navigation = byKind('navigation');
  const footer = byKind('footer');
  const assistant = byKind('assistant');
  const proofKinds = ['trusted', 'testimonials', 'credentials', 'case-studies', 'awards'];
  const landing = sections.filter((section) => Object.hasOwn(sectionTypes, section.kind) && !layoutKinds.has(section.kind)
    && (section.kind === 'custom' || byKind(section.kind) === section)
    && (!proofKinds.includes(section.kind) || section.items.length));
  const anchors = new Set(['main', ...landing.map(sectionAnchor)]);
  const serviceIcons = [Search, Target, BarChart3, TrendingUp, CircleDollarSign, Check];

  function linkFor(value) {
    if (value === '@email') return safeLink('mailto:' + settings.email);
    const link = safeLink(value);
    return link.startsWith('#') && !anchors.has(link.slice(1)) ? '' : link;
  }

  function renderAction(entry, className, secondary = false) {
    const copy = entry.content || entry;
    const label = secondary ? copy.secondary : copy.button;
    const href = linkFor(secondary ? copy.secondaryHref : copy.href);
    return label && href ? (
      <a className={className} href={href} onClick={() => track('click', label)}>
        {label} <ArrowRight size={16} />
      </a>
    ) : null;
  }

  function renderSection(section) {
    const id = sectionAnchor(section);
    const sectionReveal = (delay = 0) => {
      if (reduceMotion || section.animation === 'none') return {};
      const props = reveal(delay);
      const initial = section.animation === 'scale' ? { opacity: 0, scale: .96 }
        : section.animation === 'slide' ? props.initial : { opacity: 0 };
      return { ...props, initial, whileInView: { opacity: 1, y: 0, scale: 1 },
        transition: { ...props.transition, duration: section.duration } };
    };
    switch (section.kind) {
      case 'enquiry':
        return hero ? null : <section className="standalone-enquiry" key={section.id}><GrowthPlanForm section={section} /></section>;
      case 'hero': {
        const hero = section;
        return (
          <motion.section className={enquiry ? 'campaign-hero' : 'campaign-hero hero-without-form'}
            id={id} key={section.id} {...sectionReveal()}>
            <div className="hero-copy">
              {hero.content?.eyebrow && <span className="hero-kicker"><span /> {hero.content.eyebrow}</span>}
              <h1>{hero.title}</h1>
              <p className="hero-description">
                {hero.subtitle}
              </p>
              <div className="hero-actions">
                {renderAction(hero, 'primary-cta', false)}
                {renderAction(hero, 'text-cta', true)}
              </div>
              <div className="hero-assurance">
                {hero.items.map((item, index) => <span key={index}><Check size={15} /> {item.title}</span>)}
              </div>
            </div>
            {enquiry && <div className="hero-form-wrap">
              <GrowthPlanForm section={enquiry} />
            </div>}
          </motion.section>
        );
      }

      case 'services': {
        const services = section;
        return (
          <motion.section className="performance-section services-section" {...sectionReveal()} id={id} key={section.id}>
            <div className="section-heading">
              <div>
                {services.content?.eyebrow && <span className="section-eyebrow">{services.content.eyebrow}</span>}
                <h2>{services.title}</h2>
              </div>
              <p>{services.subtitle}</p>
            </div>
            <div className="service-grid">
              {section.items.map((item, index) => {
                const Icon = serviceIcons[index % serviceIcons.length];
                return (
                  <motion.article
                    className="service-card"
                    data-spotlight
                    key={`${item.title}-${index}`}
                    {...sectionReveal(Math.min(index * 0.055, 0.28))}
                    whileHover={reduceMotion ? undefined : { y: -5, transition: { duration: 0.18 } }}
                  >
                    <span className="service-icon"><Icon size={20} /></span>
                    <span className="service-index">{String(index + 1).padStart(2, '0')}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    {renderAction(item, "card-action")}
                  </motion.article>
                );
              })}
            </div>
          </motion.section>
        );
      }
      case 'measurement': {
        const measurement = section;
        const heights = (measurement.content?.chartValues ?? '34,49,42,63,54,72,66,88,76,96,82,100')
          .split(',').filter((value) => value.trim())
          .map(Number).filter((value) => Number.isFinite(value) && value >= 0 && value <= 100);
        return (
          <motion.section className="measurement-band" {...sectionReveal()} id={id} key={section.id}>
            <div className="measurement-copy">
              {measurement.content?.eyebrow && <span className="section-eyebrow">{measurement.content.eyebrow}</span>}
              <h2>{measurement.title}</h2>
              <p>{measurement.subtitle}</p>
              {renderAction(measurement, '', false)}
            </div>
            <div className="measurement-board" aria-label={measurement.content?.chartTitle} data-spotlight>
              <div className="board-topline">
                <span><span className="live-dot" /> {measurement.content?.chartTitle}</span>
                <span>{measurement.content?.chartNote}</span>
              </div>
              <div className="board-metrics">
                {measurement.items.map((item, index) => (
                  <div key={index}><small>{item.title}</small><strong>{item.text}</strong><span>{item.detail}</span></div>
                ))}
              </div>
              {!!heights.length && <div className="board-chart">
                <div className="chart-caption"><span>{measurement.content?.chartCaption}</span></div>
                <div className="chart-bars" aria-hidden="true">
                  {heights.map((height, index) => (
                    <motion.span
                      key={index}
                      style={{ '--bar-height': `${height}%`, transformOrigin: 'bottom' }}
                      initial={reduceMotion ? false : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : index * 0.045, ease: 'easeOut' }}
                    />
                  ))}
                </div>
                <div className="chart-baseline"><span>{measurement.content?.chartStart}</span><span>{measurement.content?.chartMiddle}</span><span>{measurement.content?.chartEnd}</span></div>
              </div>}
            </div>
          </motion.section>
        );
      }
      case 'process': {
        const process = section;
        return (
          <motion.section className="performance-section approach-section" {...sectionReveal()} id={id} key={section.id}>
            <div className="section-heading centered-heading">
              {process.content?.eyebrow && <span className="section-eyebrow">{process.content.eyebrow}</span>}
              <h2>{process.title}</h2>
              <p>{process.subtitle}</p>
            </div>
            <div className="approach-grid">
              {section.items.map((item, index) => (
                <motion.article
                  className="approach-card"
                  data-spotlight
                  key={`${item.title}-${index}`}
                  {...sectionReveal(Math.min(index * 0.09, 0.27))}
                  whileHover={reduceMotion ? undefined : { y: -4, transition: { duration: 0.18 } }}
                >
                  <span className="approach-number">0{index + 1}</span>
                  <span className="approach-connector" aria-hidden="true" />
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                    {renderAction(item, "card-action")}
                </motion.article>
              ))}
            </div>
          </motion.section>
        );
      }
      case 'portfolio': {
        const portfolio = section;
        return (
          <motion.section className="performance-section concept-section" {...sectionReveal()} id={id} key={section.id}>
            <div className="concept-heading">
              <div>
                {portfolio.content?.eyebrow && <span className="section-eyebrow">{portfolio.content.eyebrow}</span>}
                <h2>{portfolio.title}</h2>
              </div>
              <p>{portfolio.subtitle}</p>
            </div>
            <div className="concept-grid">
              {section.items.map((item, index) => {
                const builtInImage = getConceptImage(item);
                const image = imageSource(item.imageUrl) || builtInImage?.src;
                return (
                  <motion.article
                    className="concept-card"
                    data-spotlight
                    key={`${item.title}-${index}`}
                    {...sectionReveal(Math.min(index * 0.1, 0.3))}
                    whileHover={reduceMotion ? undefined : { y: -5, transition: { duration: 0.18 } }}
                  >
                    <span className="concept-label">{portfolio.content?.label}</span>
                    {image && (
                      <div className="concept-photo">
                        <img src={image} alt={item.alt || builtInImage?.alt || ''} loading="lazy" decoding="async" />
                      </div>
                    )}
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    {renderAction(item, "card-action")}
                    {portfolio.content?.note && <span className="concept-note">{portfolio.content.note}</span>}
                  </motion.article>
                );
              })}
            </div>
          </motion.section>
        );
      }
      case 'about': {
        const about = section;
        return (
          <motion.section className="why-section" {...sectionReveal()} id={id} key={section.id}>
            <div className="why-intro">
              {about.content?.eyebrow && <span className="section-eyebrow">{about.content.eyebrow}</span>}
              <h2>{about.title}</h2>
              <p>{about.subtitle}</p>
              {renderAction(about, 'primary-cta', false)}
            </div>
            <div className="why-points">
              {section.items.map((item, index) => (
                <motion.article
                  data-spotlight
                  key={`${item.title}-${index}`}
                  {...sectionReveal(Math.min(index * 0.08, 0.3))}
                >
                  <span className="why-point-icon"><Check size={18} /></span>
                  <div><h3>{item.title}</h3><p>{item.text}</p>
                    {renderAction(item, "card-action")}</div>
                </motion.article>
              ))}
            </div>
          </motion.section>
        );
      }
      case 'faq': {
        const faq = section;
        return (
          <motion.section className="performance-section faq-section" {...sectionReveal()} id={id} key={section.id}>
            <div className="faq-intro">
              {faq.content?.eyebrow && <span className="section-eyebrow">{faq.content.eyebrow}</span>}
              <h2>{faq.title}</h2>
              <p>{faq.subtitle}</p>
              {renderAction(faq, '', false)}
            </div>
            <div className="faq-list">
              {section.items.map((item, index) => (
                <details
                  data-spotlight
                  key={`${item.title}-${index}`}
                  onToggle={(event) => {
                    if (event.currentTarget.open) track('faq', String(index));
                  }}
                >
                  <summary>{item.title}<span aria-hidden="true">+</span></summary>
                  <p>{item.text}</p>
                    {renderAction(item, "card-action")}
                </details>
              ))}
            </div>
          </motion.section>
        );
      }
      case 'contact': {
        const contact = section;
        return (
          <motion.section className="final-cta" {...sectionReveal()} id={id} key={section.id}>
            <div>
              {contact.content?.eyebrow && <span className="section-eyebrow">{contact.content.eyebrow}</span>}
              <h2>{contact.title}</h2>
              <p>{contact.subtitle}</p>
            </div>
            {renderAction(contact, 'final-cta-button', false)}
            <span className="final-cta-orbit" aria-hidden="true" />
          </motion.section>
        );
      }
      default:
        return <LandingCards key={section.id} id={id} section={section} reveal={sectionReveal} linkFor={linkFor} track={track} />;
    }
  }

  async function chooseAnalytics(choice) {
    const change = ++decision.current;
    let suffix = '';
    try {
      localStorage.setItem('analytics', choice);
    } catch {
      suffix = ' This choice applies to the current page only.';
    }
    setConsent(choice);
    setPrivacyOpen(false);
    if (choice === 'no') {
      setPrivacyStatus('Analytics off.' + suffix);
      return;
    }
    setPrivacyStatus('Analytics allowed. Connecting?' + suffix);
    try {
      await recordPage();
      if (change === decision.current) setPrivacyStatus('Analytics on. Page view recorded.' + suffix);
    } catch {
      if (change === decision.current) setPrivacyStatus('Analytics allowed. The server could not record this page view. Try again from Privacy preferences.' + suffix);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="site performance-site" onPointerMove={reduceMotion ? undefined : positionCardLight}
        style={{ '--accent': /^#[0-9a-f]{6}$/i.test(settings.accent) ? settings.accent : '#c8f169' }}>
        <div className="performance-backdrop" aria-hidden="true" />
        {navigation?.content?.skip && <a className="skip" href="#main">{navigation.content.skip}</a>}
        {navigation && (
          <header className="performance-header">
            <a className="brand performance-brand" href={hero ? '#home' : '#main'}>
              <span className="brand-mark"><Sparkles size={18} /></span><span>{settings.brand}</span>
            </a>
            {navigation.content?.menu && !!navigation.items.length && (
              <button className="mobile" aria-expanded={menuOpen} aria-controls="primary-navigation"
                onClick={() => setMenuOpen(!menuOpen)}><Menu /> {navigation.content.menu}</button>
            )}
            <nav id="primary-navigation" className={menuOpen || !navigation.content?.menu ? 'open' : ''}>
              {navigation.items.map((item, index) => {
                const href = linkFor(item.href);
                return href && <a key={index} href={href} onClick={() => {
                  track('click', item.title);
                  setMenuOpen(false);
                }}>{item.title}</a>;
              })}
            </nav>
            {renderAction(navigation, 'header-cta')}
          </header>
        )}
        <main id="main" className="performance-main">{landing.map(renderSection)}</main>
        {footer && (
          <motion.footer className="performance-footer" {...reveal()}>
            <strong>{settings.brand}</strong>
            {settings.footer && <p>{settings.footer}</p>}
            {!!settings.email && <a href={linkFor('@email')}>{settings.email}</a>}
            {footer.items.map((item, index) => {
              const href = linkFor(item.href);
              return href && <a key={index} href={href} onClick={() => track('click', item.title)}>{item.title}</a>;
            })}
            {privacy && footer.content?.privacy && (
              <button type="button" className="quiet" aria-expanded={privacyOpen} aria-controls="analytics-preferences"
                onClick={() => {
                  setPrivacyStatus('');
                  setPrivacyOpen((open) => !open);
                }}>{footer.content.privacy}</button>
            )}
            {footer.content?.copyright && <span>? {new Date().getFullYear()} {settings.brand}. {footer.content.copyright}</span>}
          </motion.footer>
        )}
        {privacy && <div className="privacy-status" role="status">{privacyStatus}</div>}
        {privacy && (
          <aside className="consent" id="analytics-preferences" aria-label={privacy.title} hidden={!privacyOpen}>
            <h2>{privacy.title}</h2>
            <p>{privacy.subtitle}</p>
            {consent && <p className="privacy-choice">Current preference: {consent === 'yes' ? 'Allowed' : 'Off'}</p>}
            {privacy.content?.allow && <button type="button" onClick={() => chooseAnalytics('yes')}>{privacy.content.allow}</button>}
            {privacy.content?.decline && <button type="button" className="quiet" onClick={() => chooseAnalytics('no')}>{privacy.content.decline}</button>}
          </aside>
        )}
        {assistant && <SiteAssistant section={assistant} sections={sections}
          submitLead={(lead) => api('lead/', 'POST', lead)} linkFor={(value) =>
          value === '@email' && (!settings.email || /@example\.(com|org|net)$/i.test(settings.email)) ? '' : linkFor(value)} />}
      </div>
    </MotionConfig>
  );
}

function AnalyticsDashboard({ data, days, onDaysChange, loading, onRefresh }) {
  const maxDaily = Math.max(1, ...data.daily.map((point) => point.total));
  const linePoints = data.daily
    .map((point, index) => {
      const x = data.daily.length === 1 ? 320 : 24 + (592 * index) / (data.daily.length - 1);
      const y = 174 - (142 * point.total) / maxDaily;
      return `${x},${y}`;
    })
    .join(' ');
  const labelIndexes = [...new Set([0, Math.floor((data.daily.length - 1) / 2), data.daily.length - 1])];
  const dateLabel = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });

  return (
    <section className="analytics">
      <div className="analytics-toolbar">
        <label>
          Date range
          <select value={days} onChange={(event) => onDaysChange(Number(event.target.value))}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </label>
        <button className="quiet" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={16} /> {loading ? 'Updating…' : 'Refresh'}
        </button>
        <span className="analytics-period">
          {dateLabel(data.start_date)} – {dateLabel(data.end_date)}
        </span>
      </div>

      <div className="analytics-metrics">
        <article className="analytics-stat">
          <span>Total events</span>
          <strong>{data.total_events.toLocaleString()}</strong>
          <small>Across the selected period</small>
        </article>
        <article className="analytics-stat">
          <span>Page views</span>
          <strong>{data.page_views.toLocaleString()}</strong>
          <small>Recorded page visits</small>
        </article>
        <article className="analytics-stat">
          <span>Interactions</span>
          <strong>{data.interactions.toLocaleString()}</strong>
          <small>Clicks, scrolls, and other events</small>
        </article>
        <article className="analytics-stat">
          <span>Tracked targets</span>
          <strong>{data.tracked_targets.toLocaleString()}</strong>
          <small>Distinct pages or interface elements</small>
        </article>
      </div>

      <div className="analytics-panels">
        <article className="analytics-panel analytics-trend">
          <div className="analytics-panel-heading">
            <div>
              <h2><Activity size={18} /> Event activity</h2>
              <p>Recorded events per day</p>
            </div>
            <strong>{data.total_events.toLocaleString()} total</strong>
          </div>
          {data.total_events === 0 && (
            <p className="analytics-empty">No events recorded in this period.</p>
          )}
          <svg
            className="analytics-chart"
            viewBox="0 0 640 205"
            role="img"
            aria-label={`Daily event activity over the last ${days} days`}
          >
            {[32, 103, 174].map((y) => (
              <line key={y} x1="24" y1={y} x2="616" y2={y} className="chart-gridline" />
            ))}
            <polyline points={linePoints} className="chart-line" />
            {data.daily.map((point, index) => {
              const x =
                data.daily.length === 1 ? 320 : 24 + (592 * index) / (data.daily.length - 1);
              const y = 174 - (142 * point.total) / maxDaily;
              return <circle key={point.date} cx={x} cy={y} r="3" className="chart-point" />;
            })}
          </svg>
          <div className="chart-date-labels">
            {labelIndexes.map((index) => (
              <span key={index}>{dateLabel(data.daily[index].date)}</span>
            ))}
          </div>
        </article>

        <article className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Events by action</h2>
              <p>Interaction type breakdown</p>
            </div>
          </div>
          {data.actions.length === 0 ? (
            <p className="analytics-empty">No action data for this period.</p>
          ) : (
            <div className="analytics-bars">
              {data.actions.map((item) => {
                const max = Math.max(...data.actions.map((action) => action.total));
                return (
                  <div className="analytics-bar-row" key={item.action}>
                    <div className="analytics-bar-label">
                      <span>{item.action}</span>
                      <strong>{item.total.toLocaleString()}</strong>
                    </div>
                    <div className="analytics-bar-track">
                      <span style={{ width: `${(100 * item.total) / max}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        <article className="analytics-panel analytics-targets">
          <div className="analytics-panel-heading">
            <div>
              <h2>Top targets</h2>
              <p>Most frequently tracked pages and elements</p>
            </div>
          </div>
          {data.targets.length === 0 ? (
            <p className="analytics-empty">No targets recorded for this period.</p>
          ) : (
            <ol className="analytics-target-list">
              {data.targets.map((item) => (
                <li key={item.target}>
                  <span>{item.target}</span>
                  <strong>{item.total.toLocaleString()}</strong>
                </li>
              ))}
            </ol>
          )}
        </article>
      </div>
    </section>
  );
}

const adminModules = {
  sections: { title: 'Website content', label: 'Sections', icon: LayoutDashboard, description: 'Manage what visitors see on the landing page and in Ask NOVEX.' },
  leads: { title: 'Lead inbox', label: 'Leads', icon: Target, description: 'Review enquiries, update their status, and keep follow-up notes.' },
  analytics: { title: 'Site analytics', label: 'Analytics', icon: BarChart3, description: 'View activity from visitors who allow analytics.' },
  events: { title: 'Analytics events', label: 'Events', icon: Activity, description: 'Browse individual events collected by the site.' },
  settings: { title: 'Site settings', label: 'Settings', icon: Sparkles, description: 'Update the site name, contact email, and footer copy.' },
};

const leadStatuses = { new: 'New', 'in progress': 'In progress', completed: 'Completed' };
const eventNames = { page: 'Page view', click: 'Click', scroll: 'Scroll', faq: 'FAQ opened', filter: 'Filter', theme: 'Theme' };

function adminTitle(tab, row) {
  if (tab === 'events') return eventNames[row.action] || row.action;
  return row.title || row.brand || row.name;
}

function recordState(tab, row) {
  if (tab === 'sections') return row.visible ? 'published' : 'draft';
  if (tab === 'leads') return row.status;
  return row.action;
}

function adminStateLabel(tab, state) {
  if (tab === 'sections') return state === 'published' ? 'Published' : 'Draft';
  if (tab === 'leads') return leadStatuses[state] || state;
  return eventNames[state] || state;
}

function AdminRecordFields({ tab, edit, setEdit }) {
  const fields = tab === 'settings' ? [
    ['brand', 'Site name', 'text', 100], ['email', 'Contact email', 'email'], ['footer', 'Footer text', 'text', 200],
    ['accent', 'Accent color', 'color'],
  ] : [
    ['name', 'Name', 'text', 120], ['email', 'Email', 'email'], ['kind', 'Enquiry type', 'text', 30],
    ['message', 'Message'], ['notes', 'Follow-up notes'],
  ];

  return (
    <>
      {fields.map(([key, label, type, maxLength]) => (
        <EditorText key={key} label={label} value={edit[key]} onChange={(value) => setEdit({ ...edit, [key]: value })}
          type={type} maxLength={maxLength} multiline={!type} required={key !== 'notes'} />
      ))}
      {tab === 'leads' && (
        <label>Status
          <select value={edit.status} onChange={(event) => setEdit({ ...edit, status: event.target.value })}>
            {Object.entries(leadStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      )}
    </>
  );
}

function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('token') || '');
  const [tab, setTab] = useState('sections');
  const [rows, setRows] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(Boolean(token));
  const [pending, setPending] = useState(false);
  const [edit, setEdit] = useState(null);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const request = useRef(0);
  const editor = useRef(null);

  const load = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setLoadError('');
    try {
      const path = tab === 'analytics' ? 'analytics/?days=' + days : tab + '/';
      const result = await api('manage/' + path, 'GET', null, token);
      if (current !== request.current) return;
      if (tab === 'analytics') setAnalyticsData(result);
      else setRows(result);
    } catch {
      if (current === request.current) setLoadError('Could not load this workspace. Try refreshing, or sign in again.');
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [token, tab, days]);

  useEffect(() => {
    if (token) load();
    return () => { request.current += 1; };
  }, [token, load]);

  useEffect(() => {
    if (edit) editor.current?.focus();
  }, [edit?.id, Boolean(edit)]);

  function selectTab(name) {
    if (tab === name) return;
    request.current += 1;
    setLoading(true);
    setRows([]);
    setAnalyticsData(null);
    setTab(name);
    setEdit(null);
    setSearch('');
    setFilter('');
    setMessage('');
    setLoadError('');
  }

  async function mutate(method, id, values, success, closeEditor = false) {
    if (pending) return;
    setPending(true);
    setMessage('');
    try {
      const saved = await api('manage/' + tab + '/' + (id ? id + '/' : ''), method, values, token);
      if (method === 'DELETE') {
        setRows((current) => current.filter((row) => row.id !== id));
      } else if (saved) {
        setRows((current) => {
          const next = id ? current.map((row) => row.id === id ? saved : row) : [saved, ...current];
          return tab === 'sections' ? next.sort((a, b) => a.order - b.order || a.id - b.id) : next;
        });
      }
      if (closeEditor || method === 'DELETE' && edit?.id === id) setEdit(null);
      setMessage(success);
    } catch (error) {
      setMessage('Could not complete the action. ' + error.message);
    } finally {
      setPending(false);
    }
  }

  function startEdit(row) {
    setMessage('');
    setEdit(row.kind === 'portfolio' && Array.isArray(row.items) ? {
      ...row, items: row.items.map((item) => ({ ...item, image: item.image ?? getConceptImage(item)?.id ?? '' })),
    } : row);
  }

  function addRecord() {
    setMessage('');
    if (tab === 'sections') {
      setEdit({
        kind: 'custom', title: '', subtitle: '', items: [], content: {},
        order: Math.max(0, ...rows.map((row) => row.order)) + 10,
        visible: false, animation: 'fade', duration: .6,
      });
    } else if (tab === 'leads') {
      setEdit({ name: '', email: '', kind: 'contact', message: '', notes: '', status: 'new' });
    } else {
      setEdit({ brand: 'NOVEX Digital', email: '', footer: '', accent: '#c8f169' });
    }
  }

  if (!token) {
    return (
      <main className="login admin-login">
        <LayoutDashboard size={25} aria-hidden="true" />
        <h1>Sign in to NOVEX CMS</h1>
        <form onSubmit={async (event) => {
          event.preventDefault();
          if (pending) return;
          const credentials = Object.fromEntries(new FormData(event.currentTarget));
          setPending(true);
          setMessage('');
          try {
            const result = await api('login/', 'POST', credentials);
            sessionStorage.setItem('token', result.token);
            setToken(result.token);
          } catch {
            setMessage('Sign-in failed. Check your details and try again.');
          } finally {
            setPending(false);
          }
        }}>
          <label>Username<input name="username" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <button disabled={pending}>{pending ? 'Signing in?' : 'Sign in'}</button>
          <p role="status">{message}</p>
        </form>
      </main>
    );
  }

  const module = adminModules[tab];
  const states = tab === 'sections' ? ['published', 'draft']
    : tab === 'leads' ? Object.keys(leadStatuses)
    : [...new Set(rows.map((row) => row.action).filter(Boolean))].sort();
  const query = search.trim().toLowerCase();
  const results = rows.filter((row) => (!filter || recordState(tab, row) === filter)
    && [adminTitle(tab, row), sectionTypes[row.kind], row.kind, row.subtitle, row.email, row.message, row.notes, row.target]
      .some((value) => String(value ?? '').toLowerCase().includes(query)));
  const addLabel = { sections: 'Add section', leads: 'Add lead', settings: 'Add site settings' }[tab];
  const canAdd = addLabel && (tab !== 'settings' || rows.length === 0);
  const editingRecord = Boolean(edit?.id);

  return (
    <div className="admin admin-workspace">
      <aside className="admin-sidebar">
        <h2><LayoutDashboard size={22} /> NOVEX CMS</h2>
        <nav aria-label="Admin modules">
          {Object.entries(adminModules).map(([name, entry]) => (
            <button key={name} type="button" className="quiet" aria-current={tab === name ? 'page' : undefined}
              disabled={pending} onClick={() => selectTab(name)}>
              <entry.icon size={18} /> {entry.label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-actions">
          <a href="/" target="_blank" rel="noreferrer">View website <ArrowUpRight size={15} /></a>
          <button type="button" className="quiet" disabled={pending} onClick={() => {
            request.current += 1;
            sessionStorage.removeItem('token');
            setRows([]);
            setAnalyticsData(null);
            setEdit(null);
            setMessage('');
            setToken('');
          }}>Sign out</button>
        </div>
      </aside>
      <main>
        <div className="admin-page-heading">
          <div><h1>{module.title}</h1><p>{module.description}</p></div>
          <div className="admin-page-actions">
            {(tab !== 'analytics' || !analyticsData) && (
              <button type="button" className="quiet" onClick={load} disabled={loading || pending}>
                <RefreshCw size={16} /> Refresh
              </button>
            )}
            {canAdd && !loadError && <button type="button" disabled={loading || pending || Boolean(edit)} onClick={addRecord}>{addLabel}</button>}
          </div>
        </div>
        <p className="admin-feedback" role="status">{message}</p>
        {loadError && <p className="admin-feedback" role="alert">{loadError}</p>}
        {tab === 'analytics' ? (
          analyticsData ? <AnalyticsDashboard data={analyticsData} days={days} onDaysChange={setDays}
            loading={loading} onRefresh={load} /> : loading && <p role="status">Loading analytics?</p>
        ) : (
          <div aria-busy={loading}>
            {tab !== 'settings' && (
              <div className="admin-toolbar">
                <label>Search {module.label.toLowerCase()}
                  <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
                </label>
                <label>{tab === 'events' ? 'Event type' : 'Status'}
                  <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                    <option value="">All</option>
                    {states.map((state) => <option key={state} value={state}>
                      {adminStateLabel(tab, state)} ({rows.filter((row) => recordState(tab, row) === state).length})
                    </option>)}
                  </select>
                </label>
                <span aria-live="polite">{results.length} of {rows.length} records</span>
              </div>
            )}
            {edit && (
              <form className="editor admin-editor" ref={editor} tabIndex={-1} onSubmit={(event) => {
                event.preventDefault();
                const { id, created, ...values } = edit;
                mutate(id ? 'PATCH' : 'POST', id, values, id ? 'Changes saved.' : 'Record created.', true);
              }}>
                <h2>{editingRecord ? 'Edit record' : addLabel}</h2>
                <fieldset disabled={pending || loading} className="admin-editor-fields">
                  {tab === 'sections' ? <SectionEditor section={edit} onChange={setEdit} sections={rows} />
                    : <AdminRecordFields tab={tab} edit={edit} setEdit={setEdit} />}
                  <div className="admin-record-actions">
                    <button type="submit">{pending ? 'Saving?' : 'Save changes'}</button>
                    <button type="button" className="quiet" onClick={() => setEdit(null)}>Cancel</button>
                  </div>
                </fieldset>
              </form>
            )}
            <div className="records admin-records">
              {results.map((row) => {
                const state = recordState(tab, row);
                const preview = tab === 'sections' && row.visible && Object.hasOwn(sectionTypes, row.kind) && !layoutKinds.has(row.kind);
                return (
                  <article key={row.id}>
                    <div className="admin-record-header">
                      <h2>{adminTitle(tab, row)}</h2>
                      {state && <span className="admin-record-status" data-state={state}>{adminStateLabel(tab, state)}</span>}
                    </div>
                    {(row.subtitle || row.email || row.target) && <p>{row.subtitle || row.email || row.target}</p>}
                    {tab === 'sections' && <small>{sectionTypes[row.kind] || row.kind} ? Order {row.order} ? {row.items.length} items</small>}
                    {row.created && <small><time dateTime={row.created}>{new Date(row.created).toLocaleString()}</time></small>}
                    {tab === 'leads' && <details>
                      <summary>Enquiry details</summary>
                      <p>{row.message}</p>
                      {row.notes && <p>Notes: {row.notes}</p>}
                    </details>}
                    {tab !== 'events' && (
                      <div className="admin-record-actions">
                        <button type="button" className="quiet" disabled={pending || loading || Boolean(edit)} onClick={() => startEdit(row)}>Edit</button>
                        {tab === 'sections' && <button type="button" className="quiet" disabled={pending || loading || Boolean(edit)} onClick={() =>
                          mutate('PATCH', row.id, { visible: !row.visible }, row.visible ? 'Section unpublished.' : 'Section published.')}>
                          {row.visible ? 'Unpublish' : 'Publish'}
                        </button>}
                        {preview && <a className="admin-preview" href={'/#' + sectionAnchor(row)} target="_blank" rel="noreferrer">
                          View section <ArrowUpRight size={14} />
                        </a>}
                        {tab === 'leads' && <label className="admin-lead-status">
                          <span>Status</span>
                          <select disabled={pending || loading || Boolean(edit)} value={row.status} onChange={(event) =>
                            mutate('PATCH', row.id, { status: event.target.value }, 'Lead status updated.')}>
                            {Object.entries(leadStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>}
                        {['sections', 'leads'].includes(tab) && (
                          <button type="button" className="quiet admin-delete" disabled={pending || loading || Boolean(edit)} onClick={() => {
                            if (window.confirm('Delete ?' + adminTitle(tab, row) + '??')) {
                              mutate('DELETE', row.id, null, 'Record deleted.');
                            }
                          }}>Delete</button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
            {loading && results.length === 0 && <p role="status">Loading records?</p>}
            {!loading && !loadError && !edit && results.length === 0 && (
              <p className="admin-empty">{search || filter ? 'No records match your search and filters.' : 'No records yet.'}</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  location.pathname.startsWith('/admin-dashboard') ? <Admin /> : <Site />,
);

