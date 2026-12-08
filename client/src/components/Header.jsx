import wordmark from '../assets/chalokhata-wordmark.svg'

export default function Header() {
  return (
    <header className="site-header" data-anim="header">
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label="Chalokhata home">
          <img src={wordmark} alt="Chalokhata" />
        </a>
        <nav className="nav" aria-label="Main">
          <a href="#how">How it works</a>
          <a href="#trip">My trip</a>
        </nav>
      </div>
    </header>
  )
}