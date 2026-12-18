"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/providers/member-provider";

type UserRow = {
  name: string;
  role: "user" | "moderator" | "admin";
  banned: boolean | null;
};
export function UserList({ users }: { users: UserRow[] }) {
  const { t } = useApp();
  const [query, setQuery] = useState("");
  const results = users.filter((u) =>
    u.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <h2>
        {t("users")} · {results.length}
      </h2>
      <Input
        type="search"
        placeholder={t("searchUsers")}
        aria-label={t("searchUsers")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {!results.length && <p>{t("noResults")}</p>}
      <ul>
        {results.map((u) => (
          <li className="line between" key={u.name}>
            <bdi>{u.name}</bdi>
            <small className="row">
              {t(u.role === "user" ? "member" : u.role)}
              <span className={u.banned ? "danger" : "account-status"}>
                {t(u.banned ? "suspended" : "active")}
              </span>
            </small>
          </li>
        ))}
      </ul>
    </>
  );
}
