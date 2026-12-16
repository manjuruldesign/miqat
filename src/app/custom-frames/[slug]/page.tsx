import type { Metadata } from "next";
import { PrintDesignPage, printDesignMetadata } from "@/components/storefront/custom-frames/print-design-page";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return printDesignMetadata("frame", slug, "Choose a design, write the names, and we'll frame and deliver them.");
}

export default async function FrameDesignPage({ params }: Props) {
  const { slug } = await params;
  return <PrintDesignPage kind="frame" slug={slug} />;
}
