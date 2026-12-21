import { SERVICES } from '../data/content'

function ServiceIcon({ index }: { index: string }) {
  if (index === '01') {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="12.5" cy="12.5" r="8.5" fill="#93C5FD" />
        <circle cx="12.5" cy="12.5" r="4.5" fill="#2563EB" />
        <path d="M19 19L24.5 24.5" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    )
  }
  if (index === '02') {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="11" height="11" rx="4" fill="#2563EB" />
        <rect x="16" y="4" width="9" height="9" rx="3.5" fill="#93C5FD" />
        <rect x="3" y="17" width="9" height="7" rx="3" fill="#93C5FD" />
        <rect x="14" y="15" width="11" height="9" rx="3.5" fill="#2563EB" />
      </svg>
    )
  }
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="22" height="14" rx="5" fill="#93C5FD" />
      <path d="M9 23H19" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 10.5L15 12.8L11 15V10.5Z" fill="#2563EB" />
    </svg>
  )
}

export function ServicesSection() {
  return (
    <section className="section" id="services">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 className="section-head__title">
            企业<span className="section-head__accent">合作方式</span>。
          </h2>
          <p className="section-head__desc">AI 是引擎，行业经验是导航。</p>
        </div>

        <div className="services-grid">
          {SERVICES.map((svc) => (
            <article className="service-col" key={svc.index} data-reveal>
              <div className="service-col__icon">
                <ServiceIcon index={svc.index} />
              </div>

              <h3 className="service-col__title">{svc.title}</h3>
              <p className="service-col__summary">{svc.summary}</p>

              <div className="service-col__tags">
                {svc.tags.map((t) => (
                  <span className="tag-chip" key={t}>
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
