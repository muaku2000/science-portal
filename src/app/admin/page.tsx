import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { listOrders, listReports } from "@/lib/store";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [orders, reports] = await Promise.all([listOrders(), listReports()]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialOrders={orders}
      initialReports={reports}
    />
  );
}
