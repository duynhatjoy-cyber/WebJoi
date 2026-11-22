import { I18N, NETWORK_STATS } from '../data/joiData';

export default function NetworkStatsSection({ lang }) {
  const t = I18N[lang];

  return (
    <section className="network-stats-section" aria-label={t.stats_eyebrow}>
      <div className="container">
        <p className="network-stats-eyebrow">{t.stats_eyebrow}</p>
        <div className="network-stats-bar">
          {NETWORK_STATS.map((stat) => (
            <div className="network-stat-item" key={stat.label.en}>
              <div className="network-stat-value">{stat.value}</div>
              <div className="network-stat-label">{stat.label[lang]}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
