import { lazy, Suspense, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { analyticsApi } from '../api/analytics'
import { money } from '../api/bills'
import { SceneIllustration } from '../components/SceneIllustration'
import { useResource } from '../hooks/useResource'

gsap.registerPlugin(ScrollTrigger)
const UtilityScene = lazy(() => import('../components/UtilityScene'))
const capabilities = [
  ['01', 'Forecasting', 'Future bill estimates will be evaluated against simple baselines before they are shown.'],
  ['02', 'Anomaly detection', 'Identify unusual changes in comparable bills with explanations of the evidence.'],
  ['03', 'Recommendations', 'Turn observed spending patterns into practical, transparent guidance.'],
]
const steps = [
  ['01', 'Record', 'Add bills from your utility providers.'],
  ['02', 'Organize', 'Keep billing periods and payment status together.'],
  ['03', 'Explore', 'Compare spending across months and categories.'],
  ['04', 'Forecast', 'Future models will be evaluated before predictions are shown.'],
  ['05', 'Identify', 'Review unusual changes when detection becomes available.'],
  ['06', 'Decide', 'Use your history to make informed decisions.'],
]
function SectionIndex({ number, children }: { number: string; children: string }) {
  return <div className="section-index"><span>{number}</span><i />{children}</div>
}
function LivePreview() {
  const load = useRef((signal: AbortSignal) => analyticsApi.overview('', signal)).current
  const data = useResource(load)
  return <div className="preview-panel">
    <div className="preview-top"><span className="eyebrow">WORKSPACE SNAPSHOT</span><span className="live-label"><i /> Live data</span></div>
    {data.loading ? <p role="status">Loading your records…</p> : data.error ? <p>Workspace data is unavailable. <button onClick={data.reload}>Retry</button></p>
      : data.data && data.data.bill_count > 0 ? <>
        <div className="preview-number">{money(data.data.billed_amount)}</div>
        <p>Total billed across {data.data.observed_months} recorded months</p>
        <div className="preview-stats"><span><b>{data.data.bill_count}</b> bills recorded</span><span><b>{money(data.data.overdue_amount)}</b> overdue</span></div>
      </> : <><div className="preview-number">Your history starts here.</div><p>Add your first bill to see real spending totals and comparisons.</p></>}
    <a className="text-link" href="#/analytics">Open analytics <span>↗</span></a>
  </div>
}
export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.reveal-heading').forEach(el => {
          gsap.fromTo(el, { y: 24, opacity: 0.65 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 94%', once: true } })
        })
        gsap.to('.hero-copy', { y: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])
  return <div ref={root}>
    <section className="hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-line" /> INTELLIGENT UTILITY MANAGEMENT</div>
          <h1>Your utilities.<br /><em>Understood.</em><br /><span>Controlled.</span></h1>
          <p>One intelligent platform to manage, understand and eventually forecast your household utility expenses.</p>
          <div className="hero-actions"><a className="button-light" href="#/bills">Open workspace <span>↗</span></a>
            <button className="button-outline" onClick={() => document.getElementById('the-problem')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>Explore platform <span>↓</span></button></div>
        </div>
        <Suspense fallback={<div className="scene"><div className="scene-glow" /><div className="orbit orbit-one" /><div className="scene-canvas"><SceneIllustration /></div></div>}><UtilityScene /></Suspense>
      </div>
      <div className="hero-bottom"><span>01 / 08</span><span>SCROLL TO EXPLORE <b>↓</b></span></div>
    </section>
    <section className="problem light-section" id="the-problem">
      <SectionIndex number="02">THE PROBLEM</SectionIndex>
      <div className="problem-layout"><h2 className="reveal-heading">Household bills are <em>scattered.</em><br />Your picture shouldn’t be.</h2>
        <div className="problem-copy"><p>Different providers. Different dates. A higher electricity bill with no clear context. Keeping track of it all takes more than a folder of receipts.</p>
          <p>Without a shared history, monthly spending and unusual increases are easy to miss.</p></div></div>
      <div className="utility-strip"><span>Electricity</span><i>✳</i><span>Gas</span><i>✳</i><span>Internet</span><i>✳</i><span>Mobile</span></div>
    </section>
    <section className="introduce dark-section">
      <SectionIndex number="03">INTRODUCING BILLWISE AI</SectionIndex>
      <div className="intro-layout"><div className="intro-symbol" aria-hidden="true">✳</div><div><h2 className="reveal-heading">A clearer view of every utility.</h2>
        <p>BillWise AI brings records, spending analysis and payment reminders into one workspace, with evidence-led forecasting planned as the next layer.</p></div></div>
    </section>
    <section className="capabilities light-section">
      <SectionIndex number="04">AI INTELLIGENCE</SectionIndex>
      <div className="section-heading"><h2 className="reveal-heading">Intelligence, with evidence.</h2><p>Planned capabilities will be evaluated on real, comparable history. Model results are not available yet.</p></div>
      <div className="capability-list">{capabilities.map(([n, title, body]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p><b>Planned</b></article>)}</div>
    </section>
    <section className="analytics-preview dark-section">
      <SectionIndex number="05">SPENDING ANALYTICS</SectionIndex>
      <div className="preview-layout"><div><h2 className="reveal-heading">Your numbers, in context.</h2><p>Explore actual billed amounts, payment status and recorded electricity consumption across time.</p></div><LivePreview /></div>
    </section>
    <section className="how light-section">
      <SectionIndex number="06">HOW IT WORKS</SectionIndex><h2 className="reveal-heading">From records to perspective.</h2>
      <div className="steps">{steps.map(([n, title, body]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
    </section>
    <section className="closing"><SectionIndex number="07">GET STARTED</SectionIndex>
      <h2 className="reveal-heading">Make room for clarity.</h2><a className="button-light" href="#/bills/new">Add your first bill <span>↗</span></a>
    </section>
    <footer className="site-footer"><SectionIndex number="08">BILLWISE AI</SectionIndex><div><span>Utility expense workspace · SSUET project</span>
      <div><a href="#/bills">Bills</a><a href="#/analytics">Analytics</a><a href="#/insights">AI roadmap</a><a href="#/settings">Data &amp; privacy</a></div></div></footer>
  </div>
}
