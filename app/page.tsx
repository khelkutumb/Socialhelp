import { Reveal } from "@/components/reveal";

const platforms = ["Instagram","Facebook","X","LinkedIn","YouTube","Threads","WhatsApp"];

export default function HomePage() {
  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="/">socialhelp<span>.</span></a>
      <nav aria-label="Main navigation">
        <a href="#workspaces">Workspaces</a><a href="#features">Features</a><a className="login" href="/login">Sign in</a>
      </nav>
    </header>
    <Reveal className="hero">
      <p className="eyebrow">SOCIAL CONTENT, WITHOUT THE CHAOS</p>
      <h1>Make social media<br/><span>easier to manage.</span></h1>
      <p className="intro">Create better content, keep every platform organised, and plan what comes next — all in one straightforward workspace.</p>
      <div className="actions"><a className="primary" href="/signup">Get started</a><a className="secondary" href="/guest">Try as guest</a></div>
      <p className="note">Simple tools. Your content. Your voice.</p>
    </Reveal>
    <Reveal id="workspaces" className="section">
      <div className="section-heading"><div><p className="eyebrow">YOUR PLATFORMS</p><h2>One focused space for each channel.</h2></div><p>Keep drafts, ideas and plans separate, so every post feels right for its platform.</p></div>
      <div className="platform-grid">{platforms.map(platform=><article className="platform" key={platform}><span className="platform-dot"/><h3>{platform}</h3><p>Dedicated content workspace</p></article>)}</div>
    </Reveal>
    <Reveal id="features" className="feature-band">
      <p className="eyebrow">BUILT FOR THE EVERYDAY WORK</p><h2>Write, refine, save and plan.</h2>
      <p>Content generation, editable drafts, saved history, brand voice and a simple content calendar — without unnecessary complexity.</p>
    </Reveal>
    <footer>
      <a className="brand" href="/">socialhelp<span>.</span></a>
      <nav><a href="/about">About</a><a href="/help">Help</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
      <small>© {new Date().getFullYear()} Socialhelp</small>
    </footer>
  </main>;
}
