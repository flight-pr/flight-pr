import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

export const PORTFOLIO_CACHE_TAG = "portfolio-public";
/** Expire immediately: an unpublished album must never remain in the public cache. */
export function invalidatePortfolioCache() {
  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  revalidatePath("/portfolio", "layout");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}
