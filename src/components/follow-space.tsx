"use client";
import { Button } from "@/components/ui/button";
import { followSpace } from "@/lib/actions/account";
import { useAccount } from "@/lib/hooks/use-account";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { accountQueries } from "@/lib/queries/account";
import { memberQueries } from "@/lib/queries/members";

export default function FollowSpace({ space }: { space: string }) {
  const { t } = useTranslation();
  const { spaces } = useAccount();
  const follow = useAction(followSpace, {
    refresh: [accountQueries._def, memberQueries._def],
  });
  const isFollowing = spaces.includes(space);
  return (
    <Button
      type="button"
      variant={isFollowing ? "secondary" : "outline"}
      size="sm"
      className="rounded-full"
      aria-pressed={isFollowing}
      disabled={follow.isPending}
      onClick={() => follow.run({ space, following: !isFollowing })}
    >
      {isFollowing ? t("following") : t("follow")}
    </Button>
  );
}
