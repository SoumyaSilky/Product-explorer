import React from "react";

export default function ProductItem({ product }) {
  return (
    <div className="product-card">
      <img src={product.thumbnail} alt={product.title} />
      <h3>{product.title}</h3>
      <p>💲{product.price}</p>
      <p>⭐ {product.rating}</p>
    </div>
  );
}
