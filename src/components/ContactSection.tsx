import { useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Mail, MessageSquare } from 'lucide-react'
import { PROFILE } from '../data/content'

export function ContactSection() {
  const [copiedKey, setCopiedKey] = useState<'email' | 'wechat' | null>(null)

  const copyText = async (key: 'email' | 'wechat', value: string) => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const el = document.createElement('textarea')
      el.value = value
      el.style.position = 'fixed'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopiedKey(key)
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current))
    }, 2200)
  }

  return (
    <section className="section section--bordered section--subtle" id="contact" style={{ paddingBottom: 0 }}>
      <div className="container">
        <div className="contact-card-shell" data-reveal>
          <div className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            <span>06 / CONNECT</span>
          </div>

          <h2 className="contact-head__title">{PROFILE.missionCn}</h2>
          <p className="contact-head__sub">{PROFILE.missionEn}</p>

          <div className="contact-rows">
            <div className="contact-item">
              <div className="contact-item__label">
                <span>GOOGLE MAIL</span>
                <Mail size={14} />
              </div>
              <div className="contact-item__val">{PROFILE.contact.email}</div>
              <div className="contact-item__actions">
                <a href={`mailto:${PROFILE.contact.email}`} className="chip-btn">
                  <span>发邮件</span>
                  <ArrowUpRight size={13} />
                </a>
                <button
                  type="button"
                  className={`chip-btn${copiedKey === 'email' ? ' is-copied' : ''}`}
                  onClick={() => copyText('email', PROFILE.contact.email)}
                >
                  {copiedKey === 'email' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === 'email' ? '已复制' : '复制'}</span>
                </button>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-item__label">
                <span>WECHAT</span>
                <MessageSquare size={14} />
              </div>
              <div className="contact-item__val">{PROFILE.contact.wechat}</div>
              <div className="contact-item__actions">
                <button
                  type="button"
                  className={`chip-btn${copiedKey === 'wechat' ? ' is-copied' : ''}`}
                  onClick={() => copyText('wechat', PROFILE.contact.wechat)}
                >
                  {copiedKey === 'wechat' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === 'wechat' ? '已复制微信号' : '复制微信号'}</span>
                </button>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-item__label">
                <span>GITHUB</span>
                <Github size={14} />
              </div>
              <div className="contact-item__val">@{PROFILE.contact.githubHandle}</div>
              <div className="contact-item__actions">
                <a
                  href={PROFILE.contact.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="chip-btn"
                >
                  <span>访问主页</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <footer className="site-footer">
          <div className="mono">© 2026 {PROFILE.name}</div>
          <div>{PROFILE.bioQuote}</div>
          <a href="#top" className="site-footer__top">
            <span>TOP</span>
            <ArrowUp size={13} />
          </a>
        </footer>
      </div>
    </section>
  )
}
