"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  INITIAL_AGENTS,
  INITIAL_AUDIT_LOG,
  INITIAL_INQUIRIES,
  INITIAL_MANAGED_USERS,
  INITIAL_PAYMENTS,
  INITIAL_PROPERTIES,
  INITIAL_RESERVATIONS,
  INITIAL_REVIEWS,
  INITIAL_SITE_SETTINGS,
  INITIAL_SUBDIVISIONS,
} from "@/data/admin-seed";
import {
  AgentMessage,
  AgentProfile,
  AlertFrequency,
  AuditLogEntry,
  FilterState,
  InquiryLead,
  ManagedUser,
  PaymentRecord,
  Property,
  ReservationRecord,
  ReviewItem,
  SavedSearch,
  ScheduledTour,
  SiteSettings,
  SortOption,
  Subdivision,
  UserProfile,
} from "@/types/real-estate";
import { ADMIN_STORAGE_KEY } from "@/lib/storage-keys";
import AuthModal from "./AuthModal";
import { getSession, signOutSupabase } from "@/lib/supabase-auth";
import { insertRow } from "@/lib/supabase-client";
import { insertPaymentToSupabase } from "@/lib/supabase-payments";
import {
  addFavorite,
  deleteSearchRow,
  loadFavorites,
  loadSavedSearches,
  loadTours,
  removeFavorite,
  saveSearchRow,
  saveTourRow,
  updateSearchFrequency,
} from "@/lib/supabase-userdata";
import { Icon } from "./Icons";
import NegrosMap from "./NegrosMap";
import PropertyCard from "./PropertyCard";
import PropertyDetailModal from "./PropertyDetailModal";
import SubdivisionsSection from "./SubdivisionsSection";
import TopNav from "./TopNav";
import TransactionFlowModal, { TransactionStep } from "./TransactionFlowModal";
import UserDashboardModal from "./UserDashboardModal";

const DEFAULT_FILTERS: FilterState = {
  mode: "buy",
  searchQuery: "",
  subdivisionId: null,
  minPrice: null,
  maxPrice: null,
  minBeds: null,
  minBaths: null,
  propertyTypes: [],
  minFloorSqm: null,
  maxFloorSqm: null,
  minLotSqm: null,
  amenities: [],
  listingAge: "any",
};

