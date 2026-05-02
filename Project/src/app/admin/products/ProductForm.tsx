"use client";

import { useState } from "react";
import { createProduct, updateProduct } from "@/actions/admin-products";
import { X, Loader2 } from "lucide-react";
import styles from "../admin.module.css";

interface ProductFormProps {
  product?: any;
  categories: any[];
  onClose: () => void;
}

export default function ProductForm({ product, categories, onClose }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || "",
    inventory: product?.inventory || "",
    categoryId: product?.categoryId || categories[0]?.id || "",
    image: product?.image || "/images/placeholder.png"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = product 
      ? await updateProduct(product.id, formData)
      : await createProduct(formData);

    if (res.success) {
      onClose();
    } else {
      alert(res.error);
    }
    setLoading(false);
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={`${styles.modal} glass`}>
        <div className={styles.modalHeader}>
          <h2>{product ? "Edit Product" : "New Product"}</h2>
          <button onClick={onClose} className={styles.closeBtn}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className={styles.productForm}>
          <div className={styles.inputGroup}>
            <label>Product Name</label>
            <input 
              type="text" 
              className="form-input" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required 
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Description</label>
            <textarea 
              className="form-input" 
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required 
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className={styles.inputGroup}>
              <label>Price ($)</label>
              <input 
                type="number" 
                step="0.01"
                className="form-input" 
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                required 
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Stock</label>
              <input 
                type="number" 
                className="form-input" 
                value={formData.inventory}
                onChange={(e) => setFormData({...formData, inventory: e.target.value})}
                required 
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Category</label>
            <select 
              className="form-input"
              value={formData.categoryId}
              onChange={(e) => setFormData({...formData, categoryId: e.target.value})}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label>Image URL</label>
            <input 
              type="text" 
              className="form-input" 
              value={formData.image}
              onChange={(e) => setFormData({...formData, image: e.target.value})}
              placeholder="/images/product-name.png"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={18} /> : (product ? "Update Product" : "Create Product")}
          </button>
        </form>
      </div>
    </div>
  );
}
