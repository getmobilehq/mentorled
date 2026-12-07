/* global React */
function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <img src="../../assets/Logo_white.svg" alt="Mentorled" />
          <p>Work experience accelerator. Real projects. Real mentors. Real outcomes.</p>
          <div className="footer__social">
            <a href="#" aria-label="Twitter"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M22 5.8c-.7.3-1.5.6-2.4.7.9-.5 1.5-1.4 1.8-2.3-.8.5-1.7.8-2.6 1A4.1 4.1 0 0 0 12 8.6c0 .3 0 .6.1.9C8.7 9.3 5.7 7.7 3.7 5.2c-.4.7-.6 1.4-.6 2.2 0 1.4.7 2.7 1.9 3.4-.7 0-1.3-.2-1.8-.5v.1c0 2 1.4 3.7 3.3 4.1-.3.1-.7.1-1.1.1-.3 0-.5 0-.8-.1.5 1.7 2 2.9 3.9 2.9-1.4 1.1-3.2 1.8-5.1 1.8H2c1.8 1.2 4 1.8 6.3 1.8 7.5 0 11.7-6.2 11.7-11.7v-.5C20.8 7.3 21.5 6.6 22 5.8z"/></svg></a>
            <a href="#" aria-label="LinkedIn"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM8 19H5V8h3v11zM6.5 6.7c-.97 0-1.75-.78-1.75-1.75S5.53 3.2 6.5 3.2s1.75.78 1.75 1.75S7.47 6.7 6.5 6.7zM19 19h-3v-5.7c0-1.5-.5-2.4-1.7-2.4-1.3 0-2 .9-2 2.4V19h-3V8h3v1.4c.5-.8 1.5-1.6 3.1-1.6 2.2 0 3.6 1.4 3.6 4.4V19z"/></svg></a>
            <a href="#" aria-label="GitHub"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.4-1.1.7-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1 .8-.2 1.7-.3 2.5-.3.9 0 1.7.1 2.5.3 1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.7.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5C19.1 20.2 22 16.4 22 12c0-5.5-4.5-10-10-10z"/></svg></a>
          </div>
        </div>
        <div className="footer__cols">
          <div className="footer__col">
            <h4>Program</h4>
            <a href="#">About</a>
            <a href="#">How it works</a>
            <a href="#">FAQ</a>
            <a href="#">Apply</a>
          </div>
          <div className="footer__col">
            <h4>Companies</h4>
            <a href="#">Hire from us</a>
            <a href="#">Sponsor a cohort</a>
            <a href="#">Partner mentors</a>
          </div>
          <div className="footer__col">
            <h4>Company</h4>
            <a href="#">Contact</a>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <span>© 2026 Mentorled. Built for the long climb.</span>
        <span>Lagos · Remote-first</span>
      </div>
    </footer>
  );
}

window.Footer = Footer;
