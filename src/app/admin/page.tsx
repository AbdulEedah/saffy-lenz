import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { getAdminSessionFromCookies } from "@/lib/auth";
import { listBookings } from "@/services/booking.service";
import { listPhotos } from "@/services/photo.service";
import { listReviews } from "@/services/review.service";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSessionFromCookies();

  if (!session) {
    return <AdminLogin />;
  }

  const photos = listPhotos();
  const bookings = listBookings();
  const reviews = listReviews(true);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialPhotos={photos}
      initialBookings={bookings}
      initialReviews={reviews}
    />
  );
}
