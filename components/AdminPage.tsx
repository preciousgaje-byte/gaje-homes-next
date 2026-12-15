"use client";

import React, { useEffect, useState } from "react";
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
import { peso } from "@/data/negros-properties";
import {
  AgentProfile,
  AuditLogEntry,
  AvailabilityStatus,
  InquiryLead,
  ManagedUser,
  PaymentRecord,
  Property,
  PropertyType,
  ReservationRecord,
  ReviewItem,
  SiteSettings,
  Subdivision,
} from "@/types/real-estate";
import {
  ADMIN_AUTH_KEY,
  ADMIN_STORAGE_KEY,
} from "@/lib/storage-keys";
import { Icon } from "./Icons";
import { isSupabaseConfigured } from "@/lib/supabase-client";
import { getSession, signInWithEmail, signOutSupabase } from "@/lib/supabase-auth";
import {
  isAdminUser,
  loadAdminData,
  setInquiryNotes,
  setInquiryPipeline,
  setPaymentStatus,
  setUserStatus,
} from "@/lib/supabase-admin";

type AdminTab =
  | "overview"
  | "properties"
  | "subdivisions"
  | "agents"
  | "inquiries"
  | "users"
  | "settings";

export default function AdminPage() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  const [tab, setTab] = useState<AdminTab>("overview");
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [subdivisions, setSubdivisions] = useState<Subdivision[]>(INITIAL_SUBDIVISIONS);
  const [agents, setAgents] = useState<AgentProfile[]>(INITIAL_AGENTS);
  const [reservations, setReservations] = useState<ReservationRecord[]>(INITIAL_RESERVATIONS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [inquiries, setInquiries] = useState<InquiryLead[]>(INITIAL_INQUIRIES);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [users, setUsers] = useState<ManagedUser[]>(INITIAL_MANAGED_USERS);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);
  const [hydrated, setHydrated] = useState(false);

  // Filters & Add forms
  const [propQuery, setPropQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AvailabilityStatus>("ALL");
  const [showAddProp, setShowAddProp] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCity, setNewCity] = useState("Bacolod City");
  const [newBarangay, setNewBarangay] = useState("Mandalagan");
  const [newPrice, setNewPrice] = useState(7500000);
  const [newType, setNewType] = useState<PropertyType>("House");
  const [newLat, setNewLat] = useState(10.691);
  const [newLng, setNewLng] = useState(122.962);
  const [newSubId, setNewSubId] = useState("");
  const [newAgentId, setNewAgentId] = useState("agent-marisol");

  const [showAddSub, setShowAddSub] = useState(false);
  const [subName, setSubName] = useState("");
  const [subCity, setSubCity] = useState("Bacolod City");
  const [subBrgy, setSubBrgy] = useState("Mandalagan");
  const [subDev, setSubDev] = useState("");
  const [subLat, setSubLat] = useState(10.69);
  const [subLng, setSubLng] = useState(122.96);

  const [showAddAgent, setShowAddAgent] = useState(false);
  const [agName, setAgName] = useState("");
  const [agRole, setAgRole] = useState("Property Advisor");
  const [agPhone, setAgPhone] = useState("+63 917 555 0000");
  const [agEmail, setAgEmail] = useState("");
  const [agLicense, setAgLicense] = useState("PRC REB #0035000");

  useEffect(() => {
    try {
      // With Supabase on, access comes from a real admin session (checked below)
      if (
        !isSupabaseConfigured() &&
        localStorage.getItem(ADMIN_AUTH_KEY) === "true"
      ) {
        setIsAuthed(true);
      }
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.properties)) setProperties(parsed.properties);
        if (Array.isArray(parsed.subdivisions)) setSubdivisions(parsed.subdivisions);
        if (Array.isArray(parsed.agents)) setAgents(parsed.agents);
        if (Array.isArray(parsed.reservations)) setReservations(parsed.reservations);
        if (Array.isArray(parsed.payments)) setPayments(parsed.payments);
        if (Array.isArray(parsed.inquiries)) setInquiries(parsed.inquiries);
        if (Array.isArray(parsed.reviews)) setReviews(parsed.reviews);
        if (Array.isArray(parsed.users)) setUsers(parsed.users);
        if (parsed.settings) setSettings(parsed.settings);
        if (Array.isArray(parsed.auditLog)) setAuditLog(parsed.auditLog);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        ADMIN_STORAGE_KEY,
        JSON.stringify({
          properties,
          subdivisions,
          agents,
          reservations,
          payments,
          inquiries,
          reviews,
          users,
          settings,
          auditLog,
        })
      );
    } catch {
      // ignore
    }
  }, [
    hydrated,
    properties,
    subdivisions,
    agents,
    reservations,
    payments,
    inquiries,
    reviews,
    users,
    settings,
    auditLog,
  ]);

  const pushAudit = (action: string, target: string) => {
    setAuditLog((prev) => [
      {
        id: "AUD-" + Date.now(),
        actor: adminEmail,
        action,
        target,
        timestamp: new Date().toLocaleString("en-PH", { hour12: false }),
      },
      ...prev,
    ]);
  };

  // Reload customers, reservations, payments and inquiries from Supabase
  const refreshFromSupabase = async () => {
    if (!isSupabaseConfigured()) return;
    setSyncing(true);
    const r = await loadAdminData();
    setSyncing(false);
    if (!r.ok) {
      setSyncMsg(r.error);
      return;
    }
    setReservations(r.data.reservations);
    setPayments(r.data.payments);
    setInquiries(r.data.inquiries);
    setUsers(r.data.users);
    setSyncMsg(`Synced with Supabase at ${new Date().toLocaleTimeString("en-PH")}`);
  };

  // Restore an existing admin session after a page refresh
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    (async () => {
      const session = await getSession();
      if (!session || cancelled) return;
      if (await isAdminUser(session.user.id)) {
        if (!cancelled) {
          setAdminEmail(session.user.email);
          setIsAuthed(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load live data once signed in, then keep it fresh every 30 seconds
  useEffect(() => {
    if (!isAuthed || !isSupabaseConfigured()) return;
    void refreshFromSupabase();
    const timer = setInterval(() => void refreshFromSupabase(), 30000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthed]);

  const handleLogin = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setAuthError("Please enter your administrator email and password.");
      return;
    }
    setAuthError("");

    if (!isSupabaseConfigured()) {
      setIsAuthed(true);
      try {
        localStorage.setItem(ADMIN_AUTH_KEY, "true");
      } catch {
        // ignore
      }
      return;
    }

    setLoggingIn(true);
    const r = await signInWithEmail(adminEmail.trim().toLowerCase(), adminPassword);
    if (!r.ok || !r.session) {
      setLoggingIn(false);
      setAuthError(r.ok ? "Please confirm your email first." : r.error);
      return;
    }
    const allowed = await isAdminUser(r.session.user.id);
    setLoggingIn(false);
    if (!allowed) {
      await signOutSupabase();
      setAuthError(
        "This account is not an administrator. Add it to the admins table in Supabase (see supabase/admin.sql)."
      );
      return;
    }
    setAdminPassword("");
    setIsAuthed(true);
  };

  const handleSignOut = () => {
    void signOutSupabase();
    setIsAuthed(false);
    try {
      localStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
  };

  if (!isAuthed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-beige-50 p-4">
        <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-7 shadow-xl">
          <div className="mb-5 flex items-center gap-3">
            <Icon.Logo className="h-9 w-9" />
            <div>
              <h1 className="font-serif text-2xl text-green-900">
                Gaje Homes Admin
              </h1>
              <p className="text-xs text-gray-500">
                Separate Administrator Portal · Negros Occidental
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="mb-1 block font-semibold text-gray-700">
                Admin Email
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-gray-700">
                Password
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            {authError && (
              <p className="text-xs font-medium text-red-600">{authError}</p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-green-800 py-2.5 text-sm font-semibold text-white hover:bg-green-900 transition disabled:opacity-60"
            >
              {loggingIn ? "Signing in…" : "Sign In to Admin Dashboard"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 text-xs text-gray-500">
            <span>Administrators only</span>
            <a href="/" className="font-semibold text-green-800 hover:underline">
              Customer Storefront →
            </a>
          </div>
        </div>
      </div>
    );
  }

  const activeListingsCount = properties.filter(
    (p) => (p.availabilityStatus ?? "Available") === "Available"
  ).length;
  const soldOrRentedCount = properties.filter(
    (p) => p.availabilityStatus === "Sold" || p.availabilityStatus === "Rented"
  ).length;
  const pendingInquiriesCount = inquiries.filter(
    (i) => i.pipeline === "New" || i.pipeline === "Contacted" || i.pipeline === "Scheduled"
  ).length;

  const filteredProps = properties.filter((p) => {
    const st = p.availabilityStatus ?? "Available";
    if (statusFilter !== "ALL" && st !== statusFilter) return false;
    const q = propQuery.trim().toLowerCase();
    if (
      q &&
      !`${p.title} ${p.city} ${p.barangay} ${p.agent.name}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  const topViewed = [...properties]
    .sort((a, b) => (b.views ?? 100) - (a.views ?? 100))
    .slice(0, 5);

  const handleAddProperty = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const agentObj = agents.find((a) => a.id === newAgentId) ?? agents[0];
    const nextProp: Property = {
      ...properties[0],
      id: Date.now(),
      title: newTitle.trim() || "New Negros Occidental Listing",
      city: newCity,
      barangay: newBarangay,
      address: `${newBarangay} Main Rd`,
      price: newPrice,
      type: newType,
      mode: "buy",
      availabilityStatus: "Available",
      featured: false,
      subdivisionId: newSubId || undefined,
      agentId: agentObj.id,
      agent: {
        name: agentObj.name,
        role: agentObj.role,
        phone: agentObj.phone,
        email: agentObj.email,
        license: agentObj.license,
      },
      lat: newLat,
      lng: newLng,
      mapX: 430,
      mapY: 390,
      badges: ["New"],
      daysOnMarket: 1,
      views: 1,
    };
    setProperties([nextProp, ...properties]);
    pushAudit("Added Property", nextProp.title);
    setNewTitle("");
    setShowAddProp(false);
  };

  const handleAddSubdivision = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextSub: Subdivision = {
      id: "sub-" + Date.now(),
      name: subName.trim() || "New Subdivision",
      city: subCity,
      barangay: subBrgy,
      developer: subDev.trim() || "Negros Developments Inc.",
      description: `Master-planned residential community in ${subBrgy}, ${subCity}, Negros Occidental.`,
      amenities: ["Clubhouse", "Pool", "24/7 Security"],
      bannerImage:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      lat: subLat,
      lng: subLng,
      mapX: 435,
      mapY: 385,
    };
    setSubdivisions([nextSub, ...subdivisions]);
    pushAudit("Created Subdivision", nextSub.name);
    setSubName("");
    setShowAddSub(false);
  };

  const handleAddAgent = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextAgent: AgentProfile = {
      id: "agent-" + Date.now(),
      name: agName.trim() || "New Agent",
      role: agRole,
      photo:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
      bio: "Licensed Negros Occidental real estate specialist.",
      phone: agPhone,
      email: agEmail || "agent@gajehomes.ph",
      license: agLicense,
      socialLinks: {},
      status: "Active",
    };
    setAgents([nextAgent, ...agents]);
    pushAudit("Added Agent", nextAgent.name);
    setAgName("");
    setShowAddAgent(false);
  };

  const handleReassignAgent = (property: Property, agentId: string) => {
    const ag = agents.find((a) => a.id === agentId);
    if (!ag) return;
    setProperties(
      properties.map((item) =>
        item.id === property.id
          ? {
              ...item,
              agentId: ag.id,
              agent: {
                name: ag.name,
                role: ag.role,
                phone: ag.phone,
                email: ag.email,
                license: ag.license,
              },
            }
          : item
      )
    );
    pushAudit("Reassigned Agent", `${property.title} -> ${ag.name}`);
  };

  const navItems: { id: AdminTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "properties", label: `Properties (${properties.length})` },
    { id: "subdivisions", label: `Subdivisions (${subdivisions.length})` },
    { id: "agents", label: `Agents (${agents.length})` },
    { id: "inquiries", label: `Inquiries & Payments (${inquiries.length + reservations.length + payments.length})` },
    { id: "users", label: `Users & Reviews (${users.length}/${reviews.length})` },
    { id: "settings", label: "Site Settings & Audit" },
  ];

  return (
    <div className="flex min-h-screen bg-beige-50">
      {/* Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-gray-200 bg-green-900 text-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <Icon.Logo className="h-8 w-8" />
          <div>
            <div className="font-serif text-xl leading-tight">Gaje Homes</div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-green-300">
              Admin Portal
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3 text-xs font-semibold">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${
                tab === item.id
                  ? "bg-white text-green-900 shadow-xs"
                  : "text-green-100 hover:bg-white/10"
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs space-y-2">
          {isSupabaseConfigured() && (
            <div className="rounded-xl bg-white/10 p-2.5 text-[11px] text-green-100">
              <div className="mb-1.5 leading-snug">{syncMsg || "Connecting to Supabase…"}</div>
              <button
                type="button"
                onClick={() => void refreshFromSupabase()}
                disabled={syncing}
                className="w-full rounded-lg bg-white px-2 py-1.5 font-semibold text-green-900 disabled:opacity-60"
              >
                {syncing ? "Refreshing…" : "Refresh data"}
              </button>
            </div>
          )}
          <a
            href="/"
            className="block w-full rounded-xl bg-white/10 px-3 py-2 text-center font-semibold text-white hover:bg-white/20"
          >
            View Customer Site →
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full rounded-xl border border-white/20 px-3 py-2 font-semibold text-green-100 hover:bg-white/10"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-5 py-3.5">
          <div>
            <h1 className="font-serif text-2xl text-gray-900">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-xs text-gray-500">
              Negros Occidental Administration · Signed in as {adminEmail}
            </p>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value as AdminTab)}
              className="rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-semibold"
            >
              {navItems.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6 space-y-6">
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Active Listings", val: activeListingsCount, sub: "Available in Negros Occ." },
                  { label: "Pending Inquiries & Tours", val: pendingInquiriesCount, sub: "Awaiting follow-up" },
                  { label: "Sold / Rented This Month", val: soldOrRentedCount, sub: "Closed transactions" },
                  { label: "Registered Users", val: users.length, sub: "Buyer & renter accounts" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs"
                  >
                    <div className="text-xs font-semibold text-gray-500">{kpi.label}</div>
                    <div className="mt-1 text-3xl font-bold text-green-900">{kpi.val}</div>
                    <div className="text-[11px] text-gray-400">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-gray-900">
                    Monthly Inquiry Trends &amp; Transaction Volume
                  </h3>
                  <div className="mt-4 flex h-44 items-end gap-3 px-2">
                    {[
                      { m: "Jul", inq: 38, tx: 12 },
                      { m: "Aug", inq: 46, tx: 15 },
                      { m: "Sep", inq: 54, tx: 18 },
                      { m: "Oct", inq: 62, tx: 22 },
                      { m: "Nov", inq: 74, tx: 27 },
                      { m: "Dec", inq: 88, tx: 31 },
                    ].map((d) => (
                      <div key={d.m} className="flex flex-1 flex-col items-center gap-1">
                        <div className="flex w-full items-end justify-center gap-1 h-32">
                          <div className="w-3 rounded-t-md bg-green-800" style={{ height: `${d.inq}%` }} />
                          <div className="w-3 rounded-t-md bg-amber-500" style={{ height: `${d.tx * 2}%` }} />
                        </div>
                        <span className="text-[10px] font-semibold text-gray-500">{d.m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-gray-900">Most-Viewed Properties</h3>
                  <div className="mt-3 space-y-2.5 text-xs">
                    {topViewed.map((p) => (
                      <div key={p.id} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="truncate font-semibold text-gray-800">{p.title}</span>
                          <span className="text-gray-500">{p.views ?? 0} views</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-gray-100">
                          <div
                            className="h-2 rounded-full bg-green-700"
                            style={{ width: `${Math.min(100, ((p.views ?? 100) / 1300) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <h3 className="text-sm font-bold text-gray-900">Recent Activity Feed</h3>
                <div className="mt-3 divide-y divide-gray-100 text-xs">
                  {auditLog.slice(0, 6).map((a) => (
                    <div key={a.id} className="flex justify-between py-2">
                      <span>
                        <strong className="text-green-900">{a.action}:</strong> {a.target}
                      </span>
                      <span className="text-gray-400">{a.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "properties" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="Search title, city, agent..."
                    value={propQuery}
                    onChange={(e) => setPropQuery(e.target.value)}
                    className="rounded-xl border border-gray-300 bg-white px-3 py-1.5"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as "ALL" | AvailabilityStatus)}
                    className="rounded-xl border border-gray-300 bg-white px-2.5 py-1.5"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                    <option value="Rented">Rented</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddProp((v) => !v)}
                  className="rounded-xl bg-green-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-900"
                >
                  {showAddProp ? "Cancel" : "+ Add Property"}
                </button>
              </div>

              {showAddProp && (
                <form
                  onSubmit={handleAddProperty}
                  className="grid gap-3 rounded-2xl border border-green-800/30 bg-white p-4 text-xs sm:grid-cols-4"
                >
                  <input required placeholder="Property Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5 sm:col-span-2" />
                  <input type="number" placeholder="Price (PHP)" value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <select value={newType} onChange={(e) => setNewType(e.target.value as PropertyType)} className="rounded-lg border border-gray-300 px-2.5 py-1.5">
                    <option>House</option><option>Condo</option><option>Townhouse</option><option>Lot/Land</option>
                  </select>
                  <input placeholder="City" value={newCity} onChange={(e) => setNewCity(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="Barangay" value={newBarangay} onChange={(e) => setNewBarangay(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <select value={newSubId} onChange={(e) => setNewSubId(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5">
                    <option value="">Standalone (No Subdivision)</option>
                    {subdivisions.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
                  </select>
                  <select value={newAgentId} onChange={(e) => setNewAgentId(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5">
                    {agents.map((a) => (<option key={a.id} value={a.id}>Agent: {a.name}</option>))}
                  </select>
                  <input type="number" step="0.0001" placeholder="GPS Latitude" value={newLat} onChange={(e) => setNewLat(Number(e.target.value))} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input type="number" step="0.0001" placeholder="GPS Longitude" value={newLng} onChange={(e) => setNewLng(Number(e.target.value))} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <button type="submit" className="rounded-xl bg-green-800 py-1.5 font-semibold text-white sm:col-span-2">Save Property Listing</button>
                </form>
              )}

              <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="border-b border-gray-200 bg-beige-50 text-gray-600">
                    <tr>
                      <th className="p-3">Property</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Assigned Agent</th>
                      <th className="p-3">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredProps.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3">
                          <div className="font-bold text-gray-900">
                            {p.title}
                            {p.featured && <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">Featured</span>}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            {p.type} · {p.barangay}, {p.city} · GPS {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                          </div>
                        </td>
                        <td className="p-3 font-semibold text-gray-900">{peso(p.price)}</td>
                        <td className="p-3">
                          <select
                            value={p.availabilityStatus ?? "Available"}
                            onChange={(e) => {
                              const nextSt = e.target.value as AvailabilityStatus;
                              setProperties(properties.map((item) => (item.id === p.id ? { ...item, availabilityStatus: nextSt } : item)));
                              pushAudit("Updated Availability", `${p.title} -> ${nextSt}`);
                            }}
                            className="rounded-lg border border-gray-300 px-2 py-1 text-[11px] font-semibold"
                          >
                            <option>Available</option><option>Reserved</option><option>Sold</option><option>Rented</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <select
                            value={p.agentId ?? agents[0]?.id}
                            onChange={(e) => handleReassignAgent(p, e.target.value)}
                            className="rounded-lg border border-gray-300 px-2 py-1 text-[11px]"
                          >
                            {agents.map((a) => (<option key={a.id} value={a.id}>{a.name}</option>))}
                          </select>
                        </td>
                        <td className="p-3 space-x-1.5 whitespace-nowrap">
                          <button type="button" onClick={() => { setProperties(properties.map((item) => (item.id === p.id ? { ...item, featured: !item.featured } : item))); pushAudit("Toggled Featured", p.title); }} className="rounded-lg border border-gray-300 px-2 py-1 text-[11px] font-medium hover:bg-gray-100">
                            {p.featured ? "Unfeature" : "Feature"}
                          </button>
                          <button type="button" onClick={() => { const dup: Property = { ...p, id: Date.now(), title: `${p.title} (Copy)` }; setProperties([dup, ...properties]); pushAudit("Duplicated Listing", dup.title); }} className="rounded-lg border border-gray-300 px-2 py-1 text-[11px] font-medium hover:bg-gray-100">
                            Duplicate
                          </button>
                          <button type="button" onClick={() => { setProperties(properties.filter((item) => item.id !== p.id)); pushAudit("Archived Property", p.title); }} className="rounded-lg border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "subdivisions" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setShowAddSub((v) => !v)} className="rounded-xl bg-green-800 px-3.5 py-1.5 text-xs font-semibold text-white">
                  {showAddSub ? "Cancel" : "+ Add Subdivision"}
                </button>
              </div>
              {showAddSub && (
                <form onSubmit={handleAddSubdivision} className="grid gap-3 rounded-2xl border border-green-800/30 bg-white p-4 text-xs sm:grid-cols-3">
                  <input required placeholder="Subdivision Name" value={subName} onChange={(e) => setSubName(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="City" value={subCity} onChange={(e) => setSubCity(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="Barangay" value={subBrgy} onChange={(e) => setSubBrgy(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="Developer" value={subDev} onChange={(e) => setSubDev(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input type="number" step="0.0001" placeholder="GPS Lat" value={subLat} onChange={(e) => setSubLat(Number(e.target.value))} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input type="number" step="0.0001" placeholder="GPS Lng" value={subLng} onChange={(e) => setSubLng(Number(e.target.value))} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <button type="submit" className="rounded-xl bg-green-800 py-1.5 font-semibold text-white sm:col-span-3">Create Subdivision Community</button>
                </form>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {subdivisions.map((s) => (
                  <div key={s.id} className="rounded-2xl border border-gray-200 bg-white p-4 text-xs">
                    <div className="text-sm font-bold text-gray-900">{s.name}</div>
                    <div className="text-gray-500">{s.developer} · Brgy. {s.barangay}, {s.city}</div>
                    <div className="mt-1 font-mono text-[10px] text-gray-500">GPS: {s.lat.toFixed(4)}°N, {s.lng.toFixed(4)}°E</div>
                    <div className="mt-2 font-semibold text-green-900">{properties.filter((p) => p.subdivisionId === s.id).length} linked properties</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "agents" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setShowAddAgent((v) => !v)} className="rounded-xl bg-green-800 px-3.5 py-1.5 text-xs font-semibold text-white">
                  {showAddAgent ? "Cancel" : "+ Add Agent"}
                </button>
              </div>
              {showAddAgent && (
                <form onSubmit={handleAddAgent} className="grid gap-3 rounded-2xl border border-green-800/30 bg-white p-4 text-xs sm:grid-cols-3">
                  <input required placeholder="Full Name" value={agName} onChange={(e) => setAgName(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="Role" value={agRole} onChange={(e) => setAgRole(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="PRC License" value={agLicense} onChange={(e) => setAgLicense(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input placeholder="Phone" value={agPhone} onChange={(e) => setAgPhone(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <input type="email" placeholder="Email" value={agEmail} onChange={(e) => setAgEmail(e.target.value)} className="rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  <button type="submit" className="rounded-xl bg-green-800 py-1.5 font-semibold text-white">Save Agent Profile</button>
                </form>
              )}
              <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-gray-200 bg-beige-50 text-gray-600">
                    <tr><th className="p-3">Agent</th><th className="p-3">Contact &amp; License</th><th className="p-3">Active Listings</th><th className="p-3">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {agents.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3 flex items-center gap-3">
                          <img src={a.photo} alt={a.name} className="h-10 w-10 rounded-full object-cover" />
                          <div><div className="font-bold text-gray-900">{a.name}</div><div className="text-[11px] text-gray-500">{a.role}</div></div>
                        </td>
                        <td className="p-3"><div>{a.phone} · {a.email}</div><div className="text-[11px] text-gray-500">{a.license}</div></td>
                        <td className="p-3 font-semibold text-green-900">{properties.filter((p) => p.agentId === a.id).length}</td>
                        <td className="p-3">
                          <button type="button" onClick={() => { setAgents(agents.map((ag) => (ag.id === a.id ? { ...ag, status: ag.status === "Active" ? "Inactive" : "Active" } : ag))); pushAudit("Updated Agent Status", a.name); }} className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${a.status === "Active" ? "bg-green-100 text-green-900" : "bg-gray-200 text-gray-600"}`}>
                            {a.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "inquiries" && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-sm font-bold text-gray-900">Unified Inquiry Inbox</h3>
                <div className="space-y-2.5">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-xs">
                      <div className="max-w-xl space-y-1">
                        <div className="font-bold text-gray-900">{inq.name} · <span className="font-normal text-gray-500">{inq.email} / {inq.phone}</span></div>
                        <div className="text-green-800 font-semibold">{inq.propertyTitle}</div>
                        <p className="text-gray-700">{inq.message}</p>
                        <input type="text" placeholder="Add internal follow-up note..." value={inq.notes} onChange={(e) => setInquiries(inquiries.map((x) => (x.id === inq.id ? { ...x, notes: e.target.value } : x)))} onBlur={(e) => { void setInquiryNotes(inq.id, e.target.value); }} className="mt-1 w-full rounded-lg border border-gray-200 bg-beige-50 px-2.5 py-1 text-[11px]" />
                      </div>
                      <select value={inq.pipeline} onChange={(e) => { setInquiries(inquiries.map((x) => (x.id === inq.id ? { ...x, pipeline: e.target.value as InquiryLead["pipeline"] } : x))); pushAudit("Updated Lead Pipeline", `${inq.name} -> ${e.target.value}`); void setInquiryPipeline(inq.id, e.target.value); }} className="rounded-lg border border-gray-300 px-2.5 py-1.5 font-semibold">
                        <option>New</option><option>Contacted</option><option>Scheduled</option><option>Closed</option><option>Spam</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-sm font-bold text-gray-900">Reservations ({reservations.length})</h3>
                  <div className="space-y-2">
                    {reservations.map((r) => (
                      <div key={r.id} className="rounded-2xl border border-gray-200 bg-white p-3.5 text-xs">
                        <div className="flex justify-between font-bold"><span>{r.propertyTitle}{r.transactionType && <span className="ml-1.5 rounded-full bg-beige-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-900">{r.transactionType === "rent" ? "Rent" : "Buy"}</span>}</span><span className="text-green-800">{r.status}</span></div>
                        <div className="text-gray-500">{r.customerName} · {r.date} · Fee {peso(r.reservationFee)}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-bold text-gray-900">Payments Verification ({payments.length})</h3>
                  <div className="space-y-2">
                    {payments.map((pay) => (
                      <div key={pay.id} className="flex items-center justify-between gap-2 rounded-2xl border border-gray-200 bg-white p-3.5 text-xs">
                        <div><div className="font-bold">{pay.propertyTitle} ({pay.paymentType}){pay.transactionType && <span className="ml-1.5 rounded-full bg-beige-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-900">{pay.transactionType === "rent" ? "Rent" : "Buy"}</span>}</div><div className="text-gray-500">{pay.refNumber} · {pay.method} · Paid {peso(pay.amountPaid)}</div></div>
                        <button type="button" onClick={() => { setPayments(payments.map((x) => (x.id === pay.id ? { ...x, status: x.status === "Verified" ? "Pending Verification" : "Verified" } : x))); pushAudit("Updated Payment Status", pay.refNumber); void setPaymentStatus(pay.id, pay.status === "Verified" ? "Pending Verification" : "Verified"); }} className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${pay.status === "Verified" ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-800"}`}>
                          {pay.status}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "users" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-gray-900">Registered User Accounts</h3>
                {users.map((u) => (
                  <div key={u.id} className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-3.5 text-xs">
                    <div><div className="font-bold text-gray-900">{u.name}</div><div className="text-gray-500">{u.email} · {u.savedCount} saved · Joined {u.joinedAt}</div></div>
                    <button type="button" onClick={() => { setUsers(users.map((x) => (x.id === u.id ? { ...x, status: x.status === "Active" ? "Suspended" : "Active" } : x))); pushAudit("Updated User Status", u.email); void setUserStatus(u.id, u.status === "Active" ? "Suspended" : "Active"); }} className={`rounded-full px-3 py-1 font-semibold ${u.status === "Active" ? "bg-green-100 text-green-900" : "bg-red-100 text-red-700"}`}>
                      {u.status}
                    </button>
                  </div>
                ))}
              </div>
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-gray-900">Review Moderation</h3>
                {reviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl border border-gray-200 bg-white p-3.5 text-xs space-y-1.5">
                    <div className="flex justify-between"><span className="font-bold">{rev.targetName} ({rev.targetType})</span><span className="font-semibold text-amber-600">{"★".repeat(rev.rating)}</span></div>
                    <p className="text-gray-700">&ldquo;{rev.comment}&rdquo; — {rev.author}</p>
                    <div className="flex gap-1.5 pt-1">
                      {(["Approved", "Hidden"] as const).map((st) => (
                        <button key={st} type="button" onClick={() => { setReviews(reviews.map((x) => (x.id === rev.id ? { ...x, status: st } : x))); pushAudit("Moderated Review", `${rev.author} -> ${st}`); }} className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold ${rev.status === st ? "border-green-800 bg-green-800 text-white" : "border-gray-300 text-gray-700"}`}>
                          {st}
                        </button>
                      ))}
                      <button type="button" onClick={() => { setReviews(reviews.filter((x) => x.id !== rev.id)); pushAudit("Deleted Review", rev.author); }} className="rounded-lg border border-red-200 px-2.5 py-0.5 text-[11px] text-red-600">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-3 text-xs">
                <h3 className="text-sm font-bold text-gray-900">Global Content &amp; Calculator Defaults</h3>
                <div>
                  <label className="mb-1 block font-semibold text-gray-700">Homepage Hero Title</label>
                  <input value={settings.heroTitle} onChange={(e) => { setSettings({ ...settings, heroTitle: e.target.value }); pushAudit("Updated Site Settings", "Hero title"); }} className="w-full rounded-lg border border-gray-300 px-3 py-1.5" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">Default Rate (%)</label>
                    <input type="number" step="0.25" value={settings.defaultInterestRate} onChange={(e) => setSettings({ ...settings, defaultInterestRate: Number(e.target.value) })} className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">Default DP (%)</label>
                    <input type="number" value={settings.defaultDownPaymentPct} onChange={(e) => setSettings({ ...settings, defaultDownPaymentPct: Number(e.target.value) })} className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-gray-700">Currency Symbol</label>
                    <input value={settings.currencySymbol} onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })} className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5" />
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <h3 className="text-sm font-bold text-gray-900">System Audit Log</h3>
                <div className="mt-3 max-h-60 divide-y divide-gray-100 overflow-y-auto text-xs">
                  {auditLog.map((a) => (
                    <div key={a.id} className="flex justify-between py-2">
                      <span><strong>{a.actor}</strong> · {a.action}: {a.target}</span>
                      <span className="text-gray-400">{a.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
