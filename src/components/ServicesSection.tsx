import { ArrowUpRight } from 'lucide-react'
import { SERVICES } from '../data/content'
import { Magnetic } from './Magnetic'

export function ServicesSection() {
  return (
    <section className="section section--stone" id="services">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__bar" aria-hidden="true" />
              <span>04 / COLLABORATION</span>
            </div>
            <h2 className="section-head__title">合作方式。</h2>
          </div>
          <p className="section-head__desc">不卖空泛概念，只交付团队真正用得起来的系统。</p>
        </div>

        <div className="services-ledger">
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
                  <span key={t}>{t}</span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="service-statement" data-reveal>
          <p>
            <span>AI 能力是“引擎”，行业经验是“导航”。</span>
          </p>
          <Magnetic strength={0.2}>
            <a href="#contact" className="btn-ink">
              <span>预约沟通</span>
              <ArrowUpRight size={16} strokeWidth={1.8} />
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
