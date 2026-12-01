import { siteConfig } from "../lib/seo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-links">
        <a
          href={siteConfig.xUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="X"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.2 10.4 22.3 1h-1.9l-7.2 8.3L7.5 1H1l8.6 12.5L1 23h1.9l7.5-8.6 6 8.6H23l-8.8-12.6Zm-2.6 3-1-.1L3.3 2.5h3.3l6 8.7 1 .1L20.7 21h-3.3l-5.8-8.6Z" />
          </svg>
        </a>
        <a
          href="https://github.com/ryunosuke0922/yoru-mushi-index"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.2.8-.5v-2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.1.1 1.8 1.2 1.8 1.2 1 .1.1 2.7 3.4 2 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.8 5.4-5.4 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.4 11.4 0 0 0 12 .8Z" />
          </svg>
        </a>
      </div>
      <p className="copyright">© 2026 夜虫指数</p>
    </footer>
  );
}
