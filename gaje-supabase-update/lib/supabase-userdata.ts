import {
  deleteRows,
  insertRow,
  selectRows,
  updateRows,
  upsertRow,
} from "./supabase-client";
import { SavedSearch, ScheduledTour } from "@/types/real-estate";

// ---------- Favorites ----------
export async function loadFavorites(userId: string): Promise<number[] | null> {
  const rows = await selectRows<{ property_id: number }>(
    "favorites",
    `select=property_id&user_id=eq.${userId}&order=created_at.desc`
  );
  return rows ? rows.map((r) => Number(r.property_id)) : null;
}

export const addFavorite = (userId: string, propertyId: number) =>
  upsertRow("favorites", { user_id: userId, property_id: propertyId });

export const removeFavorite = (userId: string, propertyId: number) =>
  deleteRows("favorites", `user_id=eq.${userId}&property_id=eq.${propertyId}`);

// ---------- Saved searches ----------
interface SavedSearchRow {
  id: string;
  name: string;
  filters: SavedSearch["filters"];
  frequency: SavedSearch["frequency"];
  channel: SavedSearch["channel"];
  created_at: string;
}

export async function loadSavedSearches(
  userId: string
): Promise<SavedSearch[] | null> {
  const rows = await selectRows<SavedSearchRow>(
    "saved_searches",
    `select=*&user_id=eq.${userId}&order=created_at.desc`
  );
  return rows
    ? rows.map((r) => ({
        id: r.id,
        name: r.name,
        filters: r.filters,
        frequency: r.frequency,
        channel: r.channel,
        createdAt: new Date(r.created_at).toLocaleDateString("en-PH"),
      }))
    : null;
}

export const saveSearchRow = (userId: string, s: SavedSearch) =>
  insertRow("saved_searches", {
    id: s.id,
    user_id: userId,
    name: s.name,
    filters: s.filters,
    frequency: s.frequency,
    channel: s.channel,
  });

export const updateSearchFrequency = (id: string, frequency: string) =>
  updateRows("saved_searches", `id=eq.${id}`, { frequency });

export const deleteSearchRow = (id: string) =>
  deleteRows("saved_searches", `id=eq.${id}`);

// ---------- Tours ----------
interface TourRow {
  id: string;
  property_id: number;
  property_title: string;
  property_address: string | null;
  tour_type: ScheduledTour["tourType"];
  tour_date: string;
  time_slot: string;
  status: ScheduledTour["status"];
  agent_name: string | null;
}

export async function loadTours(
  userId: string
): Promise<ScheduledTour[] | null> {
  const rows = await selectRows<TourRow>(
    "tours",
    `select=*&user_id=eq.${userId}&order=created_at.desc`
  );
  return rows
    ? rows.map((r) => ({
        id: r.id,
        propertyId: Number(r.property_id),
        propertyTitle: r.property_title,
        propertyAddress: r.property_address || "",
        tourType: r.tour_type,
        date: r.tour_date,
        timeSlot: r.time_slot,
        status: r.status,
        agentName: r.agent_name || "",
      }))
    : null;
}

export const saveTourRow = (userId: string, t: ScheduledTour) =>
  insertRow("tours", {
    id: t.id,
    user_id: userId,
    property_id: t.propertyId,
    property_title: t.propertyTitle,
    property_address: t.propertyAddress,
    tour_type: t.tourType,
    tour_date: t.date,
    time_slot: t.timeSlot,
    status: t.status,
    agent_name: t.agentName,
  });
