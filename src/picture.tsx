import { useLanguage } from "./language";
import { useState } from "react";
import type { Illustration } from "./content/publication";
import { Button } from "./ui";
import { base } from "../site.mjs";

export function Picture({ picture, onReady }: { picture: Illustration; onReady?: (image: HTMLImageElement | null) => void }) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);
  return (
    <figure className="journey-figure">
      {failed ? (
        <div className="picture-error" role="alert">
          <p>{t("The picture didn’t load.")} {picture.description}</p>
          <Button variant="secondary" onClick={() => setFailed(false)}>{t("Try loading again")}</Button>
        </div>
      ) : (
        <img src={base + picture.relativePath} alt={picture.description} width={picture.width}
          height={picture.height} onLoad={event => onReady?.(event.currentTarget)}
          onError={() => { onReady?.(null); setFailed(true); }} />
      )}
    </figure>
  );
}
