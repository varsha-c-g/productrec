import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Search, Mail, Shield, User as UserIcon } from "lucide-react";
import styles from "../admin.module.css";
import UserActions from "./UserActions";

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>Customer Management</h1>
          <p className="text-muted">Manage user roles and view registration history</p>
        </div>
      </div>

      <div className={`${styles.tableCard} card`}>
        <div className={styles.tableActions} style={{ padding: "1.5rem", borderBottom: "1px solid var(--card-border)", display: "flex", gap: "1rem" }}>
           <div style={{ position: "relative", flex: 1 }}>
              <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input type="text" placeholder="Search customers..." className="form-input" style={{ paddingLeft: "40px", marginBottom: 0 }} />
           </div>
        </div>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Status</th>
              <th>Role</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--primary-glow)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <UserIcon size={20} style={{ color: "white" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{user.name || "N/A"}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <Mail size={12} /> {user.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={styles.statusBadge} style={{ 
                    background: (user as any).isBlocked ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.1)", 
                    color: (user as any).isBlocked ? "#ef4444" : "#10b981" 
                  }}>
                    {(user as any).isBlocked ? "Blocked" : "Active"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: user.role === "ADMIN" ? "var(--secondary)" : "inherit" }}>
                     {user.role === "ADMIN" ? <Shield size={14} /> : null}
                     {user.role}
                  </div>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <UserActions user={user as any} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
