import React from "react";
import ProductItem from "./ProductItem";

export default function ProductList({ products }) {
  if (!products.length) return <p>No products found.</p>;

  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductItem key={p.id} product={p} />
      ))}
    </div>
  );
}
