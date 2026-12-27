export function SceneIllustration() {
  return <svg className="sculpture-fallback" viewBox="0 0 500 440" aria-hidden="true">
    <defs>
      <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#bda4ff" /><stop offset=".32" stopColor="#7447ff" /><stop offset=".57" stopColor="#251878" /><stop offset=".79" stopColor="#00d9ff" /><stop offset="1" stopColor="#7447ff" /></linearGradient>
      <filter id="shadow"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    <ellipse cx="252" cy="375" rx="139" ry="16" fill="#7347ff" opacity=".32" filter="url(#shadow)" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M250 85 C350 49 421 147 363 235 C322 299 214 342 152 290 C80 230 157 121 250 85Z" stroke="#362486" strokeWidth="58" />
      <path d="M250 85 C350 49 421 147 363 235 C322 299 214 342 152 290 C80 230 157 121 250 85Z" stroke="url(#ribbon)" strokeWidth="49" />
      <path d="M144 143 C202 96 331 125 347 210 C360 280 280 340 223 293 C162 241 113 171 144 143Z" stroke="url(#ribbon)" strokeWidth="45" />
      <path d="M160 137 C219 112 301 143 329 195" stroke="#ded3ff" strokeWidth="3" opacity=".55" />
    </g>
  </svg>
}

