"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createProduct(formData: any) {
  try {
    const { name, description, price, inventory, categoryId, image } = formData;
    
    await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        inventory: parseInt(inventory),
        categoryId,
        image
      }
    });
    
    revalidatePath("/admin/products");
    revalidatePath("/catalog");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Create Product Error:", error);
    return { success: false, error: "Failed to create product" };
  }
}

export async function deleteProduct(productId: string) {
  try {
    await prisma.product.delete({
      where: { id: productId }
    });
    revalidatePath("/admin/products");
    revalidatePath("/catalog");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to delete product" };
  }
}

export async function updateProduct(productId: string, formData: any) {
  try {
    const { name, description, price, inventory, categoryId, image } = formData;
    
    await prisma.product.update({
      where: { id: productId },
      data: {
        name,
        description,
        price: parseFloat(price),
        inventory: parseInt(inventory),
        categoryId,
        image
      }
    });
    
    revalidatePath("/admin/products");
    revalidatePath("/catalog");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to update product" };
  }
}
