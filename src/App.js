import React, { useEffect, useState } from "react";

const API_BASE = "https://dummyjson.com";

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("darkMode") === "true"
  );
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [favorites, setFavorites] = useState(() => {
    // Load from localStorage on init
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });

  const limit = 10;

  // Toggle dark mode
  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      localStorage.setItem("darkMode", !prev);
      return !prev;
    });
  };

  // Fetch categories
  useEffect(() => {
    fetch(`${API_BASE}/products/categories`)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data || []);
      })
      .catch((err) => console.error(err));
  }, []);

  // Fetch products
  useEffect(() => {
  async function fetchProducts() {
    setLoading(true);
    setError(null);

    try {
      let url = `${API_BASE}/products?limit=${limit}&skip=${
        (page - 1) * limit
      }`;

      if (search.trim()) {
        url = `${API_BASE}/products/search?q=${search}&limit=${limit}&skip=${
          (page - 1) * limit
        }`;
      } else if (category !== "all") {
        url = `${API_BASE}/products/category/${category}?limit=${limit}&skip=${
          (page - 1) * limit
        }`;
      }

      const res = await fetch(url);

      if (!res.ok) {
        throw new Error("⚠️ Server returned an error while fetching products.");
      }

      const data = await res.json();

      if (!data.products || data.products.length === 0) {
        setError("No products found. Try changing filters or search.");
        setProducts([]);
        setTotal(0);
        return;
      }

      setProducts(data.products);
      setTotal(data.total || 0);
    } catch (err) {
      if (!navigator.onLine) {
        setError("📡 You are offline. Please check your internet connection.");
      } else {
        setError(err.message || "Unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }

  fetchProducts();
}, [search, category, page]);


  // Save favorites to localStorage when updated
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Add/remove favorite
  const toggleFavorite = (product) => {
    setFavorites((prev) => {
      const exists = prev.find((f) => f.id === product.id);
      if (exists) {
        return prev.filter((f) => f.id !== product.id); // remove
      } else {
        return [...prev, product]; // add
      }
    });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: darkMode ? "#121212" : "#f9f9f9",
        color: darkMode ? "#ffffff" : "#000000",
        minHeight: "100vh",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1> 🔎🛒 Product Explorer</h1>
        <button
          onClick={toggleDarkMode}
          style={{
            padding: "6px 12px",
            borderRadius: "6px",
            border: "1px solid",
            cursor: "pointer",
            background: darkMode ? "#333" : "#eee",
            color: darkMode ? "#fff" : "#000",
          }}
        >
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search products..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        style={{
          margin: "10px",
          padding: "5px",
          background: darkMode ? "#333" : "#fff",
          color: darkMode ? "#fff" : "#000",
          border: "1px solid #888",
          borderRadius: "4px",
        }}
      />

      {/* Category Dropdown */}
      <select
        value={category}
        onChange={(e) => {
          setCategory(e.target.value);
          setPage(1);
        }}
        style={{
          margin: "10px",
          padding: "5px",
          background: darkMode ? "#333" : "#fff",
          color: darkMode ? "#fff" : "#000",
          border: "1px solid #888",
          borderRadius: "4px",
        }}
      >
        <option value="all">All Categories</option>
        {categories.map((cat) =>
          typeof cat === "string" ? (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ) : (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          )
        )}
      </select>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Products Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "15px",
          marginTop: "20px",
        }}
      >
        {products.map((p) => {
          const isFav = favorites.some((f) => f.id === p.id);
          return (
            <div
              key={p.id}
              style={{
                border: "1px solid #ddd",
                padding: "10px",
                borderRadius: "8px",
                textAlign: "center",
                background: darkMode ? "#1e1e1e" : "#fff",
              }}
            >
              <img
                src={p.thumbnail}
                alt={p.title}
                style={{
                  width: "100%",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "6px",
                }}
              />
              <h3>{p.title}</h3>
              <p> RS {p.price}</p>
              <p>⭐ {p.rating}</p>
              <button
                onClick={() => toggleFavorite(p)}
                style={{
                  marginTop: "10px",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "1px solid #888",
                  cursor: "pointer",
                  background: isFav ? "tomato" : "lightgray",
                  color: darkMode ? "#fff" : "#000",
                }}
              >
                {isFav ? "💔 Remove Favorite" : "❤️ Add Favorite"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Pagination Controls */}
      <div style={{ marginTop: "20px", textAlign: "center" }}>
        <button
          onClick={() => setPage((p) => Math.max(p - 1, 1))}
          disabled={page === 1}
          style={{ margin: "5px", padding: "6px 12px" }}
        >
          ⬅ Prev
        </button>
        <span>
          Page {page} of {totalPages || 1}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
          disabled={page === totalPages}
          style={{ margin: "5px", padding: "6px 12px" }}
        >
          Next ➡
        </button>
      </div>

      {/* Favorites Section */}
      <div style={{ marginTop: "40px" }}>
        <h2>❤️ My Favorites</h2>
        {favorites.length === 0 && <p>No favorites yet.</p>}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "15px",
            marginTop: "20px",
          }}
        >
          {favorites.map((f) => (
            <div
              key={f.id}
              style={{
                border: "1px solid #ddd",
                padding: "10px",
                borderRadius: "8px",
                textAlign: "center",
                background: darkMode ? "#1e1e1e" : "#fff",
              }}
            >
              <img
                src={f.thumbnail}
                alt={f.title}
                style={{
                  width: "100%",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "6px",
                }}
              />
              <h3>{f.title}</h3>
              <p> RS {f.price}</p>
              <button
                onClick={() => toggleFavorite(f)}
                style={{
                  marginTop: "10px",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "1px solid #888",
                  cursor: "pointer",
                  background: "tomato",
                  color: "#fff",
                }}
              >
                💔 Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
