"use client";

import React, { useState } from "react";
import { ALL_AMENITIES, peso } from "@/data/negros-properties";
import {
  AgentMessage,
  AlertFrequency,
  Property,
  SavedSearch,
  ScheduledTour,
  UserProfile,
} from "@/types/real-estate";
import { Icon } from "./Icons";

interface UserDashboardModalProps {
  initialTab: "favorites" | "compare" | "searches" | "tours";
  user: UserProfile;
  allProperties: Property[];
  favoriteIds: number[];
  compareIds: number[];
  savedSearches: SavedSearch[];
  scheduledTours: ScheduledTour[];
  messages: AgentMessage[];
  onClose: () => void;
  onSelectProperty: (p: Property) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  onApplySavedSearch: (search: SavedSearch) => void;
  onUpdateSearchFrequency: (id: string, freq: AlertFrequency) => void;
  onDeleteSavedSearch: (id: string) => void;
  onSendChatReply: (propertyId: number, text: string) => void;
}

export default function UserDashboardModal({
  initialTab,
  user,
  allProperties,
  favoriteIds,
  compareIds,
  savedSearches,
  scheduledTours,
  messages,
  onClose,
  onSelectProperty,
  onToggleFavorite,
  onToggleCompare,
  onApplySavedSearch,
  onUpdateSearchFrequency,
  onDeleteSavedSearch,
  onSendChatReply,
}: UserDashboardModalProps) {
  const [tab, setTab] = useState<"favorites" | "compare" | "searches" | "tours">(
    initialTab
  );
  const [replyText, setReplyText] = useState("");

  const favoriteProperties = allProperties.filter((p) =>
    favoriteIds.includes(p.id)
  );
  const compareProperties = allProperties.filter((p) =>
    compareIds.includes(p.id)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="page-enter my-2 w-full max-w-6xl overflow-hidden rounded-3xl bg-beige-50 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl text-gray-900">
              Welcome back, {user.name}
            </h2>
            <p className="text-xs text-gray-500">
              Personal Hub · Negros Occidental Real Estate
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gray-100 p-2 text-gray-700 hover:bg-gray-200"
          >
            <Icon.Close className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-gray-200 bg-white px-6 py-2.5 text-xs font-semibold">
          {(
            [
              { id: "favorites", label: `Saved Homes (${favoriteProperties.length})` },
              { id: "compare", label: `Compare (${compareProperties.length}/4)` },
              { id: "searches", label: `Saved Searches (${savedSearches.length})` },
              {
                id: "tours",
                label: `Tours & Messages (${scheduledTours.length + messages.length})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-3.5 py-2 transition ${
                tab === t.id
                  ? "bg-green-800 text-white"
                  : "bg-beige-50 text-gray-700 hover:bg-gray-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="max-h-[72vh] overflow-y-auto p-6">
          {tab === "favorites" && (
            <div>
              {favoriteProperties.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
                  No saved homes yet. Click the heart icon on any Negros Occidental
                  listing to bookmark it here.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {favoriteProperties.map((p) => (
                    <div
                      key={p.id}
                      className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="h-40 w-full object-cover"
                      />
                      <div className="p-4">
                        <div className="text-base font-bold text-gray-900">
                          {peso(p.price)}
                          {p.mode === "rent" ? "/mo" : ""}
                        </div>
                        <div className="truncate text-sm font-semibold text-gray-900">
                          {p.title}
                        </div>
                        <div className="truncate text-xs text-gray-500">
                          {p.barangay}, {p.city}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProperty(p);
                            }}
                            className="flex-1 rounded-xl bg-green-800 py-1.5 text-xs font-semibold text-white hover:bg-green-900"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleCompare(p.id)}
                            className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                              compareIds.includes(p.id)
                                ? "border-green-800 bg-green-100 text-green-900"
                                : "border-gray-300 text-gray-700"
                            }`}
                          >
                            {compareIds.includes(p.id) ? "Comparing" : "Compare"}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(p.id)}
                            className="rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "compare" && (
            <div>
              {compareProperties.length < 2 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
                  Select 2 to 4 properties using the <strong>Compare</strong> button
                  on listing cards to view them side-by-side here. (Currently selected:{" "}
                  {compareProperties.length})
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="border-b border-gray-200 bg-beige-50">
                      <tr>
                        <th className="p-3 font-semibold text-gray-600">Feature</th>
                        {compareProperties.map((p) => (
                          <th key={p.id} className="p-3">
                            <div className="font-bold text-gray-900">{p.title}</div>
                            <div className="font-normal text-gray-500">
                              {p.barangay}, {p.city}
                            </div>
                            <button
                              type="button"
                              onClick={() => onToggleCompare(p.id)}
                              className="mt-1 text-[11px] font-semibold text-red-600 underline"
                            >
                              Remove
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr>
                        <td className="p-3 font-semibold text-gray-600">Price</td>
                        {compareProperties.map((p) => (
                          <td key={p.id} className="p-3 font-bold text-green-900">
                            {peso(p.price)}
                            {p.mode === "rent" ? "/mo" : ""}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-gray-600">
                          Price / sq ft
                        </td>
                        {compareProperties.map((p) => (
                          <td key={p.id} className="p-3 text-gray-800">
                            {p.floorSqft > 0
                              ? peso(Math.round(p.price / p.floorSqft))
                              : "N/A (Lot)"}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-gray-600">
                          Size (Floor / Lot)
                        </td>
                        {compareProperties.map((p) => (
                          <td key={p.id} className="p-3 text-gray-800">
                            {p.floorSqm > 0 ? `${p.floorSqm} sqm` : "—"} /{" "}
                            {p.lotSqm > 0 ? `${p.lotSqm} sqm` : "—"}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-gray-600">
                          Beds / Baths
                        </td>
                        {compareProperties.map((p) => (
                          <td key={p.id} className="p-3 text-gray-800">
                            {p.beds} bd · {p.baths} ba
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-gray-600">
                          Year Built / HOA
                        </td>
                        {compareProperties.map((p) => (
                          <td key={p.id} className="p-3 text-gray-800">
                            {p.yearBuilt} ·{" "}
                            {p.hoaFeeMonthly > 0
                              ? `${peso(p.hoaFeeMonthly)}/mo`
                              : "No HOA"}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-gray-600">
                          Flood Risk
                        </td>
                        {compareProperties.map((p) => (
                          <td key={p.id} className="p-3 font-semibold text-gray-800">
                            {p.floodRisk}
                          </td>
                        ))}
                      </tr>
                      {ALL_AMENITIES.map((amenity) => (
                        <tr key={amenity}>
                          <td className="p-3 font-medium text-gray-600">{amenity}</td>
                          {compareProperties.map((p) => (
                            <td key={p.id} className="p-3">
                              {p.amenities.includes(amenity) ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-green-800">
                                  <Icon.Check className="h-3.5 w-3.5" /> Yes
                                </span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "searches" && (
            <div className="space-y-3">
              {savedSearches.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
                  No saved searches yet. Use the <strong>Save Search</strong> button in
                  the top bar to receive Instant, Daily, or Weekly Negros Occidental
                  alerts.
                </div>
              ) : (
                savedSearches.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-sm font-bold text-gray-900">{s.name}</div>
                      <div className="text-xs text-gray-500">
                        Mode: {s.filters.mode.toUpperCase()} · Alert via{" "}
                        {s.channel === "email" ? "Email" : "Browser"} · Saved{" "}
                        {s.createdAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <select
                        value={s.frequency}
                        onChange={(e) =>
                          onUpdateSearchFrequency(
                            s.id,
                            e.target.value as AlertFrequency
                          )
                        }
                        className="rounded-lg border border-gray-300 px-2.5 py-1.5 font-medium"
                      >
                        <option value="instant">Instant</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          onApplySavedSearch(s);
                          onClose();
                        }}
                        className="rounded-xl bg-green-800 px-3 py-1.5 font-semibold text-white hover:bg-green-900"
                      >
                        Apply
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedSearch(s.id)}
                        className="rounded-xl border border-gray-300 px-2.5 py-1.5 text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "tours" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-600">
                  Scheduled Tours
                </h3>
                {scheduledTours.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-xs text-gray-500">
                    No tours scheduled yet. Open any property to book an In-Person or
                    Video tour.
                  </div>
                ) : (
                  scheduledTours.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-gray-200 bg-white p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 font-semibold text-green-900">
                          {t.tourType} Tour · {t.status}
                        </span>
                        <span className="font-semibold text-gray-700">
                          {t.date} at {t.timeSlot}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold text-gray-900">
                        {t.propertyTitle}
                      </div>
                      <div className="text-gray-500">{t.propertyAddress}</div>
                      <div className="mt-1 text-gray-600">Agent: {t.agentName}</div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-600">
                  Agent Messages
                </h3>
                <div className="rounded-2xl border border-gray-200 bg-white p-4">
                  <div className="max-h-64 space-y-2.5 overflow-y-auto">
                    {messages.length === 0 ? (
                      <p className="text-xs text-gray-500">
                        No messages yet. Contact an agent from any property detail page.
                      </p>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3 text-xs ${
                            m.sender === "user"
                              ? "ml-6 bg-green-800 text-white"
                              : "mr-6 bg-beige-50 text-gray-900"
                          }`}
                        >
                          <div className="mb-0.5 flex justify-between text-[10px] opacity-75">
                            <span>
                              {m.sender === "user" ? "You" : m.agentName} ·{" "}
                              {m.propertyTitle}
                            </span>
                            <span>{m.timestamp}</span>
                          </div>
                          <p>{m.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {messages.length > 0 && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!replyText.trim()) return;
                        onSendChatReply(
                          messages[messages.length - 1].propertyId,
                          replyText.trim()
                        );
                        setReplyText("");
                      }}
                      className="mt-3 flex gap-2 border-t border-gray-100 pt-3"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Reply to agent..."
                        className="flex-1 rounded-xl border border-gray-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-green-800 px-4 py-1.5 text-xs font-semibold text-white hover:bg-green-900"
                      >
                        Send
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
