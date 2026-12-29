import React from "react";
export default function LoginPage({ run, go, login }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        run(async () => {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "" },
            body: JSON.stringify(data),
          });
          const result = await response.json();
          if (!response.ok) throw Error(result.error);
          login(result);
          go("browse");
        });
      }}
    >
      <h2>Welcome back</h2>
      <label>
        Email
        <input type="email" name="email" required />
      </label>
      <label>
        Password
        <input type="password" name="password" required />
      </label>
      <button>Sign in</button>
      <button type="button" className="plain" onClick={() => go("register")}>
        Create an account
      </button>
    </form>
  );
}