export default function App() {
  // Core Catalog / Admin-managed state
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [agents, setAgents] = useState<AgentProfile[]>(INITIAL_AGENTS);
  const [reservations, setReservations] = useState<ReservationRecord[]>(INITIAL_RESERVATIONS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [inquiries, setInquiries] = useState<InquiryLead[]>(INITIAL_INQUIRIES);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>(INITIAL_MANAGED_USERS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);

  // Navigation / Browsing UI state
  const [activeSection, setActiveSection] = useState<"catalog" | "subdivisions">("catalog");
  const [selectedSubdivision, setSelectedSubdivision] = useState<Subdivision | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showMapView, setShowMapView] = useState(false);
  const [hoveredPropertyId, setHoveredPropertyId] = useState<number | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [mapFocus, setMapFocus] = useState<{ x: number; y: number } | null>(null);

  // Modals
  const [transactionStep, setTransactionStep] = useState<TransactionStep | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<
    "favorites" | "compare" | "searches" | "tours" | null
  >(null);

  // User Hub state
  const [favoriteIds, setFavoriteIds] = useState<number[]>([1, 3]);
  const [compareIds, setCompareIds] = useState<number[]>([1, 3]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [scheduledTours, setScheduledTours] = useState<ScheduledTour[]>([]);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const pushAudit = (action?: string, target?: string) => {
    if (!action || !target) return;
    setAuditLog((prev) => [
      {
        id: "AUD-" + Date.now(),
        actor: "Admin",
        action,
        target,
        timestamp: new Date().toLocaleString("en-PH", { hour12: false }),
      },
      ...prev,
    ]);
  };

  useEffect(() => {
    try {
      const adminRaw = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (adminRaw) {
        const adm = JSON.parse(adminRaw);
        if (Array.isArray(adm.properties)) setProperties(adm.properties);
        if (Array.isArray(adm.subdivisions)) setSubdivisions(adm.subdivisions);
        if (Array.isArray(adm.agents)) setAgents(adm.agents);
        if (Array.isArray(adm.reservations)) setReservations(adm.reservations);
        if (Array.isArray(adm.payments)) setPayments(adm.payments);
        if (Array.isArray(adm.inquiries)) setInquiries(adm.inquiries);
        if (Array.isArray(adm.reviews)) setReviews(adm.reviews);
        if (Array.isArray(adm.users)) setManagedUsers(adm.users);
        if (adm.settings) setSiteSettings(adm.settings);
        if (Array.isArray(adm.auditLog)) setAuditLog(adm.auditLog);
      }
      const raw = localStorage.getItem("gaje_negros_state_v1");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      // The signed-in customer now comes from the Supabase session (below),
      // not from old saved local data.
      if (Array.isArray(parsed.favoriteIds)) setFavoriteIds(parsed.favoriteIds);
      if (Array.isArray(parsed.compareIds)) setCompareIds(parsed.compareIds);
      if (Array.isArray(parsed.savedSearches)) setSavedSearches(parsed.savedSearches);
      if (Array.isArray(parsed.scheduledTours)) setScheduledTours(parsed.scheduledTours);
      if (Array.isArray(parsed.messages)) setMessages(parsed.messages);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getSession().then((session) => {
      if (cancelled) return;
      setUser(
        session
          ? {
              id: session.user.id,
              name:
                session.user.full_name ||
                session.user.email.split("@")[0],
              email: session.user.email,
              phone: session.user.phone || "",
            }
          : null
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // When a customer signs in (or the page reloads while signed in), load their
  // saved homes, saved searches and tours from Supabase.
  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const [favs, searches, tours] = await Promise.all([
        loadFavorites(userId),
        loadSavedSearches(userId),
        loadTours(userId),
      ]);
      if (cancelled) return;
      if (favs) setFavoriteIds(favs);
      if (searches) setSavedSearches(searches);
      if (tours) setScheduledTours(tours);
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "gaje_negros_state_v1",
        JSON.stringify({
          user,
          favoriteIds,
          compareIds,
          savedSearches,
          scheduledTours,
          messages,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [user, favoriteIds, compareIds, savedSearches, scheduledTours, messages]);

  const updateFilters = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFilters((prev) => ({ ...DEFAULT_FILTERS, mode: prev.mode }));
    setMapFocus(null);
  };

  const filteredProperties = useMemo(() => {
    const q = filters.searchQuery.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (p.mode !== filters.mode) return false;
      if (filters.subdivisionId && p.subdivisionId !== filters.subdivisionId) {
        return false;
      }
      if (q) {
        const haystack = [
          p.title,
          p.address,
          p.barangay,
          p.city,
          p.zip,
          p.schoolDistrict,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.minPrice !== null && p.price < filters.minPrice) return false;
      if (filters.maxPrice !== null && p.price > filters.maxPrice) return false;
      if (filters.minBeds !== null && p.beds < filters.minBeds) return false;
      if (filters.minBaths !== null && p.baths < filters.minBaths) return false;
      if (
        filters.propertyTypes.length > 0 &&
        !filters.propertyTypes.includes(p.type)
      ) {
        return false;
      }
      if (filters.minFloorSqm !== null && p.floorSqm < filters.minFloorSqm) {
        return false;
      }
      if (filters.maxFloorSqm !== null && p.floorSqm > filters.maxFloorSqm) {
        return false;
      }
      if (filters.minLotSqm !== null && p.lotSqm < filters.minLotSqm) {
        return false;
      }
      if (
        filters.amenities.length > 0 &&
        !filters.amenities.every((a) => p.amenities.includes(a))
      ) {
        return false;
      }
      if (filters.listingAge === "today" && p.daysOnMarket > 1) return false;
      if (filters.listingAge === "7days" && p.daysOnMarket > 7) return false;
      if (filters.listingAge === "30days" && p.daysOnMarket > 30) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return a.daysOnMarket - b.daysOnMarket;
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "sqft-desc":
          return b.floorSqft - a.floorSqft;
        case "recommended":
        default:
          return b.recommendedScore - a.recommendedScore;
      }
    });
  }, [properties, filters, sortBy]);

  const toggleFavorite = (id: number) => {
    const exists = favoriteIds.includes(id);
    notify(exists ? "Removed from Saved Homes" : "Saved to Favorites");
    setFavoriteIds(exists ? favoriteIds.filter((x) => x !== id) : [...favoriteIds, id]);
    if (user?.id) {
      void (exists ? removeFavorite(user.id, id) : addFavorite(user.id, id));
    }
  };

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 4) {
        notify("You can compare up to 4 properties at once.");
        return prev;
      }
      notify("Added to Comparison Table");
      return [...prev, id];
    });
  };

  const handleSaveSearch = (
    name: string,
    frequency: AlertFrequency,
    channel: "email" | "browser"
  ) => {
    const item: SavedSearch = {
      id: "srch-" + Date.now(),
      name,
      filters: { ...filters },
      frequency,
      channel,
      createdAt: new Date().toLocaleDateString("en-PH"),
    };
    setSavedSearches((prev) => [item, ...prev]);
    if (user?.id) void saveSearchRow(user.id, item);
    notify(`Saved "${name}" (${frequency} ${channel} alerts)`);
  };

  const handleScheduleTour = (
    property: Property,
    tourType: "In-Person" | "Video",
    date: string,
    timeSlot: string
  ) => {
    const tour: ScheduledTour = {
      id: "tour-" + Date.now(),
      propertyId: property.id,
      propertyTitle: property.title,
      propertyAddress: `${property.address}, ${property.barangay}, ${property.city}`,
      tourType,
      date,
      timeSlot,
      status: "Confirmed",
      agentName: property.agent.name,
    };
    setScheduledTours((prev) => [tour, ...prev]);
    if (user?.id) void saveTourRow(user.id, tour);
    notify(`${tourType} tour scheduled for ${date} at ${timeSlot}`);
  };

  const handleSendMessage = (
    property: Property,
    name: string,
    email: string,
    phone: string,
    text: string
  ) => {
    const userMsg: AgentMessage = {
      id: "msg-" + Date.now(),
      propertyId: property.id,
      propertyTitle: property.title,
      agentName: property.agent.name,
      sender: "user",
      text,
      timestamp: "Just now",
    };
    const autoReply: AgentMessage = {
      id: "msg-" + (Date.now() + 1),
      propertyId: property.id,
      propertyTitle: property.title,
      agentName: property.agent.name,
      sender: "agent",
      text: `Thank you for reaching out about ${property.title}! I'm available today to answer questions or arrange a viewing in ${property.city}.`,
      timestamp: "Just now",
    };
    setMessages((prev) => [...prev, userMsg, autoReply]);
    const inquiryId = "INQ-" + Date.now();
    void insertRow("inquiries", {
      id: inquiryId,
      property_id: property.id,
      property_title: property.title,
      name,
      email,
      phone,
      message: text,
      pipeline: "New",
      notes: "",
      user_id: user?.id ?? null,
    });
    setInquiries((prev) => [
      {
        id: inquiryId,
        propertyId: property.id,
        propertyTitle: property.title,
        name,
        email,
        phone,
        message: text,
        pipeline: "New",
        notes: "",
        createdAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    notify(`Message sent to ${property.agent.name}`);
  };

  const handleChatReply = (propertyId: number, text: string) => {
    const prop = properties.find((p) => p.id === propertyId) ?? properties[0];
    setMessages((prev) => [
      ...prev,
      {
        id: "msg-" + Date.now(),
        propertyId: prop.id,
        propertyTitle: prop.title,
        agentName: prop.agent.name,
        sender: "user",
        text,
        timestamp: "Just now",
      },
    ]);
  };

  const openDashboardWithAuthCheck = (
    tab: "favorites" | "compare" | "searches" | "tours"
  ) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setDashboardTab(tab);
  };

  const handleViewPropertyOnMap = (p: Property) => {
    setActiveSection("catalog");
    setMapFocus({ x: p.mapX, y: p.mapY });
    setHoveredPropertyId(p.id);
    setShowMapView(true);
  };

  const assignedAgentForSelected = selectedProperty
    ? agents.find((a) => a.id === selectedProperty.agentId)
    : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-beige-50">
      <TopNav
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
        onSelectMapFocus={(focus) => setMapFocus(focus)}
        onSaveSearch={handleSaveSearch}
        user={user}
        favoritesCount={favoriteIds.length}
        toursCount={scheduledTours.length}
        messagesCount={messages.length}
        onOpenAuth={() => setShowAuthModal(true)}
        onSignOut={() => {
          void signOutSupabase();
          setUser(null);
          setFavoriteIds([]);
          setSavedSearches([]);
          setScheduledTours([]);
          setMessages([]);
          notify("Signed out");
        }}
        onOpenDashboard={openDashboardWithAuthCheck}
        activeSection={activeSection}
        onChangeSection={(sec) => {
          setActiveSection(sec);
          if (sec === "catalog") setSelectedSubdivision(null);
        }}
      />

      <main className="no-print mx-auto flex w-full max-w-[1600px] flex-1 flex-col">
        {activeSection === "subdivisions" ? (
          <SubdivisionsSection
            subdivisions={subdivisions}
            properties={properties}
            selectedSubdivision={selectedSubdivision}
            onSelectSubdivision={setSelectedSubdivision}
            onSelectProperty={(p) => setSelectedProperty(p)}
          />
        ) : (
          <>
            {/* Compact Hero Showcase Banner */}
            {!showMapView && (
              <div className="relative overflow-hidden border-b border-gray-200 bg-green-900">
                <img
                  src="https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1600&q=80"
                  alt="Negros Occidental luxury home"
                  className="h-44 w-full object-cover opacity-35 sm:h-52"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-green-950/90 via-green-900/75 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-center px-5 py-4 sm:px-8">
                  <div className="max-w-2xl">
                    <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-green-200 backdrop-blur">
                      Negros Occidental · {properties.length} Properties
                    </span>
                    <h2 className="mt-1.5 font-serif text-3xl text-white sm:text-4xl">
                      {siteSettings.heroTitle}
                    </h2>
                    <p className="mt-1 text-xs text-green-100 sm:text-sm">
                      {siteSettings.heroSubtitle}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    {(["House", "Condo", "Townhouse", "Lot/Land"] as const).map((cat) => {
                      const active = filters.propertyTypes.includes(cat);
                      const count = properties.filter(
                        (p) => p.mode === filters.mode && p.type === cat
                      ).length;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() =>
                            updateFilters({
                              propertyTypes: active ? [] : [cat],
                            })
                          }
                          className={`rounded-full px-3 py-1 transition ${
                            active
                              ? "bg-white text-green-900 shadow-sm"
                              : "bg-white/15 text-white hover:bg-white/25"
                          }`}
                        >
                          {cat === "Lot/Land" ? "Lots & Land" : `${cat}s`} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3.5 sm:px-6">
              <div>
                <h1 className="font-serif text-2xl text-gray-900">
                  Negros Occidental{" "}
                  {filters.mode === "buy"
                    ? "Homes for Sale"
                    : filters.mode === "rent"
                    ? "Rentals"
                    : "Recently Sold Homes"}
                </h1>
                <p className="text-xs text-gray-500">
                  Showing <strong>{filteredProperties.length}</strong>{" "}
                  {filteredProperties.length === 1 ? "property" : "properties"}
                  {filters.searchQuery ? ` matching "${filters.searchQuery}"` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={filters.subdivisionId ?? ""}
                  onChange={(e) =>
                    updateFilters({
                      subdivisionId: e.target.value || null,
                    })
                  }
                  className="rounded-xl border border-gray-300 bg-white px-2.5 py-1.5 font-medium text-gray-800"
                  aria-label="Filter by subdivision"
                >
                  <option value="">All Subdivisions &amp; Standalone</option>
                  {subdivisions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city.replace(" City", "")})
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-xl border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-800"
                  aria-label="Sort listings"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="sqft-desc">Square Feet</option>
                </select>

                {!showMapView && (
                  <div className="inline-flex rounded-xl border border-gray-300 bg-beige-50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      className={`rounded-lg px-2.5 py-1 font-semibold ${
                        viewMode === "grid"
                          ? "bg-green-800 text-white"
                          : "text-gray-600"
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className={`rounded-lg px-2.5 py-1 font-semibold ${
                        viewMode === "list"
                          ? "bg-green-800 text-white"
                          : "text-gray-600"
                      }`}
                    >
                      List
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowMapView((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 font-semibold transition ${
                    showMapView
                      ? "border-green-800 bg-green-800 text-white shadow-xs"
                      : "border-green-800/30 bg-green-100 text-green-900 hover:bg-green-800 hover:text-white"
                  }`}
                >
                  <Icon.Map className="h-3.5 w-3.5" />
                  <span>{showMapView ? "Back to Catalog" : "View on Map"}</span>
                </button>
              </div>
            </div>

            {showMapView ? (
              <section className="h-[calc(100vh-195px)] min-h-[520px] w-full border-b border-gray-200">
                <NegrosMap
                  properties={filteredProperties}
                  hoveredPropertyId={hoveredPropertyId}
                  selectedPropertyId={selectedProperty?.id ?? null}
                  onHoverProperty={setHoveredPropertyId}
                  onSelectProperty={(p) => setSelectedProperty(p)}
                  focusPoint={mapFocus}
                />
              </section>
            ) : (
              <section className="flex-1 p-4 sm:p-6">
                {filteredProperties.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
                    <p className="text-sm font-semibold text-gray-800">
                      No Negros Occidental listings match your current filters.
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Try clearing your search query or expanding your price/bedroom range.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 rounded-xl bg-green-800 px-4 py-2 text-xs font-semibold text-white hover:bg-green-900"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div
                    className={
                      viewMode === "grid"
                        ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                        : "mx-auto flex max-w-4xl flex-col gap-4"
                    }
                  >
                    {filteredProperties.map((p) => (
                      <PropertyCard
                        key={p.id}
                        property={p}
                        viewMode={viewMode}
                        isFavorite={favoriteIds.includes(p.id)}
                        isCompared={compareIds.includes(p.id)}
                        isHovered={hoveredPropertyId === p.id}
                        onToggleFavorite={toggleFavorite}
                        onToggleCompare={toggleCompare}
                        onHover={setHoveredPropertyId}
                        onSelect={setSelectedProperty}
                        onViewOnMap={handleViewPropertyOnMap}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {compareIds.length >= 2 && (
              <div className="sticky bottom-0 z-30 flex items-center justify-between border-t border-green-800/20 bg-green-100/95 px-6 py-3 text-xs backdrop-blur">
                <span className="font-semibold text-green-900">
                  {compareIds.length} properties selected for comparison
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    className="rounded-lg px-2.5 py-1 font-medium text-gray-700 hover:bg-white/60"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => openDashboardWithAuthCheck("compare")}
                    className="rounded-xl bg-green-800 px-3.5 py-1.5 font-semibold text-white hover:bg-green-900"
                  >
                    Open Comparison Table
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          assignedAgent={assignedAgentForSelected}
          isFavorite={favoriteIds.includes(selectedProperty.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setSelectedProperty(null)}
          onScheduleTour={handleScheduleTour}
          onSendMessage={handleSendMessage}
        />
      )}

      {selectedProperty && transactionStep && (
        <TransactionFlowModal
          property={selectedProperty}
          initialStep={transactionStep}
          settings={siteSettings}
          onClose={() => setTransactionStep(null)}
          onConfirmReservation={(record) => {
            const nextRes = [record, ...reservations];
            const nextProps = properties.map((item) =>
              item.id === record.propertyId
                ? { ...item, availabilityStatus: "Reserved" as const }
                : item
            );
            setReservations(nextRes);
            setProperties(nextProps);
            pushAudit("Confirmed Reservation", record.propertyTitle);
            // Save to Supabase: this customer + whether it is a rent or a buy
            void insertRow("reservations", {
              id: record.id,
              property_id: record.propertyId,
              property_title: record.propertyTitle,
              property_price: record.propertyPrice,
              reservation_fee: record.reservationFee,
              reservation_date: record.date,
              customer_name: record.customerName,
              customer_email: record.customerEmail,
              customer_phone: record.customerPhone,
              status: record.status,
              user_id: user?.id ?? null,
              transaction_type: selectedProperty.mode === "rent" ? "rent" : "buy",
            });
            try {
              const adm = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "{}");
              localStorage.setItem(
                ADMIN_STORAGE_KEY,
                JSON.stringify({ ...adm, reservations: nextRes, properties: nextProps })
              );
            } catch {}
            notify("Reservation Successful! Your property has been reserved.");
          }}
          onConfirmPayment={(record) => {
            const nextPay = [record, ...payments];
            setPayments(nextPay);
            pushAudit("Recorded Payment", `${record.refNumber} (${record.propertyTitle})`);
            const latestRes = reservations.find(
              (r) => r.propertyId === record.propertyId
            );
            void insertPaymentToSupabase({
              reservation_id: latestRes?.id ?? null,
              property_id: record.propertyId,
              property_title: record.propertyTitle,
              user_id: user?.id ?? null,
              transaction_type: selectedProperty.mode === "rent" ? "rent" : "buy",
              property_price: selectedProperty.price,
              reservation_fee: 50000,
              down_payment: 0,
              amount_paid: record.amountPaid,
              remaining_balance: record.remainingBalance,
              payment_type: record.paymentType,
              payment_method: record.method,
              payment_schedule: "",
              reference_number: record.refNumber,
              status: "Confirmed",
              interest_rate: siteSettings.defaultInterestRate,
              loan_term_years: siteSettings.defaultLoanTermYears,
              estimated_monthly_payment: 0,
            });
            try {
              const adm = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || "{}");
              localStorage.setItem(
                ADMIN_STORAGE_KEY,
                JSON.stringify({ ...adm, payments: nextPay })
              );
            } catch {}
            notify("Payment Successful!");
          }}
        />
      )}

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSignIn={(u) => {
            setUser(u);
            notify(`Welcome, ${u.name}`);
          }}
        />
      )}

      {user && dashboardTab && (
        <UserDashboardModal
          initialTab={dashboardTab}
          user={user}
          allProperties={properties}
          favoriteIds={favoriteIds}
          compareIds={compareIds}
          savedSearches={savedSearches}
          scheduledTours={scheduledTours}
          messages={messages}
          onClose={() => setDashboardTab(null)}
          onSelectProperty={(p) => setSelectedProperty(p)}
          onToggleFavorite={toggleFavorite}
          onToggleCompare={toggleCompare}
          onApplySavedSearch={(s) => {
            setActiveSection("catalog");
            setFilters(s.filters);
            notify(`Applied saved search "${s.name}"`);
          }}
          onUpdateSearchFrequency={(id, freq) => {
            setSavedSearches((prev) =>
              prev.map((s) => (s.id === id ? { ...s, frequency: freq } : s))
            );
            if (user?.id) void updateSearchFrequency(id, freq);
            notify(`Updated alert frequency to ${freq}`);
          }}
          onDeleteSavedSearch={(id) => {
            setSavedSearches((prev) => prev.filter((s) => s.id !== id));
            if (user?.id) void deleteSearchRow(id);
          }}
          onSendChatReply={handleChatReply}
        />
      )}

      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
