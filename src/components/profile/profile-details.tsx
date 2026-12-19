"use client";
import Link from "next/link";
import { Fragment } from "react";
import { Button } from "@/components/ui/button";
import { slug, spaces } from "@/lib/community";
import { useTranslation } from "@/lib/hooks/use-translation";
import type { Person } from "@/types/community";

const details = ["role", "type", "course", "stage", "intents"] as const;

/** Only what the member chose to show. The server leaves out the rest. */
export default function ProfileDetails({ person }: { person: Person }) {
  const { t } = useTranslation();
  const { data } = person;
  return (
    <>
      {data.bio && <p dir="auto">{data.bio}</p>}
      <dl className="flex flex-col gap-2">
        {details.map((key) => {
          const values = [data[key] ?? []].flat().filter(Boolean);
          if (!values.length) return null;
          return (
            <div key={key}>
              <dt className="inline font-semibold">{t.label(key)} · </dt>
              <dd className="inline">
                {values.map((value) => t.label(value)).join(" · ")}
              </dd>
            </div>
          );
        })}
        {!!data.interests?.length && (
          <div>
            <dt className="inline font-semibold">{t.label("interests")} · </dt>
            <dd className="inline">
              {data.interests.map((interest, index) => (
                <Fragment key={interest}>
                  {index > 0 && " · "}
                  <Interest name={interest} />
                </Fragment>
              ))}
            </dd>
          </div>
        )}
      </dl>
      {person.spaces.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {person.spaces.map((space) => (
            <Button
              key={space}
              asChild
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <Link href={`/spaces/${space}`}>
                {t.label(spaces.find((name) => slug(name) === space) ?? space)}
              </Link>
            </Button>
          ))}
        </div>
      )}
    </>
  );
}

function Interest({ name }: { name: string }) {
  const { t } = useTranslation();
  const space = spaces.find((option) => slug(option) === slug(name));
  if (!space) return <bdi>{name}</bdi>;
  return (
    <Link
      href={`/spaces/${slug(space)}`}
      className="text-secondary-foreground underline underline-offset-4"
    >
      {t.label(space)}
    </Link>
  );
}
