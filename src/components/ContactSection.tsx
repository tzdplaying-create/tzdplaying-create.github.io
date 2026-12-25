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
    <section className="section" id="contact" style={{ paddingBottom: 0 }}>
      <div className="container">
        <div className="contact-card-shell" data-reveal>
          <h2 className="contact-head__title">
            把时间，还给<span className="section-head__accent">真正重要的事</span>。
          </h2>
          <p className="contact-head__sub">{PROFILE.missionEn}</p>

          <div className="contact-rows">
            <div className="contact-item">
              <div className="contact-item__label">
                <span>邮箱</span>
                <Mail size={16} strokeWidth={2.2} />
              </div>
              <div className="contact-item__val">{PROFILE.contact.email}</div>
              <div className="contact-item__actions">
                <a href={`mailto:${PROFILE.contact.email}`} className="chip-btn">
                  <span>发邮件</span>
                  <ArrowUpRight size={14} strokeWidth={2.2} />
                </a>
                <button
                  type="button"
                  className={`chip-btn${copiedKey === 'email' ? ' is-copied' : ''}`}
                  onClick={() => copyText('email', PROFILE.contact.email)}
                >
                  {copiedKey === 'email' ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={2.2} />}
                  <span>{copiedKey === 'email' ? '已复制' : '复制'}</span>
                </button>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-item__label">
                <span>微信</span>
                <MessageSquare size={16} strokeWidth={2.2} />
              </div>
              <div className="contact-item__val">{PROFILE.contact.wechat}</div>
              <div className="contact-item__actions">
                <button
                  type="button"
                  className={`chip-btn${copiedKey === 'wechat' ? ' is-copied' : ''}`}
                  onClick={() => copyText('wechat', PROFILE.contact.wechat)}
                >
                  {copiedKey === 'wechat' ? <Check size={14} strokeWidth={2.2} /> : <Copy size={14} strokeWidth={2.2} />}
                  <span>{copiedKey === 'wechat' ? '已复制微信号' : '复制微信号'}</span>
                </button>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-item__label">
                <span>GitHub</span>
                <Github size={16} strokeWidth={2.2} />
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
                  <ArrowUpRight size={14} strokeWidth={2.2} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <footer className="site-footer">
          <div>© 2026 {PROFILE.name}</div>
          <p className="site-footer__quote">“{PROFILE.bioQuote}”</p>
          <a href="#top" className="site-footer__top">
            <span>回到顶部</span>
            <ArrowUp size={14} strokeWidth={2.2} />
          </a>
        </footer>
      </div>
    </section>
  )
}
