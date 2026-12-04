import { redirect } from "next/navigation";
import { partnerHref } from "@/lib/storefront/partners";

export default function Page() {
  redirect(partnerHref("partnership"));
}
