import { prisma } from "@/lib/prisma";

import Image from "next/image";
import Link from "next/link";
import { Search, SlidersHorizontal, ShoppingCart, Brain } from "lucide-react";
import { Product, Category } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import AddToCartButton from "./AddToCartButton";
import ProductCard from "./ProductCard";
import styles from "./catalog.module.css";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  try {
    const { q, category } = await searchParams;

    const query: any = {};

    if (q) {
      query.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { brand: { contains: q } },
        { category: { name: { contains: q } } },
      ];
      // Logging moved to background to prevent page hang
    }

    if (category) {
      query.category = { name: category };
    }

    const products = await prisma.product.findMany({
      where: query,
      include: { category: true },
    });

    const categories = await prisma.category.findMany();

  return (
    <div className={styles.catalogPage}>
      <div className={styles.header}>
        <div className="container">
          <h1 className="section-title" style={{ marginBottom: "0.5rem" }}>
            Electronics Catalog
          </h1>
          <p style={{ textAlign: "center", color: "var(--text-muted)" }}>
            Find the best gear for your needs, powered by AI recommendations.
          </p>
        </div>
      </div>

      <div className={`container ${styles.layout}`}>
        <aside className={styles.sidebar}>
          <div className={styles.filterCard}>
            <div className={styles.filterHeader}>
              <SlidersHorizontal size={20} />
              <h3>Filters</h3>
            </div>
            
            <div className={styles.filterSection}>
              <h4>Categories</h4>
              <ul className={styles.filterList}>
                <li>
                  <Link href="/catalog" className={!category ? styles.activeFilter : ""}>
                    All Categories
                  </Link>
                </li>
                {categories.map((c: Category) => (
                  <li key={c.id}>
                    <Link 
                      href={`/catalog?category=${c.name}${q ? `&q=${q}` : ''}`}
                      className={category === c.name ? styles.activeFilter : ""}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <main className={styles.mainContent}>
          <div className={styles.searchBar}>
            <form action="/catalog" method="GET" className={styles.searchForm}>
              <Search size={20} className={styles.searchIcon} />
              <input 
                type="text" 
                name="q" 
                defaultValue={q} 
                placeholder="Search products..." 
                className={styles.searchInput}
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>
          </div>

          <div className={styles.productGrid}>
            {products.length === 0 ? (
              <div className={styles.noResults}>
                No products found matching your criteria.
              </div>
            ) : (
              products.map((product: Product & { category: Category | null }) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </main>
      </div>
    </div>
    );
  } catch (error) {
    console.error("Catalog Error:", error);
    return (
      <div className="container" style={{ padding: "4rem 1rem", textAlign: "center" }}>
        <h1 className="section-title">Oops! Something went wrong.</h1>
        <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
          We encountered an error while loading the catalog.
        </p>
      </div>
    );
  }
}
