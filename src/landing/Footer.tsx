import { ArrowUp, ArrowUpRight } from "lucide-react";
export function Footer() {
  return (
    <footer className="siteFooter">
      <div className="wrap">
        <div className="footerLinks">
          <div>
            <a className="brand" href="#portada">
              <img src="/kiba.svg" alt="" width="36" height="34" />
              KIBA
            </a>
            <p>Torneos y sorteos en vivo para tu clan.</p>
          </div>
          <div>
            <strong>Explorar</strong>
            <a href="#ranking">Ranking de clanes</a>
            <a href="#juegos">Juegos</a>
            <a href="#explorar/torneos">Torneos</a>
            <a href="#explorar/sorteos">Sorteos</a>
          </div>
          <div>
            <strong>Organizar</strong>
            <a href="#guia">Cómo funciona</a>
            <a href="#crear">Crear evento</a>
            <a href="#inicio">Mis eventos</a>
          </div>
        </div>
        <div className="footerBase">
          <small>
            © {new Date().getFullYear()} KIBA{" "}
            <a
              href="https://josephantony.dev"
              target="_blank"
              rel="noopener noreferrer"
            >
              by josephantonydev <ArrowUpRight />
            </a>
          </small>
          <button
            onClick={() => {
              window.scrollTo(0, 0);
              document
                .querySelector<HTMLElement>("header .brand")
                ?.focus({ preventScroll: true });
            }}
          >
            Volver arriba <ArrowUp />
          </button>
        </div>
      </div>
    </footer>
  );
}
