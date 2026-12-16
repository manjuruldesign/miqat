import type { Metadata } from "next";
import { PrintDesignPage, printDesignMetadata } from "@/components/storefront/custom-frames/print-design-page";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return printDesignMetadata("nikahnama", slug, "Choose a design, add the couple's names and date, and we'll print and deliver it.");
}

export default async function NikahnamaDesignPage({ params }: Props) {
  const { slug } = await params;
  return <PrintDesignPage kind="nikahnama" slug={slug} />;
}
