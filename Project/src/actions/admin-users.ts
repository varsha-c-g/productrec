"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateUserRole(userId: string, newRole: string) {
  try {
    await (prisma as any).user.update({
      where: { id: userId },
      data: { role: newRole }
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update role" };
  }
}

import { logAIEvent } from "@/lib/ai-logger";

export async function toggleBlockUser(userId: string, currentStatus: boolean) {
  try {
    const user = await (prisma as any).user.findUnique({ where: { id: userId } });
    await (prisma as any).user.update({
      where: { id: userId },
      data: { isBlocked: !currentStatus }
    });
    
    await logAIEvent(
      "AI_BLOCK", 
      `${!currentStatus ? "Blocked" : "Unblocked"} user: ${user?.email || userId}. Reason: Manual Admin Override.`
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to toggle block status" };
  }
}

export async function deleteUser(userId: string) {
  try {
    // Delete related data first if necessary, or let Prisma handle cascade
    await (prisma as any).user.delete({
      where: { id: userId }
    });
    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to delete user" };
  }
}
