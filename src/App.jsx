
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const EXTENSION_ID = "fkcmfkniahpmpldgaodigfnagdkfdhhl";

function sendToExtension(message) {
  return new Promise((resolve) => {
    if (!window.chrome?.runtime?.sendMessage) {
      resolve({ success: false, error: "Chrome messaging unavailable" });
      return;
    }

    chrome.runtime.sendMessage(
      EXTENSION_ID,
      message,
      (response) => {
        const error = chrome.runtime.lastError;

        if (error) {
          resolve({ success: false, error: error.message });
        } else {
          resolve(response || { success: false });
        }
      }
    );
  });
}

const starterPages = [
  {
    id: 1,
    title: "Introduction to Neural Networks",
    url: "https://developers.google.com/machine-learning/crash-course",
    description: "A guide explaining neural networks, machine learning models and how artificial intelligence learns from data.",
    category: "AI & Technology",
    date: "Today",
    icon: "🧠"
  },
  {
    id: 2,
    title: "React Documentation",
    url: "https://react.dev",
    description: "Learn React components, hooks, state management and how to build interactive web applications.",
    category: "Programming",
    date: "Yesterday",
    icon: "⚛️"
  },
  {
    id: 3,
    title: "Understanding Data Structures",
    url: "https://www.geeksforgeeks.org/data-structures/",
    description: "Learn arrays, linked lists, stacks, queues, trees and algorithms for coding interviews.",
    category: "Education",
    date: "Yesterday",
    icon: "📚"
  },
  {
    id: 4,
    title: "Modern Web Design Inspiration",
    url: "https://dribbble.com",
    description: "Creative website layouts, beautiful UI designs, colors and inspiration for frontend developers.",
    category: "Design",
    date: "Earlier",
    icon: "🎨"
  },
  {
    id: 5,
    title: "The Future of Artificial Intelligence",
    url: "https://www.ibm.com/think/topics/artificial-intelligence",
    description: "Explore how artificial intelligence is transforming industries, businesses and everyday life.",
    category: "AI & Technology",
    date: "Earlier",
    icon: "🤖"
  }
];

function App() {
  const [extensionReady, setExtensionReady] = useState(false);
const [extensionConnected, setExtensionConnected] = useState(false);
  const [pages, setPages] = useState(() => {
    try {
      const saved = localStorage.getItem("mindtrail-pages");
      return saved ? JSON.parse(saved) : starterPages;
    } catch {
      return starterPages;
    }
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showFavorites, setShowFavorites] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    url: "",
    description: "",
    category: "Education"
  });

  // Load memories from Chrome Extension
useEffect(() => {
  let cancelled = false;

  async function loadExtensionMemories() {
    const result = await sendToExtension({
      type: "GET_MEMORIES"
    });

    if (cancelled) return;

    if (result.success && Array.isArray(result.pages)) {
      // Merge extension memories with existing dashboard memories.
      // Existing dashboard entries take priority for duplicate URLs.
      const merged = new Map();

      result.pages.forEach((page) => {
        merged.set(page.url, page);
      });

      pages.forEach((page) => {
        merged.set(page.url, page);
      });

      setPages(Array.from(merged.values()));
      setExtensionConnected(true);
    }

    setExtensionReady(true);
  }

  loadExtensionMemories();

  return () => {
    cancelled = true;
  };
}, []);

