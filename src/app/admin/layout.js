
import { requireStaff } from "@/lib/auth/require-staff";

import AdminShell from "./_components/admin-shell";

export const metadata = {
  title: "Administration | Mctell Customs",

  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}) {
  const staff = await requireStaff(["owner"]);

  const navigationStaff = {
    role: staff.role,
    email: staff.email ?? null,
  };

  return (
    <AdminShell staff={navigationStaff}>
      {children}
    </AdminShell>
  );
}
