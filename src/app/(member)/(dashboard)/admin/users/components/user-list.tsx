"use client";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/lib/hooks/use-translation";

type UserRow = {
  name: string;
  role: "user" | "moderator" | "admin";
  banned: boolean | null;
};

export default function UserList({ users }: { users: UserRow[] }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const results = users.filter((user) =>
    user.name.toLowerCase().includes(query.trim().toLowerCase()),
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
      <ul className="divide-y">
        {results.map((user) => (
          <li
            key={user.name}
            className="flex items-center justify-between gap-3 py-3"
          >
            <bdi>{user.name}</bdi>
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              {t(user.role === "user" ? "member" : user.role)}
              <Badge variant={user.banned ? "default" : "secondary"}>
                {t(user.banned ? "suspended" : "active")}
              </Badge>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