// Save memories to both storage systems
useEffect(() => {
  if (!extensionReady) return;

  localStorage.setItem("mindtrail-pages", JSON.stringify(pages));

  sendToExtension({
    type: "SAVE_MEMORIES",
    pages: pages
  }).then((result) => {
    setExtensionConnected(Boolean(result.success));
  });

}, [pages, extensionReady]);

  const categories = [
    "All",
    "AI & Technology",
    "Programming",
    "Education",
    "Design",
    "Other"
  ];

  const filteredPages = useMemo(() => {
    const query = search.toLowerCase().trim();

    return pages.filter((page) => {
      const matchesSearch = [
        page.title,
        page.url,
        page.description,
        page.category
      ].join(" ").toLowerCase().includes(query);

      const matchesCategory =
        category === "All" || page.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [pages, search, category]);

  
function handleAdd(e) {
  e.preventDefault();

  try {
    const parsedUrl = new URL(form.url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      alert("Please enter a valid website URL.");
      return;
    }

    const updatedData = {
      ...form,
      url: parsedUrl.href
    };

    if (editingId !== null) {
      setPages((previous) =>
        previous.map((page) =>
          page.id === editingId
            ? { ...page, ...updatedData }
            : page
        )
      );
    } else {
      const newPage = {
        ...updatedData,
        id: Date.now(),
        date: "Just now",
        icon: "🌐"
      };

      setPages((previous) => [newPage, ...previous]);
    }

    setForm({
      title: "",
      url: "",
      description: "",
      category: "Education"
    });

    setEditingId(null);
    setShowForm(false);

  } catch {
    alert("Please enter a valid URL, including https://");
  }
}

  function deletePage(id) {
    setPages((previous) =>
      previous.filter((page) => page.id !== id)
    );
  }

  function toggleFavorite(id) {
  setPages((previous) =>
    previous.map((page) =>
      page.id === id
        ? { ...page, favorite: !page.favorite }
        : page
    )
  );
}


function editPage(page) {
  setForm({
    title: page.title,
    url: page.url,
    description: page.description,
    category: page.category
  });

  setEditingId(page.id);
  setShowForm(true);
}


  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>MindTrail</span>
        </div>

        <p className="side-label">WORKSPACE</p>

        <button
          className={`nav-item ${category === "All" ? "active" : ""}`}
          onClick={() => setCategory("All")}
        >
          <span>▦</span> All memories
        </button>

        <button
          className="nav-item"
          onClick={() => setShowForm(true)}
        >
          <span>＋</span> Save a website
        </button>

        <p className="side-label">CATEGORIES</p>

        {categories.slice(1).map((item) => (
          <button
            key={item}
            className={`nav-item ${category === item ? "active" : ""}`}
            onClick={() => setCategory(item)}
          >
            <span>◈</span> {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="profile-icon">M</div>
          <div>
            <strong>My Workspace</strong>
            <small>Personal web memory</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span className="breadcrumb">Workspace / Memories</span>
          <span className="status">● Your memories are saved locally</span>
        </header>

        <section className="hero">
          <p className="eyebrow">YOUR PERSONAL WEB MEMORY</p>
          <h1>Find what you <span>forgot.</span></h1>
          <p className="subtitle">
            Remember the content, not the URL. Search through
            the websites you've saved.
          </p>

          <div className="search-box">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Try 'website about artificial intelligence'..."
            />
            {search && (
              <button onClick={() => setSearch("")}>Clear</button>
            )}
            <kbd>SEARCH</kbd>
          </div>
          <p className="search-hint">
            Search by topic, keywords, description or website name
          </p>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span className="stat-icon">▤</span>
            <div>
              <strong>{pages.length}</strong>
              <small>Total memories</small>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">◈</span>
            <div>
              <strong>{new Set(pages.map(p => p.category)).size}</strong>
              <small>Categories used</small>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">⌕</span>
            <div>
              <strong>{filteredPages.length}</strong>
              <small>Matching results</small>
            </div>
          </div>
        </section>

        <section className="library">
          <div className="library-heading">
            <div>
              <h2>Your memories</h2>
              <p>All the interesting things you've discovered online.</p>
            </div>
            <button
              className="add-button"
              onClick={() => setShowForm(!showForm)}
            >
              ＋ Save website
            </button>
          </div>

          {showForm && (
            <form className="add-form" onSubmit={handleAdd}>
              <h3>{editingId !== null ? "Edit memory" : "Save a new memory"}</h3>

              <label>Website title</label>
              <input
                required
                placeholder="e.g. Introduction to AI"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
              />

              <label>Website URL</label>
              <input
                required
                type="url"
                placeholder="https://example.com"
                value={form.url}
                onChange={(e) =>
                  setForm({ ...form, url: e.target.value })
                }
              />

              <label>What do you remember about this page?</label>
              <textarea
                required
                placeholder="Describe the content, topic or images..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.slice(1).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>

              <div className="form-actions">
                <button type="button" className="cancel-button"
                  onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button className="add-button" type="submit">
  {editingId !== null ? "Update memory" : "Save memory"}
</button>
              </div>
            </form>
          )}

          <div className="filter-row">
            <span>{filteredPages.length} memories found</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="memory-grid">
            {filteredPages.map((page) => (
              <article className="memory-card" key={page.id}>
                

<div className="card-top">
  <span className="page-icon">{page.icon}</span>

  <div className="card-actions">
    <button
      className="favorite-button"
      onClick={() => toggleFavorite(page.id)}
      title="Toggle favorite"
    >
      {page.favorite ? "★" : "☆"}
    </button>

    <button
      className="edit-button"
      onClick={() => editPage(page)}
      title="Edit memory"
    >
      ✎
    </button>

    <button
      className="delete-button"
      onClick={() => deletePage(page.id)}
      title="Delete memory"
    >
      ×
    </button>
  </div>
</div>



                <span className="category-tag">{page.category}</span>
                <h3>{page.title}</h3>
                <p className="description">{page.description}</p>

                <div className="card-footer">
                  <span>{page.date}</span>
                  <a href={page.url} target="_blank"
                    rel="noopener noreferrer">
                    Visit website ↗
                  </a>
                </div>
              </article>
            ))}
          </div>

          {filteredPages.length === 0 && (
            <div className="empty-state">
              <span>⌕</span>
              <h3>No memories found</h3>
              <p>Try another search or save a new website.</p>
              <button className="add-button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}>
                Clear filters
              </button>
            </div>
          )}
        </section>

        <footer>
          <span>✦ MindTrail</span>
          <span>Your memories, always within reach.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
