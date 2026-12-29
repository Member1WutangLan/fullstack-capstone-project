import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Gift,
  Armchair,
  CookingPot,
  Sprout,
  Radio,
  Lamp,
  BookOpen,
  ArrowRight,
  MapPin,
} from "lucide-react";
import RegisterPage from "./RegisterPage";
import LoginPage from "./LoginPage";
import "./style.css";
const demo = window.location.hostname.endsWith(".github.io");
const icons = {
  Furniture: Armchair,
  Kitchen: CookingPot,
  Garden: Sprout,
  Electronics: Radio,
  Home: Lamp,
  Books: BookOpen,
};
const categories = Object.keys(icons).map((c) => <option key={c}>{c}</option>);
function Art({ category }) {
  const Icon = icons[category] || Gift;
  return (
    <div className={"art " + category}>
      <Icon size={70} strokeWidth={1.2} />
    </div>
  );
}
function App() {
  const [page, setPage] = useState("home"),
    [user, login] = useState(null),
    [error, warn] = useState(""),
    [items, list] = useState([]),
    [gift, show] = useState(null);
  const go = (p) => {
    warn("");
    setPage(p);
    window.scrollTo(0, 0);
  };
  const run = async (fn) => {
    warn("");
    try {
      await fn();
    } catch (e) {
      warn(e.message);
    }
  };
  async function api(path, method = "GET", data) {
    if (demo) {
      const items = require("./sample-items.json");
      if (path === "gifts") return items;
      if (path.startsWith("gifts/"))
        return items.find((item) => item._id === path.split("/")[1]);
      const query = new URLSearchParams(path.split("?")[1]);
      const category = query.get("category");
      const words = (query.get("q") || "").toLowerCase().trim().split(/\s+/);
      return items.filter(
        (item) =>
          (!category || item.category === category) &&
          words.every((word) =>
            [item.name, item.location, item.description].some((field) =>
              field.toLowerCase().includes(word),
            ),
          ),
      );
    }
    const res = await fetch("/api/" + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(user ? { Authorization: "Bearer " + user.token } : {}),
      },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw Error(result.error);
    return result;
  }
  useEffect(() => {
    if (page === "browse") run(async () => list(await api("gifts")));
  }, [page]);
  const submit = (fn) => (e) => {
    e.preventDefault();
    const form = e.target;
    run(() => fn(Object.fromEntries(new FormData(form)), form));
  };
  const detail = async (id) => {
    show(await api("gifts/" + id));
    go("detail");
  };
  const account = { run, go, login };
  return (
    <>
      <header>
        <button className="logo plain" onClick={() => go("home")}>
          <Gift />
          GiftLink
        </button>
        <nav>
          <button className="plain" onClick={() => go("browse")}>
            Browse
          </button>
          {demo ? (
            <a
              className="plain"
              href="https://github.com/Member1WutangLan/fullstack-capstone-project"
            >
              View code
            </a>
          ) : (
            <>
              {" "}
              <button
                className="plain"
                onClick={() => go(user ? "post" : "login")}
              >
                Give an item
              </button>
              <button onClick={() => go(user ? "profile" : "login")}>
                {user ? "Profile" : "Sign in"}
              </button>
            </>
          )}
        </nav>
      </header>
      <main>
        {error && <p role="alert">{error}</p>}
        {page === "home" && (
          <>
            <section className="hero">
              <div>
                <small>LOCAL GIVING / TUCSON, AZ</small>
                <h1>
                  Good things
                  <br />
                  go <em>around.</em>
                </h1>
                <p>
                  Give away what you no longer need and find free household
                  items from neighbors nearby.
                </p>
                <button onClick={() => go("browse")}>
                  Get Started <ArrowRight size={19} />
                </button>
              </div>
              <svg
                viewBox="0 0 440 410"
                aria-label="An orange armchair beside a potted plant and a reading lamp"
                role="img"
              >
                <path fill="#f8dfa6" d="M42 365V202a174 174 0 1 1 348 0v163Z" />
                <ellipse fill="#dcb87a" cx="220" cy="365" rx="200" ry="14" />
                <path
                  stroke="#24493c"
                  strokeWidth="8"
                  fill="none"
                  d="M322 358V75h-42M288 359h70"
                />
                <path fill="#fff8dc" d="M247 55h55l23 66H224Z" />
                <circle cx="275" cy="126" r="8" fill="#e78e27" />
                <path
                  stroke="#523428"
                  strokeWidth="12"
                  d="M160 310l-8 52m125-52 9 52"
                />
                <rect
                  x="128"
                  y="145"
                  width="180"
                  height="161"
                  rx="42"
                  fill="#bd4e30"
                />
                <rect
                  x="144"
                  y="150"
                  width="156"
                  height="125"
                  rx="35"
                  fill="#f48857"
                />
                <path fill="#ffdfac" d="M179 203l76-20 15 64-77 16Z" />
                <rect
                  x="108"
                  y="260"
                  width="218"
                  height="68"
                  rx="22"
                  fill="#cb522b"
                />
                <rect
                  x="138"
                  y="249"
                  width="160"
                  height="45"
                  rx="15"
                  fill="#ffa573"
                />
                {[104, 287].map((x) => (
                  <rect
                    key={x}
                    x={x}
                    y="227"
                    width="46"
                    height="96"
                    rx="21"
                    fill="#e96e3c"
                  />
                ))}
                <path
                  stroke="#245344"
                  strokeWidth="5"
                  fill="none"
                  d="M68 305l6-121m-5 106-33-56m34 22 30-43"
                />
                <path
                  fill="#27614c"
                  d="M75 220Q27 195 68 150Q98 185 75 220M57 270Q5 267 13 210Q54 216 57 270M77 247Q77 191 126 191Q122 238 77 247"
                />
                <path fill="#fef8e6" d="M31 288h74l-12 75H43Z" />
              </svg>
            </section>
            <section className="steps">
              {[
                "Browse free items",
                "Reserve a find",
                "Arrange pickup in the comments",
              ].map((s, i) => (
                <div key={s}>
                  <b>0{i + 1}</b> {s}
                </div>
              ))}
            </section>
          </>
        )}
        {page === "login" && <LoginPage {...account} />}
        {page === "register" && <RegisterPage {...account} />}
        {page === "profile" && (
          <form
            onSubmit={submit(async (data) => {
              login(await api("auth/update", "PUT", data));
              go("browse");
            })}
          >
            <h2>Your profile</h2>
            <p>{user.email}</p>
            <label>
              Display name
              <input
                name="name"
                defaultValue={user.name}
                required
                maxLength="60"
              />
            </label>
            <button>Save changes</button>
            <button
              className="plain"
              type="button"
              onClick={() => {
                login(null);
                go("home");
              }}
            >
              Sign out
            </button>
          </form>
        )}
        {page === "post" && (
          <form
            onSubmit={submit(async (data) =>
              detail((await api("gifts", "POST", data))._id),
            )}
          >
            <h2>Give an item</h2>
            <label>
              Item name
              <input name="name" required maxLength="70" />
            </label>
            <label>
              Category<select name="category">{categories}</select>
            </label>
            <label>
              Neighborhood
              <input name="location" required maxLength="70" />
            </label>
            <label>
              Description
              <textarea name="description" required maxLength="500" />
            </label>
            <button>Post listing</button>
          </form>
        )}
        {page === "browse" && (
          <>
            <h2>Free near you</h2>
            {demo && <small>DEMO · SAMPLE LISTINGS</small>}
            <form
              className="search"
              onSubmit={submit(async (data) =>
                list(await api("search?" + new URLSearchParams(data))),
              )}
            >
              <input
                name="q"
                aria-label="Keywords"
                placeholder="Search by item or neighborhood"
              />
              <select name="category" aria-label="Category">
                <option value="">All categories</option>
                {categories}
              </select>
              <button>Search</button>
            </form>
            <div className="grid">
              {items.map((i) => (
                <button
                  className="card"
                  key={i._id}
                  onClick={() => run(() => detail(i._id))}
                >
                  <Art {...i} />
                  <strong>{i.name}</strong>
                  <span>
                    <MapPin size={14} /> {i.location} ·{" "}
                    {i.available ? "Free" : "Reserved"}
                  </span>
                </button>
              ))}
            </div>
            {!items.length && <p>No items to show.</p>}
          </>
        )}
        {page === "detail" && (
          <article>
            <button className="plain" onClick={() => go("browse")}>
              ← All items
            </button>
            <Art {...gift} />
            <h2>{gift.name}</h2>
            <b>
              {gift.location} · {gift.category}
            </b>
            <p>{gift.description}</p>
            {demo ? (
              <p>
                Sample listing · Reservations and comments are available in the
                full app.
              </p>
            ) : (
              <>
                {" "}
                <button
                  disabled={!gift.available}
                  onClick={() =>
                    user
                      ? run(async () => {
                          await api("gifts/" + gift._id + "/claim", "PATCH");
                          await detail(gift._id);
                        })
                      : go("login")
                  }
                >
                  {gift.available ? "Reserve item" : "Reserved"}
                </button>
                <h3>Community comments</h3>
                {gift.comments.map((c, i) => (
                  <p key={i}>
                    <b>{c.name}</b> {c.text}
                  </p>
                ))}
                {user ? (
                  <form
                    onSubmit={submit(async (data, form) => {
                      await api(
                        "gifts/" + gift._id + "/comments",
                        "POST",
                        data,
                      );
                      form.reset();
                      await detail(gift._id);
                    })}
                  >
                    <textarea
                      aria-label="Public comment"
                      name="text"
                      placeholder="Public comment. Keep personal details private."
                      required
                      maxLength="500"
                    />
                    <button>Post comment</button>
                  </form>
                ) : (
                  <button className="plain" onClick={() => go("login")}>
                    Sign in to comment
                  </button>
                )}
              </>
            )}
          </article>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
