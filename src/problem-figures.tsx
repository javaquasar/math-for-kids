import * as Dialog from "@radix-ui/react-dialog";
import { WorkbookDialogContent } from "./ui/dialog-content";
import { useEffect, useState } from "react";
import type { ProblemBlock, ProblemFigure } from "./content/problem-schema";
import { readBytes } from "./content/read-step";
import { useLanguage } from "./language";
import { Button } from "./ui";

// Decode exactly the bytes whose revision was verified. An illustration's text
// alternative is local to this use, even when two editions share the same SVG.
async function imageURL(figure: ProblemFigure, signal: AbortSignal) {
  const bytes = await readBytes({ path: figure.relativePath, sha256: figure.sha256 }, signal);
  const url = URL.createObjectURL(new Blob([bytes], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    signal.throwIfAborted();
    return url;
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export async function checkFigures(blocks: ProblemBlock[], signal: AbortSignal) {
  await Promise.all(blocks.map(async block => {
    if (block.kind === "figure") URL.revokeObjectURL(await imageURL(block.figure, signal));
  }));
}

type Pictures = Record<string, string | null>;
export function useFigures(blocks: ProblemBlock[]) {
  const [images, setImages] = useState<Pictures>({});
  const [revision, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const urls: string[] = [];
    for (const block of blocks) {
      if (block.kind !== "figure") continue;
      imageURL(block.figure, controller.signal).then(url => {
        if (controller.signal.aborted) { URL.revokeObjectURL(url); return; }
        urls.push(url);
        setImages(old => ({ ...old, [block.id]: url }));
      }).catch(() => {
        if (!controller.signal.aborted) setImages(old => ({ ...old, [block.id]: null }));
      });
    }
    return () => {
      controller.abort();
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, [blocks, revision]);
  return {
    images,
    ready: blocks.every(b => b.kind !== "figure" || !!images[b.id]),
    failed: blocks.some(b => b.kind === "figure" && images[b.id] === null),
    retry: () => { setImages({}); retry(n => n + 1); },
  };
}

function Drawing({ figure, src }: { figure: ProblemFigure; src: string }) {
  const { t } = useLanguage();
  const [zoom, setZoom] = useState(1);
  const image = <img src={src} alt={figure.description} width={figure.width} height={figure.height} />;
  return <>
    {image}
    <figcaption>{figure.caption}
      <Dialog.Root onOpenChange={() => setZoom(1)}>
        <Dialog.Trigger asChild>
          <Button variant="quiet" aria-label={t("gardenEnlarge") + " · " + figure.caption}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6M10 7v6M7 10h6" /></svg>
            {t("gardenEnlarge")}
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="wb-dialog-overlay" />
          <WorkbookDialogContent className="garden-zoom" aria-describedby={undefined}>
            <Dialog.Title className="wb-dialog-title">{figure.caption}</Dialog.Title>
            <div className="garden-actions">
              <Button variant="secondary" disabled={zoom === 1} onClick={() => setZoom(zoom - 0.5)}
                aria-label={t("gardenSmaller")}>−</Button>
              <span role="status">{zoom * 100}%</span>
              <Button variant="secondary" disabled={zoom === 3} onClick={() => setZoom(zoom + 0.5)}
                aria-label={t("gardenLarger")}>+</Button>
              <Dialog.Close asChild><Button>{t("gardenClose")}</Button></Dialog.Close>
            </div>
            <div className="garden-pan" tabIndex={0} role="region" aria-label={figure.caption}>
              <div style={{ width: zoom * 100 + "%" }}>{image}</div>
            </div>
          </WorkbookDialogContent>
        </Dialog.Portal>
      </Dialog.Root>
    </figcaption>
  </>;
}

export function ProblemBlocks({ blocks, pictures }: {
  blocks: ProblemBlock[]; pictures: ReturnType<typeof useFigures>;
}) {
  const { t } = useLanguage();
  return <div className="garden-blocks">
    {blocks.map(block => {
      if (block.kind === "text") return <p key={block.id}>{block.text}</p>;
      const url = pictures.images[block.id];
      return <figure key={block.id} data-figure={block.figure.role} data-asset={block.figure.relativePath}>
        {url ? <Drawing figure={block.figure} src={url} /> : url === null ?
          <div className="picture-error" role="alert">
            <strong>{t("The picture didn’t load.")}</strong>
            <p>{block.figure.description}</p>
            <Button variant="secondary" onClick={pictures.retry}>{t("Try loading again")}</Button>
          </div> : <p role="status">{t("Loading…")}</p>}
      </figure>;
    })}
  </div>;
}
