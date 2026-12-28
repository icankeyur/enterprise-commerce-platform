import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import AuthPanel from "./AuthPanel";

const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics",
    price: 79.99, icon: "🎧" },
  { id: 2, name: "Smart Watch", category: "Electronics",
    price: 129.99, icon: "⌚" },
  { id: 3, name: "Everyday Sneakers", category: "Fashion",
    price: 59.99, icon: "👟" },
  { id: 4, name: "Travel Backpack", category: "Fashion",
    price: 49.99, icon: "🎒" },
  { id: 5, name: "Table Lamp", category: "Home",
    price: 39.99, icon: "💡" },
  { id: 6, name: "Coffee Maker", category: "Home",
    price: 89.99, icon: "☕" }
];

function App() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const categories = [
    "All", "Electronics", "Fashion", "Home"
  ];

  const filteredProducts = products.filter(product =>
    (category === "All" || product.category === category) &&
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <header>
        <div className="logo">MapleCart</div>

        <nav>
          <a href="#">Home</a>
          <a href="#products">Products</a>
          <a href="#account">My Account</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <span className="eyebrow">
            THE EVERYDAY COLLECTION
          </span>

          <h1>Find something<br />you'll love.</h1>

          <p>Discover everyday essentials for modern living.</p>

          <a className="shop-button" href="#products">
            Explore products
          </a>
        </section>

        <AuthPanel />

        <section id="products" className="catalogue">
          <h2>Explore our products</h2>

          <input
            className="search"
            type="search"
            aria-label="Search products"
            placeholder="Search products..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <div className="categories">
            {categories.map(item => (
              <button
                key={item}
                className={category === item ? "active" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="products">
            {filteredProducts.map(product => (
              <article className="product" key={product.id}>
                <div className="product-image" aria-hidden="true">
                  {product.icon}
                </div>

                <div className="product-info">
                  <small>{product.category}</small>
                  <h3>{product.name}</h3>
                  <strong>CA${product.price.toFixed(2)}</strong>
                </div>
              </article>
            ))}
          </div>

          {filteredProducts.length === 0 &&
            <p role="status">No products found.</p>
          }
        </section>
      </main>

      <footer>
        MapleCart · Demo Commerce Platform · v1.1.0
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);