import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ContentItem, UserEntry } from "../backend.d";
import { useActor } from "./useActor";

// ─── Auth ────────────────────────────────────────────────────────────────────

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin", actor ? "authed" : "anon"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export function useStats() {
  const { actor, isFetching } = useActor();
  return useQuery<{ totalUsers: bigint; totalContent: bigint }>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor) return { totalUsers: BigInt(0), totalContent: BigInt(0) };
      return actor.getStats();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Content ─────────────────────────────────────────────────────────────────

export function useContent() {
  const { actor, isFetching } = useActor();
  return useQuery<ContentItem[]>({
    queryKey: ["content"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getContent();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      body,
    }: {
      title: string;
      body: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addContent(title, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useUpdateContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      title,
      body,
    }: {
      id: bigint;
      title: string;
      body: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateContent(id, title, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["content"] });
    },
  });
}

export function useDeleteContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteContent(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useClearAllContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.clearAllContent();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

// ─── Users ───────────────────────────────────────────────────────────────────

export function useUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserEntry[]>({
    queryKey: ["users"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecordVisit() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (principal: string) => {
      if (!actor) return;
      return actor.recordVisit(principal);
    },
  });
}

// ─── Admin Init ───────────────────────────────────────────────────────────────

export function useInitializeAdminAccess() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (actor as any)._initializeAccessControlWithSecret("");
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["isCallerAdmin"] });
    },
  });
}
