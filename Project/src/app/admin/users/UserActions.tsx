"use client";

import { useState } from "react";
import { MoreVertical, ShieldAlert, UserX, UserCheck, Trash2, ShieldCheck } from "lucide-react";
import { updateUserRole, toggleBlockUser, deleteUser } from "@/actions/admin-users";
import styles from "../admin.module.css";

interface UserActionsProps {
  user: {
    id: string;
    role: string;
    isBlocked: boolean;
    email: string;
  };
}

export default function UserActions({ user }: UserActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAction = async (actionFn: () => Promise<any>, confirmMsg: string) => {
    if (!window.confirm(confirmMsg)) return;
    
    setLoading(true);
    const res = await actionFn();
    if (!res.success) alert(res.error);
    setLoading(false);
    setIsOpen(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <button 
        className="btn btn-outline" 
        style={{ padding: "0.4rem" }}
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div className={`${styles.actionDropdown} glass`}>
          <button 
            onClick={() => handleAction(
              () => updateUserRole(user.id, user.role === "ADMIN" ? "USER" : "ADMIN"),
              `Are you sure you want to change ${user.email} to ${user.role === "ADMIN" ? "USER" : "ADMIN"}?`
            )}
          >
            {user.role === "ADMIN" ? (
              <><UserX size={14} /> Demote to User</>
            ) : (
              <><ShieldCheck size={14} /> Promote to Admin</>
            )}
          </button>

          <button 
            onClick={() => handleAction(
              () => toggleBlockUser(user.id, user.isBlocked),
              `Are you sure you want to ${user.isBlocked ? "Unblock" : "Block"} ${user.email}?`
            )}
            style={{ color: user.isBlocked ? "#10b981" : "#f59e0b" }}
          >
            {user.isBlocked ? (
              <><UserCheck size={14} /> Unblock User</>
            ) : (
              <><ShieldAlert size={14} /> Block User</>
            )}
          </button>

          <hr style={{ border: 0, borderTop: "1px solid rgba(255,255,255,0.1)", margin: "0.5rem 0" }} />

          <button 
            onClick={() => handleAction(
              () => deleteUser(user.id),
              `DANGER: Are you sure you want to PERMANENTLY DELETE ${user.email}?`
            )}
            style={{ color: "#ef4444" }}
          >
            <Trash2 size={14} /> Delete User
          </button>
        </div>
      )}
    </div>
  );
}
