import type { Metadata } from "next";
import { PrintGalleryPage, printGalleryMetadata, type PrintGalleryCopy } from "@/components/storefront/custom-frames/print-gallery-page";

const COPY: PrintGalleryCopy = {
  description: "Hadiya for graduations, hifz and special days: choose a design, write the names, and we'll frame and deliver them.",
  heading: "A gift for a day to remember, in their name",
  intro:
    "Dawrah, hifz or graduation, or a special family day. Choose a design and write the names. We send a preview on WhatsApp before printing, and frame it only once you approve.",
  gridHint: "Each price is for one frame. One frame per name.",
};

export function generateMetadata(): Promise<Metadata> {
  return printGalleryMetadata("frame", COPY);
}

export default function CustomFramesPage() {
  return <PrintGalleryPage kind="frame" copy={COPY} />;
}
