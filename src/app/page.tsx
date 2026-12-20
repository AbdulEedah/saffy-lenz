import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { getContent } from "@/services/content.service";
import { listCategories, listPhotos } from "@/services/photo.service";
import { listReviews } from "@/services/review.service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getContent();
  // Series text is editable in the admin and laid over what is stored with each category.
  const categories = (await listCategories()).map((category) => ({
    ...category,
    tagline: content[`series.${category.slug}.tagline`] ?? category.tagline,
    description: content[`series.${category.slug}.description`] ?? category.description,
  }));
  const photos = await listPhotos();
  const reviews = await listReviews(false);

  return <PortfolioShell categories={categories} photos={photos} reviews={reviews} content={content} />;
}
