import slugifyLib from "slugify";
import { prisma } from "./prisma";

export function createSlug(title: string): string {
  return slugifyLib(title, { lower: true, strict: true, locale: "pt" });
}

export async function generateUniqueSlug(title: string, excludeId?: string): Promise<string> {
  let baseSlug = createSlug(title);
  if (!baseSlug) baseSlug = "post";

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.post.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}
