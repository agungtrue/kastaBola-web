import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  organizersApi,
  CreateOrganizerPayload,
  CreateEventPayload,
  UpdateOrganizerPayload,
} from "../api/organizersApi";

export const MY_ORGANIZERS_KEY = ["organizers", "my-organizers"];
export const PUBLIC_EVENTS_KEY = ["events", "public"];
export const ORGANIZER_DETAIL_KEY = (identifier: string) => [
  "organizer",
  identifier,
];

export const useMyOrganizers = () => {
  return useQuery({
    queryKey: MY_ORGANIZERS_KEY,
    queryFn: () => organizersApi.getMyOrganizers(),
  });
};

export const useCreateOrganizer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrganizerPayload) =>
      organizersApi.createOrganizer(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_ORGANIZERS_KEY });
    },
  });
};

export const useCreateEvent = (organizerId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEventPayload) =>
      organizersApi.createEvent(organizerId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MY_ORGANIZERS_KEY });
      queryClient.invalidateQueries({ queryKey: PUBLIC_EVENTS_KEY });
    },
  });
};

export const useOrganizerDetailBySlug = (slug: string) => {
  return useQuery({
    queryKey: ORGANIZER_DETAIL_KEY(slug),
    queryFn: () => organizersApi.getOrganizerBySlug(slug),
    enabled: !!slug,
  });
};

export const useOrganizerDetailById = (id: string) => {
  return useQuery({
    queryKey: ORGANIZER_DETAIL_KEY(id),
    queryFn: () => organizersApi.getOrganizerById(id),
    enabled: !!id,
  });
};

export const useUpdateOrganizer = (organizerId?: string, slug?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateOrganizerPayload) => {
      if (!organizerId) {
        throw new Error("ID Organizer tidak ditemukan.");
      }
      return organizersApi.updateOrganizer(organizerId, payload);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: MY_ORGANIZERS_KEY });
      if (organizerId) {
        queryClient.invalidateQueries({
          queryKey: ORGANIZER_DETAIL_KEY(organizerId),
        });
      }
      if (slug) {
        queryClient.invalidateQueries({ queryKey: ORGANIZER_DETAIL_KEY(slug) });
      }
      if (updated?.slug) {
        queryClient.invalidateQueries({
          queryKey: ORGANIZER_DETAIL_KEY(updated.slug),
        });
      }
    },
  });
};
