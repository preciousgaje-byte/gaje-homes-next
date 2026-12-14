"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ALL_AMENITIES,
  AUTOCOMPLETE_SUGGESTIONS,
  compactPeso,
} from "@/data/negros-properties";
import {
  AlertFrequency,
  AutocompleteSuggestion,
  FilterState,
  ListingAgeFilter,
  ListingMode,
  PropertyType,
  UserProfile,
} from "@/types/real-estate";
import { Icon } from "./Icons";

interface TopNavProps {
  filters: FilterState;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onSelectMapFocus?: (focus: { x: number; y: number }) => void;
  onSaveSearch: (
    name: string,
    frequency: AlertFrequency,
    channel: "email" | "browser"
  ) => void;
  user: UserProfile | null;
  favoritesCount: number;
  toursCount: number;
  messagesCount: number;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onOpenDashboard: (tab: "favorites" | "compare" | "searches" | "tours") => void;
  activeSection?: "catalog" | "subdivisions";
  onChangeSection?: (section: "catalog" | "subdivisions") => void;
}

const PROPERTY_TYPES: PropertyType[] = ["House", "Condo", "Townhouse", "Lot/Land"];

export default function TopNav({
  filters,
  onUpdateFilters,
  onResetFilters,
  onSelectMapFocus,
  onSaveSearch,
  user,
  favoritesCount,
  toursCount,
  messagesCount,
  onOpenAuth,
  onSignOut,
  onOpenDashboard,
  activeSection = "catalog",
  onChangeSection,
}: TopNavProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showSavePopover, setShowSavePopover] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const [saveName, setSaveName] = useState("");
  const [saveFreq, setSaveFreq] = useState<AlertFrequency>("daily");
  const [saveChannel, setSaveChannel] = useState<"email" | "browser">("email");

  const searchContainerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();
    if (!q) return AUTOCOMPLETE_SUGGESTIONS.slice(0, 8);
    return AUTOCOMPLETE_SUGGESTIONS.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.sublabel.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [filters.searchQuery]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.minPrice !== null || filters.maxPrice !== null) count++;
    if (filters.minBeds !== null) count++;
    if (filters.minBaths !== null) count++;
    if (filters.propertyTypes.length > 0) count++;
    if (filters.minFloorSqm !== null || filters.maxFloorSqm !== null) count++;
    if (filters.minLotSqm !== null) count++;
    if (filters.amenities.length > 0) count++;
    if (filters.listingAge !== "any") count++;
    return count;
  }, [filters]);

  const handleSelectSuggestion = (s: AutocompleteSuggestion) => {
    onUpdateFilters({ searchQuery: s.queryValue });
    if (s.mapFocus && onSelectMapFocus) {
      onSelectMapFocus(s.mapFocus);
    }
    setSearchFocused(false);
  };

  const togglePropertyType = (t: PropertyType) => {
    const next = filters.propertyTypes.includes(t)
      ? filters.propertyTypes.filter((x) => x !== t)
      : [...filters.propertyTypes, t];
    onUpdateFilters({ propertyTypes: next });
  };

  const toggleAmenity = (a: string) => {
    const next = filters.amenities.includes(a)
      ? filters.amenities.filter((x) => x !== a)
      : [...filters.amenities, a];
    onUpdateFilters({ amenities: next });
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultLabel =
      filters.searchQuery.trim() ||
      `Negros Occidental (${filters.mode.toUpperCase()})`;
    onSaveSearch(saveName.trim() || defaultLabel, saveFreq, saveChannel);
    setSaveName("");
    setShowSavePopover(false);
  };

  const modeLabel: Record<ListingMode, string> = {
    buy: "Buy",
    rent: "Rent",
    sold: "Sold",
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2.5 pr-2">
          <Icon.Logo className="h-8 w-8 shrink-0" />
          <div className="leading-tight">
            <span className="font-serif text-xl font-normal tracking-tight text-green-900">
              Gaje Homes
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-green-700">
              Negros Occidental
            </span>
          </div>
        </div>

        <div ref={searchContainerRef} className="relative min-w-[240px] flex-1 max-w-xl">
          <div className="flex items-center rounded-xl border border-gray-300 bg-beige-50 px-3 py-1.5 focus-within:border-green-800 focus-within:bg-white">
            <Icon.Search className="mr-2 h-4 w-4 shrink-0 text-gray-500" />
            <input
              type="text"
              value={filters.searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
              placeholder="City, barangay, neighborhood, ZIP (6100), address, or school..."
              className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none"
              aria-label="Search Negros Occidental locations"
            />
            {filters.searchQuery && (
              <button
                type="button"
                onClick={() => onUpdateFilters({ searchQuery: "" })}
                className="ml-1 rounded-full p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-900"
                title="Clear search"
              >
                <Icon.Close className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {searchFocused && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
              <div className="border-b border-gray-100 bg-beige-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Negros Occidental Locations &amp; School Districts
              </div>
              <ul className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectSuggestion(s);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-green-100/60"
                    >
                      <div>
                        <div className="text-sm font-medium text-gray-900">{s.label}</div>
                        <div className="text-xs text-gray-500">{s.sublabel}</div>
                      </div>
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                        {s.category}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="inline-flex rounded-xl border border-gray-200 bg-gray-100 p-0.5">
          {(["buy", "rent", "sold"] as ListingMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() =>
                onUpdateFilters({
                  mode: m,
                  minPrice: null,
                  maxPrice: null,
                })
              }
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                filters.mode === m
                  ? "bg-green-800 text-white shadow-xs"
                  : "text-gray-700 hover:text-gray-900"
              }`}
            >
              {modeLabel[m]}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {onChangeSection && (
            <div className="hidden sm:inline-flex rounded-xl border border-gray-200 bg-gray-100 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onChangeSection("catalog")}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  activeSection === "catalog"
                    ? "bg-white text-green-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Catalog
              </button>
              <button
                type="button"
                onClick={() => onChangeSection("subdivisions")}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  activeSection === "subdivisions"
                    ? "bg-white text-green-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Subdivisions
              </button>
            </div>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSavePopover((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-green-800/30 bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-900 hover:bg-green-800 hover:text-white transition"
            >
              <Icon.Bell className="h-3.5 w-3.5" />
              <span>Save Search</span>
            </button>

            {showSavePopover && (
              <form
                onSubmit={handleSaveSubmit}
                className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl"
              >
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Save Search &amp; Alerts
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowSavePopover(false)}
                    className="text-gray-500 hover:text-gray-900"
                  >
                    <Icon.Close className="h-4 w-4" />
                  </button>
                </div>
                <p className="mb-3 text-xs text-gray-500">
                  Receive notifications when new Negros Occidental listings match your criteria.
                </p>
                <label className="mb-1 block text-xs font-medium text-gray-700">
                  Search Name
                </label>
                <input
                  type="text"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder={
                    filters.searchQuery
                      ? `${filters.searchQuery} (${modeLabel[filters.mode]})`
                      : `Bacolod 3+ Bed Homes`
                  }
                  className="mb-3 w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm"
                />
                <div className="mb-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      Frequency
                    </label>
                    <select
                      value={saveFreq}
                      onChange={(e) => setSaveFreq(e.target.value as AlertFrequency)}
                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs"
                    >
                      <option value="instant">Instant</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-700">
                      Alert Via
                    </label>
                    <select
                      value={saveChannel}
                      onChange={(e) =>
                        setSaveChannel(e.target.value as "email" | "browser")
                      }
                      className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs"
                    >
                      <option value="email">Email</option>
                      <option value="browser">Browser</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-green-800 py-2 text-xs font-semibold text-white hover:bg-green-900"
                >
                  Save Criteria &amp; Enable Alerts
                </button>
              </form>
            )}
          </div>

          <div className="relative">
            {user ? (
              <button
                type="button"
                onClick={() => setShowAccountMenu((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 hover:bg-gray-50"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-800 text-[10px] font-bold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
                {favoritesCount > 0 && (
                  <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] text-red-700">
                    {favoritesCount}
                  </span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-800 transition"
              >
                <Icon.User className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {user && showAccountMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
                <div className="border-b border-gray-100 bg-beige-50 px-4 py-3">
                  <div className="text-sm font-semibold text-gray-900">{user.name}</div>
                  <div className="text-xs text-gray-500">{user.email}</div>
                </div>
                <div className="p-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onOpenDashboard("favorites");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium text-gray-800 hover:bg-gray-100"
                  >
                    <span>Saved Homes</span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px]">
                      {favoritesCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onOpenDashboard("compare");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium text-gray-800 hover:bg-gray-100"
                  >
                    <span>Compare Properties</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onOpenDashboard("searches");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium text-gray-800 hover:bg-gray-100"
                  >
                    <span>Saved Searches</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onOpenDashboard("tours");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium text-gray-800 hover:bg-gray-100"
                  >
                    <span>Tours &amp; Messages</span>
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] text-green-900">
                      {toursCount + messagesCount}
                    </span>
                  </button>
                  <div className="my-1 border-t border-gray-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onSignOut();
                    }}
                    className="flex w-full rounded-lg px-3 py-2 text-left font-medium text-red-600 hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 bg-beige-50/70">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2 px-4 py-2 text-xs">
          <div className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1">
            <span className="font-medium text-gray-500">Price:</span>
            <select
              value={filters.minPrice ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  minPrice: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="bg-transparent font-medium text-gray-900 focus:outline-none"
              aria-label="Minimum price"
            >
              <option value="">Min</option>
              {filters.mode === "rent" ? (
                <>
                  <option value="20000">₱20K/mo</option>
                  <option value="30000">₱30K/mo</option>
                  <option value="50000">₱50K/mo</option>
                </>
              ) : (
                <>
                  <option value="3000000">₱3M</option>
                  <option value="5000000">₱5M</option>
                  <option value="8000000">₱8M</option>
                  <option value="12000000">₱12M</option>
                </>
              )}
            </select>
            <span className="text-gray-400">–</span>
            <select
              value={filters.maxPrice ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  maxPrice: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="bg-transparent font-medium text-gray-900 focus:outline-none"
              aria-label="Maximum price"
            >
              <option value="">Max</option>
              {filters.mode === "rent" ? (
                <>
                  <option value="35000">₱35K/mo</option>
                  <option value="50000">₱50K/mo</option>
                  <option value="80000">₱80K/mo</option>
                </>
              ) : (
                <>
                  <option value="6000000">₱6M</option>
                  <option value="10000000">₱10M</option>
                  <option value="15000000">₱15M</option>
                  <option value="20000000">₱20M</option>
                </>
              )}
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1">
            <span className="font-medium text-gray-500">Beds:</span>
            <select
              value={filters.minBeds ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  minBeds: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="bg-transparent font-medium text-gray-900 focus:outline-none"
              aria-label="Minimum bedrooms"
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </select>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1">
            <span className="font-medium text-gray-500">Baths:</span>
            <select
              value={filters.minBaths ?? ""}
              onChange={(e) =>
                onUpdateFilters({
                  minBaths: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="bg-transparent font-medium text-gray-900 focus:outline-none"
              aria-label="Minimum bathrooms"
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {PROPERTY_TYPES.map((t) => {
              const active = filters.propertyTypes.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => togglePropertyType(t)}
                  className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                    active
                      ? "border-green-800 bg-green-800 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1">
            <span className="font-medium text-gray-500">Age:</span>
            <select
              value={filters.listingAge}
              onChange={(e) =>
                onUpdateFilters({
                  listingAge: e.target.value as ListingAgeFilter,
                })
              }
              className="bg-transparent font-medium text-gray-900 focus:outline-none"
              aria-label="Listing age"
            >
              <option value="any">Any time</option>
              <option value="today">New today</option>
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowMoreFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-semibold transition ${
              showMoreFilters || activeFilterCount > 0
                ? "border-green-800 bg-green-100 text-green-900"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Icon.Sliders className="h-3.5 w-3.5" />
            <span>
              More Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="ml-1 font-medium text-green-800 underline hover:text-green-900"
            >
              Reset all
            </button>
          )}

          {(filters.minPrice || filters.maxPrice) && (
            <span className="ml-auto hidden lg:inline-block text-[11px] text-gray-500">
              Budget:{" "}
              {filters.minPrice ? compactPeso(filters.minPrice) : "Any"} –{" "}
              {filters.maxPrice ? compactPeso(filters.maxPrice) : "Any"}
            </span>
          )}
        </div>

        {showMoreFilters && (
          <div className="border-t border-gray-200 bg-white px-4 py-4 shadow-md">
            <div className="mx-auto grid max-w-[1600px] gap-5 md:grid-cols-4">
              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Property Type
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PROPERTY_TYPES.map((t) => {
                    const active = filters.propertyTypes.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => togglePropertyType(t)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          active
                            ? "border-green-800 bg-green-800 text-white"
                            : "border-gray-300 bg-white text-gray-700"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Floor &amp; Lot Area (sqm)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min Floor sqm"
                    value={filters.minFloorSqm ?? ""}
                    onChange={(e) =>
                      onUpdateFilters({
                        minFloorSqm: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Max Floor sqm"
                    value={filters.maxFloorSqm ?? ""}
                    onChange={(e) =>
                      onUpdateFilters({
                        maxFloorSqm: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Min Lot sqm"
                    value={filters.minLotSqm ?? ""}
                    onChange={(e) =>
                      onUpdateFilters({
                        minLotSqm: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="col-span-2 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Amenities
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_AMENITIES.map((amenity) => {
                    const active = filters.amenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => toggleAmenity(amenity)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                          active
                            ? "border-green-800 bg-green-800 text-white"
                            : "border-gray-300 bg-beige-50 text-gray-700 hover:border-gray-400"
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
