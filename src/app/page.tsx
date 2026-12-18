import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { listCategories, listPhotos } from "@/services/photo.service";
import { listReviews } from "@/services/review.service";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const categories = listCategories();
  const photos = listPhotos();
  const reviews = listReviews(false);

  return <PortfolioShell categories={categories} photos={photos} reviews={reviews} />;
}
