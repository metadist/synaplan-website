"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

const previews = {
  product: { src: "/images/product-chat.webp", width: 1440, height: 902 },
  connect: { src: "/chatwidget_megaherz_yoga_preview.png", width: 416, height: 637 },
  agents: { src: "/images/assistant-settings.webp", width: 1440, height: 902 },
};

export function ProductPreview({ page }: { page: keyof typeof previews }) {
  const t = useTranslations("mission");
  const dialog = useRef<HTMLDialogElement>(null);
  const image = previews[page];
  const alt = t(`pages.${page}.preview`);
  return (
    <figure className={`mx-auto ${page === "connect" ? "max-w-xs" : "max-w-2xl"}`}>
      <button
        type="button"
        aria-label={`${t("preview.expand")}: ${alt}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[var(--mc-radius)] border border-[var(--mc-line)] bg-[var(--mc-paper)] shadow-xl"
      >
        <Image {...image} alt={alt} sizes={page === "connect" ? "320px" : "(min-width: 1024px) 540px, (min-width: 768px) 672px, 92vw"} className="w-full" />
        <span className="absolute right-3 bottom-3 rounded-lg bg-[var(--mc-paper)] p-2 shadow-md group-hover:text-[var(--mc-blue)]">
          <Maximize2 className="size-5" aria-hidden />
        </span>
      </button>
      <figcaption className="mt-4 text-center text-sm text-[var(--mc-text-muted)]">{alt}</figcaption>
      <dialog
        ref={dialog}
        aria-label={alt}
        className="m-auto max-h-[96dvh] max-w-[96vw] rounded-xl bg-[var(--mc-paper)] text-[var(--mc-text)] backdrop:bg-black/70"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.currentTarget.close();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <form method="dialog" className="flex justify-end">
          <button type="submit" aria-label={t("preview.close")} className="cursor-pointer p-3">
            <X className="size-5" aria-hidden />
          </button>
        </form>
        <Image {...image} alt={alt} unoptimized className="max-h-[calc(96dvh-3rem)] w-auto object-contain" />
      </dialog>
    </figure>
  );
}
