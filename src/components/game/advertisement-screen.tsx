import { useEffect, useRef, useState } from "react";

type AdvertisementScreenProps = {
  onPlayAgain: () => void;
};

const ADVERTISEMENT_DURATION_SECONDS = 10;

export function AdvertisementScreen({
  onPlayAgain,
}: AdvertisementScreenProps) {
  const onPlayAgainRef = useRef(onPlayAgain);
  const [secondsLeft, setSecondsLeft] = useState(
    ADVERTISEMENT_DURATION_SECONDS,
  );

  useEffect(() => {
    onPlayAgainRef.current = onPlayAgain;
  }, [onPlayAgain]);

  useEffect(() => {
    const expiresAt = Date.now() + ADVERTISEMENT_DURATION_SECONDS * 1000;
    const intervalId = window.setInterval(() => {
      const remaining = Math.ceil((expiresAt - Date.now()) / 1000);

      if (remaining <= 0) {
        window.clearInterval(intervalId);
        onPlayAgainRef.current();
        return;
      }

      setSecondsLeft(remaining);
    }, 200);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="advertisement-panel" aria-label="Publicité">
      <div className="advertisement-copy">
        <div lang="fr">
          <p className="advertisement-language-title">WEB &amp; APPS</p>
          <p className="advertisement-services">
            Sites web · Boutiques en ligne · Applications
          </p>
        </div>

        <p className="advertisement-tagline">
          VOTRE PROJET, NOTRE MISSION
        </p>

        <div lang="es">
          <p className="advertisement-language-title">
            CREACIÓN WEB Y APLICACIONES
          </p>
          <p className="advertisement-services">
            Páginas web · Tiendas online · Aplicaciones
          </p>
          <p className="advertisement-spanish-tagline">
            Tu proyecto, nuestra misión.
          </p>
        </div>
      </div>

      <div className="advertisement-contact">
        <p className="advertisement-whatsapp-label">WHATSAPP</p>
        <p className="advertisement-phone">+52 331 489 8447</p>
      </div>

      <div className="advertisement-actions">
        <button
          type="button"
          className="advertisement-play-button"
          onClick={onPlayAgain}
        >
          PLAY / JOUER / JUGAR
        </button>
        <p className="advertisement-countdown" aria-live="polite">
          Nouvelle partie / Nueva partida · {secondsLeft} s
        </p>
      </div>
    </section>
  );
}
