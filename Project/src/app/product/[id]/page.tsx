import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Heart, ArrowLeft, Star, ShieldCheck, Truck } from "lucide-react";
import AddToCartForm from "./AddToCartForm";
import ProductImage from "./ProductImage";
import RelatedProducts from "./RelatedProducts";
import styles from "./product.module.css";

import ProductReviews from "./ProductReviews";
import { logActivity } from "@/lib/user-activity";

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;

  // Log the view activity
  await logActivity("VIEW", id);

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, reviews: true },
  });

  if (!product) {
    notFound();
  }

  // Calculate average rating from real reviews or use mock if none
  const avgRating = product.reviews.length > 0 
    ? product.reviews.reduce((acc, rev) => acc + rev.rating, 0) / product.reviews.length
    : 4.8;

  return (
    <div className={styles.productPage}>
      <div className="container">
        <Link href="/catalog" className={styles.backLink}>
          <ArrowLeft size={16} /> Back to Catalog
        </Link>

        <div className={styles.productContainer}>
          {/* Image Gallery */}
          <div className={styles.imageSection}>
            <div className={styles.mainImageWrapper}>
              <ProductImage src={product.image} alt={product.name} />
            </div>
          </div>

          {/* Product Details */}
          <div className={styles.detailsSection}>
            <div className={styles.brandCategory}>
              <span className={styles.brand}>{product.brand}</span>
              <span className={styles.category}>{product.category?.name}</span>
            </div>
            
            <h1 className={styles.title}>{product.name}</h1>
            
            <div className={styles.ratingBox}>
              <div className={styles.stars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    size={18} 
                    className={star <= Math.round(avgRating) ? styles.starFilled : styles.starEmpty} 
                  />
                ))}
              </div>
              <span className={styles.reviewCount}>({product.reviews.length} reviews)</span>
            </div>

            <div className={styles.priceSection}>
              <span className={styles.price}>${product.price.toLocaleString()}</span>
              {product.inventory > 0 ? (
                <span className={styles.inStock}>In Stock ({product.inventory} available)</span>
              ) : (
                <span className={styles.outOfStock}>Out of Stock</span>
              )}
            </div>

            <p className={styles.description}>{product.description}</p>

            <div className={styles.aiRecommendationCard}>
              <div className={styles.aiHeader}>
                <span className={styles.aiIcon}>✨</span>
                <strong>Explainable AI insight</strong>
              </div>
              <p>
                Highly recommended for you based on your recent searches for high-end <b>{product.category?.name}</b> and preference for <b>{product.brand}</b> products.
              </p>
            </div>

            <AddToCartForm product={product} />

            <div className={styles.benefits}>
              <div className={styles.benefitItem}>
                <Truck size={24} className={styles.benefitIcon} />
                <div>
                  <strong>Free Shipping</strong>
                  <p>On orders over $50</p>
                </div>
              </div>
              <div className={styles.benefitItem}>
                <ShieldCheck size={24} className={styles.benefitIcon} />
                <div>
                  <strong>2 Year Warranty</strong>
                  <p>Full coverage guarantee</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ProductReviews productId={product.id} />

        <RelatedProducts productId={product.id} />
      </div>
    </div>
  );
}
