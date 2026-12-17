import type { Metadata } from "next";
import { PrintGalleryPage, printGalleryMetadata, type PrintGalleryCopy } from "@/components/storefront/custom-frames/print-gallery-page";

const COPY: PrintGalleryCopy = {
  description: "Keep the memory of your wedding day: choose a design, add the couple's names and date, and we'll print and deliver it.",
  heading: "A new life together, beautifully written",
  intro:
    "For yourselves, or as hadiya for newlyweds. Choose a design and add the couple's names and wedding date. We send a preview on WhatsApp before printing, and print only once you approve.",
  gridHint: "Each price is for one copy. You can order more than one.",
  note: "This is a keepsake nikahnama. The official kabinnama must come from the Kazi office.",
};

export function generateMetadata(): Promise<Metadata> {
  return printGalleryMetadata("nikahnama", COPY);
}

export default function NikahnamaPage() {
  return <PrintGalleryPage kind="nikahnama" copy={COPY} />;
}
