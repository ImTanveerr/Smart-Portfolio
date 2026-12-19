import { revalidatePath } from "next/cache";

// Profile data sits in the shared layout, and projects/posts appear on the
// home page, list pages and detail pages. Clearing everything under the root
// layout is simpler and safer than keeping a path list per action in sync.
export function revalidateSite() {
  revalidatePath("/", "layout");
}
