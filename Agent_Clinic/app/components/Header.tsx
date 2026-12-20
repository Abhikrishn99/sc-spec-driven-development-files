import Link from "next/link";

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-header__badge">
          AgentClinic
        </Link>
        <nav className="site-nav" aria-label="Clinic sections">
          <Link href="/agents">Agents</Link>
          <Link href="/ailments">Ailments</Link>
          <Link href="/therapies">Therapies</Link>
          <Link href="/appointments">Appointments</Link>
        </nav>
      </div>
    </header>
  );
}
