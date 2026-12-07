/* global React */
const { useState, useEffect } = React;

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={"nav " + (scrolled ? "nav--scrolled" : "")}>
      <div className="nav__inner">
        <a className="nav__logo" href="#">
          <img src="../../assets/mentorled-logo.svg" alt="Mentorled" />
        </a>
        <nav className="nav__links">
          <a href="#about">About</a>
          <a href="#companies">For Companies</a>
          <a href="#contact">Contact Us</a>
        </nav>
        <div className="nav__cta">
          <button className="btn btn--ghost">Sign in</button>
          <button className="btn btn--primary">Register</button>
        </div>
      </div>
    </header>
  );
}

window.Nav = Nav;
