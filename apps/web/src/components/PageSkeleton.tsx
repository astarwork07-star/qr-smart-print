import type { CSSProperties } from 'react'

type PageSkeletonProps = {
  label?: string
  variant?: 'dashboard' | 'portal' | 'page'
}

function Bar({ width = '100%', height = 12 }: { width?: string; height?: number }) {
  return <span className="skeleton-bar" style={{ '--skeleton-width': width, '--skeleton-height': `${height}px` } as CSSProperties} />
}

export default function PageSkeleton({ label = 'Loading workspace', variant = 'dashboard' }: PageSkeletonProps) {
  return (
    <section className={`page-skeleton page-skeleton-${variant}`} role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div className="skeleton-head">
        <div className="skeleton-brand"><span className="skeleton-mark" /><div><Bar width="112px" height={9} /><Bar width="190px" height={25} /></div></div>
        <Bar width="86px" height={36} />
      </div>
      {variant === 'dashboard' ? (
        <>
          <div className="skeleton-toolbar"><Bar width="145px" height={14} /><Bar width="118px" height={34} /></div>
          <div className="skeleton-qr"><div className="skeleton-copy"><Bar width="130px" height={10} /><Bar width="72%" height={25} /><Bar width="92%" /><Bar width="78%" /><Bar width="100%" height={42} /></div><div className="skeleton-code"><span /><span /><span /><span /></div></div>
          <div className="skeleton-metrics">{[1, 2, 3].map(item => <div className="skeleton-metric" key={item}><Bar width="58%" /><Bar width="42%" height={30} /></div>)}</div>
          <div className="skeleton-toolbar"><Bar width="100px" height={20} /><Bar width="92px" height={28} /></div>
          {[1, 2, 3].map(item => <div className="skeleton-order" key={item}><div><Bar width="120px" height={14} /><Bar width="210px" /></div><Bar width="82px" height={30} /></div>)}
        </>
      ) : (
        <div className="skeleton-portal"><Bar width="44%" height={22} /><Bar width="85%" /><Bar width="68%" /><Bar width="100%" height={52} /><Bar width="100%" height={46} /></div>
      )}
      <span className="skeleton-glow" aria-hidden="true" />
    </section>
  )
}
