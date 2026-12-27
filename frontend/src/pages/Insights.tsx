import { PageHeading } from '../components/Workspace'

export default function Insights() {
  return <>
    <PageHeading eyebrow="INTELLIGENCE" title="AI Insights" description="A transparent view of the intelligence planned for your workspace." />
    <section className="insight-feature">
      <div className="eyebrow">RESEARCH ROADMAP</div>
      <h2>Evidence comes first.</h2>
      <p>Forecasting and anomaly detection are planned for a later phase. No trained model is running in this workspace yet.</p>
      <a className="button-light" href="#/analytics">Explore current analytics <span aria-hidden="true">↗</span></a>
    </section>
    <div className="insight-list">
      {[['01', 'Bill forecasting', 'Compare Ridge Regression against last-bill and historical-average baselines using chronological evaluation.'],
        ['02', 'Unusual spending', 'Evaluate an anomaly detection method on sufficient comparable history and explain flagged bills.'],
        ['03', 'Recommendations', 'Use recorded spending patterns to generate transparent, data-based guidance.']].map(([n, title, text]) =>
        <article key={n}><span>{n}</span><div><h3>{title}</h3><p>{text}</p></div><small>Planned</small></article>)}
    </div>
  </>
}
