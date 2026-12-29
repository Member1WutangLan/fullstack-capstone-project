import React from "react";
export default function RegisterPage({ run, go }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target));
        run(async () => {
          const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(data),
          });
          if (!response.ok) throw Error((await response.json()).error);
          go("login");
        });
      }}
    >
      <h2>Create an account</h2>
      <label>
        Display name
        <input name="name" required maxLength="60" />
      </label>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength="8"
          placeholder="At least 8 characters"
        />
      </label>
      <button>Register</button>
    </form>
  );
}
