import BecomeSellerPage from "@/app/become-seller/page";
import DashboardShell from "@/components/DashboardShell";

export default function DashboardBecomeSellerPage() {
  return (
    <DashboardShell allowedRoles={["user"]}>
      <BecomeSellerPage />
    </DashboardShell>
  );
}
