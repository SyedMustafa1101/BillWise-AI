export function SignalArtwork() {
  return (
    <svg className="signal-art" viewBox="0 0 400 280" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ring" x1="30" y1="30" x2="360" y2="250" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5791FF" /><stop offset="1" stopColor="#2C50A7" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id="pulse" x1="90" y1="140" x2="310" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4886FF" /><stop offset=".55" stopColor="#BFFF52" /><stop offset="1" stopColor="#4886FF" />
        </linearGradient>
        <radialGradient id="glow"><stop stopColor="#2864FF" stopOpacity=".28" /><stop offset="1" stopColor="#2864FF" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="200" cy="140" rx="190" ry="136" fill="url(#glow)" />
      <g stroke="url(#ring)">
        {[38, 57, 77, 98, 119, 140].map(radius =>
          <circle key={radius} cx="200" cy="140" r={radius} strokeWidth={radius === 98 ? 1.5 : 1} />
        )}
        <path d="M40 140h320M200 0v280" strokeDasharray="3 6" />
        <path d="m92 32 216 216M92 248 308 32" strokeDasharray="2 7" />
      </g>
      <path d="M91 143h51l14-16 19 36 25-67 24 78 18-35 12 4h55" stroke="url(#pulse)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="200" cy="96" r="5" fill="#C5FF53" />
      <circle cx="200" cy="96" r="10" stroke="#C5FF53" strokeOpacity=".35" />
      <circle cx="299" cy="141" r="4" fill="#5593FF" />
      <circle cx="103" cy="140" r="3" fill="#5593FF" />
    </svg>
  )
}
