import { SERVICES } from '../data/content'

export function ServicesSection() {
  return (
    <section className="section section--bordered" id="services">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span>05 / ADVISORY</span>
            </div>
            <h2 className="section-head__title">合作方式。</h2>
          </div>
          <p className="section-head__desc">AI 能力是引擎，行业经验是导航。只交付团队用得起来的系统。</p>
        </div>

        <div className="services-grid">
          {SERVICES.map((svc) => (
            <article className="service-col" key={svc.index} data-reveal>
              <div className="service-col__head">
                <span className="service-col__num">{svc.index}</span>
                <span>{svc.tag}</span>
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
