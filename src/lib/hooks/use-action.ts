import {
  type QueryKey,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/lib/hooks/use-translation";

/**
 * Runs a server action, then refetches the query keys it affects.
 * `run` resolves to whether it worked and shows an error toast if not.
 */
export function useAction<Input = void>(
  action: (input: Input) => Promise<{ error: string | null }>,
  { refresh = [] }: { refresh?: QueryKey[] } = {},
) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (input: Input) => {
      const { error } = await action(input);
      if (error) throw new Error(error);
    },
    onSuccess: () =>
      Promise.all(
        refresh.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });

  async function run(input: Input) {
    try {
      await mutateAsync(input);
      return true;
    } catch {
      toast.error(t("saveError"));
      return false;
    }
  }
  return { run, isPending };
}
