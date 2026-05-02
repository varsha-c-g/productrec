"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import styles from "../admin.module.css";
import ProductForm from "./ProductForm";
import { deleteProduct } from "@/actions/admin-products";

interface ProductListProps {
  initialProducts: any[];
  categories: any[];
}

export default function ProductList({ initialProducts, categories }: ProductListProps) {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState(initialProducts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (searchParams.get("new") === "true") {
      setEditingProduct(null);
      setIsFormOpen(true);
    }
  }, [searchParams]);

  const filteredProducts = initialProducts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      const res = await deleteProduct(id);
      if (!res.success) alert(res.error);
    }
  };

  const openEdit = (product: any) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>Product Management</h1>
          <p className="text-muted">Manage your catalog, stock, and pricing</p>
        </div>
        <button className="btn btn-primary" style={{ gap: "0.5rem" }} onClick={openCreate}>
          <Plus size={18} /> New Product
        </button>
      </div>

      <div className={`${styles.tableCard} card`}>
        <div className={styles.tableActions} style={{ padding: "1.5rem", borderBottom: "1px solid var(--card-border)", display: "flex", gap: "1rem" }}>
           <div style={{ position: "relative", flex: 1 }}>
              <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input 
                type="text" 
                placeholder="Search inventory..." 
                className="form-input" 
                style={{ paddingLeft: "40px", marginBottom: 0 }} 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
        </div>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                     <img src={product.image || "/images/placeholder.png"} alt="" style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover" }} />
                     <span style={{ fontWeight: 600 }}>{product.name}</span>
                  </div>
                </td>
                <td>{product.category?.name}</td>
                <td>${product.price.toFixed(2)}</td>
                <td>
                  <span style={{ color: product.inventory < 10 ? "#ef4444" : "inherit" }}>
                     {product.inventory}
                  </span>
                </td>
                <td>
                  <span className={styles.statusBadge} style={{ 
                    background: product.inventory > 0 ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                    color: product.inventory > 0 ? "#10b981" : "#ef4444"
                  }}>
                    {product.inventory > 0 ? "Active" : "Out of Stock"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button className="btn btn-outline" style={{ padding: "0.4rem" }} title="View"><Eye size={16} /></button>
                    <button className="btn btn-outline" style={{ padding: "0.4rem" }} onClick={() => openEdit(product)} title="Edit"><Edit size={16} /></button>
                    <button className="btn btn-outline" style={{ padding: "0.4rem", color: "#ef4444" }} onClick={() => handleDelete(product.id, product.name)} title="Delete"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isFormOpen && (
        <ProductForm 
          product={editingProduct} 
          categories={categories} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}
    </>
  );
}
