export function EditorialMarquee() {
  const items = [
    { text: 'Think long term', cn: false },
    { text: '只有 Context 是自己的', cn: true },
    { text: 'Only focus on what truly counts', cn: false },
    { text: '把时间还给真正重要的事', cn: true },
    { text: 'Do something inspiring', cn: false },
    { text: '去工具化 · 回归本质', cn: true },
  ]

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((dup) => (
          <div key={dup} style={{ display: 'flex', gap: 48 }}>
            {items.map((item) => (
              <span
                key={`${dup}-${item.text}`}
                className={`marquee__item${item.cn ? ' marquee__item--cn' : ''}`}
              >
                <span>{item.text}</span>
                <span className="marquee__sep" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
