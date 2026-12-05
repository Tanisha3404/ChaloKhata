export default function Hero() {
  return (
    <section id="top" className="hero">
      <svg
        className="hero-art"
        viewBox="0 0 1280 560"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
      >
        <g data-anim="hero-contours" fill="none" stroke="#34426A" strokeWidth="1.5">
          <ellipse cx="980" cy="290" rx="460" ry="250" />
          <ellipse cx="980" cy="290" rx="370" ry="200" />
          <ellipse cx="980" cy="290" rx="280" ry="150" />
          <ellipse cx="980" cy="290" rx="190" ry="100" />
          <ellipse cx="980" cy="290" rx="100" ry="50" />
          <ellipse cx="180" cy="560" rx="360" ry="140" />
          <ellipse cx="180" cy="560" rx="260" ry="96" />
        </g>
        <g data-anim="hero-route">
          <path
            d="M720 430 Q 900 130 1190 200"
            fill="none"
            stroke="#F2A33A"
            strokeWidth="2.5"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />
          <circle cx="720" cy="430" r="7" fill="#F6F1E7" />
          <circle cx="1190" cy="200" r="9" fill="#F2A33A" />
        </g>
        <g data-anim="hero-compass">
          <g transform="translate(1130 440)">
            <circle r="44" fill="none" stroke="#F6F1E7" strokeWidth="1.5" />
            <polygon points="0,-34 8,0 0,34 -8,0" fill="#F2A33A" />
            <polygon points="0,-34 8,0 -8,0" fill="#F6F1E7" />
          </g>
        </g>
      </svg>

      <div className="container hero-inner">
        <span className="chip-amber" data-anim="hero-chip">
           Next stop: <span className="dest-inline" data-anim="hero-dest">Manali</span>
        </span>
        <h1 data-anim="hero-headline">Chalo, split the trip. Keep the friends.</h1>
        <p>
          Add each expense once. Chalokhata shows what everyone paid, their fair
          share, and who owes whom.
        </p>
        <div className="hero-actions">
          <a className="btn btn-amber" href="#trip">
            Start a trip
          </a>
          <a className="btn btn-outline" href="#how">
            See how it works
          </a>
        </div>
      </div>
    </section>
  )
}