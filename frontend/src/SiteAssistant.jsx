import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MessageCircle, Send, X } from 'lucide-react';
import { answerQuestion } from './assistantAnswers';

export default function SiteAssistant({ section, sections, linkFor, submitLead }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [handoff, setHandoff] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const launcher = useRef(null);
  const panel = useRef(null);
  const messageList = useRef(null);
  const copy = section.content || {};
  const topics = section.items.filter((item) => item.label === 'Shortcut');

  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  useEffect(() => {
    if (messageList.current) messageList.current.scrollTop = messageList.current.scrollHeight;
  }, [messages, open, handoff]);

  function close() {
    setOpen(false);
    launcher.current?.focus();
  }

  function ask(question) {
    const text = question.trim();
    if (!text) return;
    const entry = topics.find((item) => item.title === text);
    const reply = entry?.text
      ? { text: entry.text, href: entry.href, button: entry.button }
      : answerQuestion(text, sections, section, messages.at(-1)?.reply.topic);
    setMessages((current) => [...current, { question: text, reply }].slice(-12));
    setInput('');
  }

  async function sendEnquiry(event) {
    event.preventDefault();
    if (pending || !handoff) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      await submitLead({ name: fields.name, email: fields.email, message: fields.message, kind: handoff.kind });
      setHandoff(null);
      setMessages((current) => [...current, {
        question: handoff.title,
        reply: { text: copy.sent || 'Your enquiry was sent to NOVEX.' },
      }].slice(-12));
    } catch {
      setError(copy.submitError || 'Could not send your enquiry. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="site-assistant">
      {open && (
        <section className="assistant-panel" id="site-assistant" aria-labelledby="assistant-heading" tabIndex={-1}
          ref={panel} onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}>
          <div className="assistant-header">
            <div><h2 id="assistant-heading">{section.title}</h2>{copy.note && <p>{copy.note}</p>}</div>
            <button type="button" className="assistant-close" aria-label={copy.close || 'Close assistant'} onClick={close}><X size={20} /></button>
          </div>
          <div role="log" aria-live="polite" aria-relevant="additions" className="assistant-messages" ref={messageList}>
            {section.subtitle && <p className="assistant-reply">{section.subtitle}</p>}
            {topics.length > 0 && (
              <div className="assistant-topics">
                {topics.map((topic, index) => <button type="button" key={index} onClick={() => ask(topic.title)}>{topic.title}</button>)}
              </div>
            )}
            {messages.map(({ question, reply }, index) => {
              const href = linkFor(reply.href);
              return (
                <React.Fragment key={index}>
                  <p className="assistant-question">{question}</p>
                  <div className="assistant-reply">
                    {reply.text && <p>{reply.text}</p>}
                    {href && reply.button && <a href={href} onClick={close}>{reply.button}<ArrowUpRight size={14} /></a>}
                    {reply.handoff && reply.button && (
                      <button type="button" className="assistant-handoff" disabled={pending} onClick={() => {
                        setError('');
                        setHandoff({ kind: reply.handoff, title: reply.button });
                      }}>{reply.button}</button>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          {handoff ? (
            <form className="assistant-enquiry" onSubmit={sendEnquiry} aria-label={handoff.title}>
              <strong>{handoff.title}</strong>
              <label>{copy.name || 'Your name'}<input name="name" autoComplete="name" required maxLength={120} /></label>
              <label>{copy.email || 'Email'}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
              <label>{copy.message || 'Your message'}<textarea name="message" required maxLength={1500} /></label>
              <label className="assistant-consent">
                <input type="checkbox" required />{copy.consent || 'I agree to be contacted about this enquiry.'}
              </label>
              {error && <p role="alert">{error}</p>}
              <div>
                <button type="submit" disabled={pending}>{copy.submit || 'Send enquiry'}</button>
                <button type="button" className="quiet" disabled={pending} onClick={() => setHandoff(null)}>{copy.cancel || 'Back to chat'}</button>
              </div>
            </form>
          ) : <form className="assistant-form" onSubmit={(event) => {
            event.preventDefault();
            ask(input);
          }}>
            <input aria-label={copy.input || 'Ask a question'} value={input}
              placeholder={copy.input || 'Ask a question'} maxLength={300} onChange={(event) => setInput(event.target.value)} />
            <button type="submit" aria-label={copy.send || 'Send question'} disabled={!input.trim()}><Send size={18} /></button>
          </form>}
        </section>
      )}
      <button className="assistant-launcher" type="button" aria-expanded={open} aria-controls={open ? 'site-assistant' : undefined}
        ref={launcher} onClick={() => open ? close() : setOpen(true)}>
        {open ? <X size={19} /> : <MessageCircle size={19} />}
        {open ? copy.close || 'Close assistant' : copy.launch || section.title}
      </button>
    </div>
  );
}
