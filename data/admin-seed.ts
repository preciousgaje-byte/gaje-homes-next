import {
  AgentProfile,
  AuditLogEntry,
  InquiryLead,
  ManagedUser,
  PaymentRecord,
  Property,
  ReservationRecord,
  ReviewItem,
  SiteSettings,
  Subdivision,
} from "@/types/real-estate";
import { PROPERTIES as BASE_PROPERTIES } from "./negros-properties";

export const INITIAL_AGENTS: AgentProfile[] = [
  {
    id: "agent-marisol",
    name: "Marisol Villanueva",
    role: "Senior Negros Broker",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    bio: "14 years specializing in luxury subdivisions, family estates, and commercial lots across Bacolod, Talisay, and Southern Negros.",
    phone: "+63 917 555 0142",
    email: "marisol@gajehomes.ph",
    license: "PRC REB #0028419",
    socialLinks: {
      facebook: "https://facebook.com",
      linkedin: "https://linkedin.com",
    },
    status: "Active",
  },
  {
    id: "agent-rafael",
    name: "Rafael Montelibano",
    role: "Bacolod Condo & Land Specialist",
    photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
    bio: "Focused on Megaworld Upper East condominiums, Lacson Street residences, and coastal development lots in Silay and San Carlos.",
    phone: "+63 917 555 0188",
    email: "rafael@gajehomes.ph",
    license: "PRC REB #0031104",
    socialLinks: {
      facebook: "https://facebook.com",
      linkedin: "https://linkedin.com",
    },
    status: "Active",
  },
  {
    id: "agent-camille",
    name: "Camille Gonzaga",
    role: "Bacolod Residential Advisor",
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    bio: "Dedicated to helping young families and returning OFWs find turnkey homes and long-term rentals across Negros Occidental.",
    phone: "+63 917 555 0195",
    email: "camille@gajehomes.ph",
    license: "PRC REB #0029751",
    socialLinks: {
      facebook: "https://facebook.com",
    },
    status: "Active",
  },
];

export const INITIAL_SUBDIVISIONS: Subdivision[] = [
  {
    id: "sub-forbes",
    name: "Forbes Hill",
    city: "Bacolod City",
    barangay: "Mandalagan",
    developer: "Megaworld Corporation",
    description:
      "Premier 15-hectare upscale residential village inside The Northill Gateway, offering wide tree-lined avenues, manicured parks, and effortless access to Bacolod-Silay Airport.",
    amenities: ["Grand Clubhouse", "Infinity Pool", "24/7 Security", "Jogging Trails", "Tennis Court", "Pocket Parks"],
    bannerImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    mapX: 432,
    mapY: 382,
    lat: 10.6968,
    lng: 122.9665,
  },
  {
    id: "sub-northpoint",
    name: "Ayala North Point",
    city: "Talisay City",
    barangay: "Zone 12-A",
    developer: "Ayala Land Estates",
    description:
      "Master-planned mixed-use estate in Talisay featuring lush greenways, St. John's Institute campus, and The District North Point lifestyle hub.",
    amenities: ["Clubhouse & Events Hall", "Lap Pool", "24/7 Security", "Basketball Court", "Bike Lanes", "Retail District"],
    bannerImage: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    mapX: 455,
    mapY: 342,
    lat: 10.7289,
    lng: 122.9768,
  },
  {
    id: "sub-uppereast",
    name: "The Upper East",
    city: "Bacolod City",
    barangay: "Villamonte",
    developer: "Megaworld Corporation",
    description:
      "Iconic 34-hectare modern township inspired by New York's Upper East Side, blending residential towers, BPO hubs, dining strips, and central plazas.",
    amenities: ["Sky Lounge", "Resort Pool", "24/7 Concierge", "Central Park", "Underground Utilities", "Shopping Strip"],
    bannerImage: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    mapX: 438,
    mapY: 410,
    lat: 10.6715,
    lng: 122.9682,
  },
  {
    id: "sub-capitolville",
    name: "Capitolville",
    city: "Bacolod City",
    barangay: "Villamonte",
    developer: "Capitolville Estates Inc.",
    description:
      "Established, serene residential enclave steps from Capitol Lagoon, Ayala Malls Capitol Central, and top Bacolod schools.",
    amenities: ["Gated Access", "Tree-Lined Roads", "24/7 Security", "Community Chapel", "Walkable Parks"],
    bannerImage: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
    mapX: 414,
    mapY: 406,
    lat: 10.6742,
    lng: 122.9531,
  },
  {
    id: "sub-silaycoastal",
    name: "Balaring Coastal Estates",
    city: "Silay City",
    barangay: "Balaring",
    developer: "Negros Heritage Holdings",
    description:
      "Breezy coastal enclave minutes from Silay Heritage Zone, Balaring's seafood restaurants, and Bacolod-Silay International Airport.",
    amenities: ["Coastal Access", "Wide Concrete Roads", "24/7 Security", "Solar Streetlights", "Seaside Deck"],
    bannerImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    mapX: 472,
    mapY: 285,
    lat: 10.8084,
    lng: 122.9612,
  },
];

export const INITIAL_PROPERTIES: Property[] = BASE_PROPERTIES.map((p) => {
  let subdivisionId: string | undefined;
  if (p.id === 1 || p.id === 15 || p.id === 21) subdivisionId = "sub-forbes";
  else if (p.id === 2 || p.id === 24) subdivisionId = "sub-uppereast";
  else if (p.id === 3 || p.id === 18 || p.id === 22 || p.id === 23) subdivisionId = "sub-northpoint";
  else if (p.id === 4) subdivisionId = "sub-capitolville";
  else if (p.id === 5) subdivisionId = "sub-silaycoastal";

  let agentId = "agent-marisol";
  if (p.agent.name.includes("Rafael")) agentId = "agent-rafael";
  else if (p.agent.name.includes("Camille")) agentId = "agent-camille";

  const availabilityStatus =
    p.mode === "sold" ? "Sold" : p.mode === "rent" ? "Available" : "Available";

  return {
    ...p,
    subdivisionId,
    agentId,
    availabilityStatus,
    featured: p.id === 1 || p.id === 2 || p.id === 3,
    views: 120 + p.id * 47,
  };
});

export const INITIAL_RESERVATIONS: ReservationRecord[] = [
  {
    id: "RES-2026-104",
    propertyId: 3,
    propertyTitle: "Ayala North Point Family Manor",
    propertyPrice: 16500000,
    reservationFee: 50000,
    date: "2026-12-11",
    customerName: "Marco Araneta",
    customerEmail: "marco.araneta@example.ph",
    customerPhone: "+63 917 555 0234",
    status: "Confirmed",
  },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: "PAY-001",
    refNumber: "TXN-GH-88412A",
    propertyId: 3,
    propertyTitle: "Ayala North Point Family Manor",
    paymentType: "Reservation Fee",
    method: "Bank Transfer",
    amountPaid: 50000,
    remainingBalance: 16450000,
    date: "2026-12-11",
    status: "Verified",
  },
  {
    id: "PAY-002",
    refNumber: "TXN-GH-91204B",
    propertyId: 1,
    propertyTitle: "The Acacia Courtyard Residence",
    paymentType: "Down Payment",
    method: "Bank Financing",
    amountPaid: 2560000,
    remainingBalance: 10240000,
    date: "2026-12-12",
    status: "Pending Verification",
  },
];

export const INITIAL_INQUIRIES: InquiryLead[] = [
  {
    id: "INQ-101",
    propertyId: 1,
    propertyTitle: "The Acacia Courtyard Residence",
    name: "Clarissa Lopez",
    email: "clarissa.lopez@example.ph",
    phone: "+63 917 555 0391",
    message: "Is this available for a Saturday morning in-person tour?",
    pipeline: "Scheduled",
    notes: "Prefers 10:00 AM slot with family.",
    followUpDate: "2026-12-16",
    createdAt: "2026-12-12",
  },
  {
    id: "INQ-102",
    propertyId: 2,
    propertyTitle: "Upper East Sky Loft",
    name: "Daniel Reyes",
    email: "daniel.reyes@example.ph",
    phone: "+63 917 555 0442",
    message: "Can I get bank financing options for a 10-year term?",
    pipeline: "New",
    notes: "",
    followUpDate: "2026-12-15",
    createdAt: "2026-12-13",
  },
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: "REV-1",
    targetType: "Property",
    targetName: "The Acacia Courtyard Residence",
    author: "Patricia G.",
    rating: 5,
    comment: "Beautiful cross-ventilation and very peaceful street in Forbes Hill.",
    status: "Approved",
    date: "2026-12-10",
  },
  {
    id: "REV-2",
    targetType: "Agent",
    targetName: "Marisol Villanueva",
    author: "Enrico M.",
    rating: 5,
    comment: "Very transparent with TCT docs, taxes, and bank financing steps.",
    status: "Pending",
    date: "2026-12-13",
  },
];

export const INITIAL_MANAGED_USERS: ManagedUser[] = [
  {
    id: "USR-1",
    name: "Elena Lacson",
    email: "elena.lacson@negrosmail.ph",
    phone: "+63 917 555 0110",
    savedCount: 2,
    status: "Active",
    joinedAt: "2026-10-04",
  },
  {
    id: "USR-2",
    name: "Marco Araneta",
    email: "marco.araneta@example.ph",
    phone: "+63 917 555 0234",
    savedCount: 4,
    status: "Active",
    joinedAt: "2026-11-12",
  },
  {
    id: "USR-3",
    name: "Spam Test Account",
    email: "spam.bot@example.com",
    phone: "+63 900 000 0000",
    savedCount: 0,
    status: "Suspended",
    joinedAt: "2026-12-01",
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  heroTitle: "Discover Negros Occidental Homes & Estates",
  heroSubtitle:
    "Browse curated listings, master-planned subdivisions, and verified GPS locations across Bacolod, Talisay, Silay, and beyond.",
  defaultInterestRate: 6,
  defaultDownPaymentPct: 20,
  defaultLoanTermYears: 10,
  currencySymbol: "₱",
  highlightedNeighborhoods: [
    "Forbes Hill, Mandalagan",
    "Ayala North Point, Talisay",
    "The Upper East, Bacolod",
    "Capitolville, Bacolod",
  ],
};

export const INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: "AUD-1",
    actor: "Admin",
    action: "Verified Payment",
    target: "TXN-GH-88412A (Ayala North Point Family Manor)",
    timestamp: "2026-12-11 14:22",
  },
  {
    id: "AUD-2",
    actor: "Admin",
    action: "Updated Listing Status",
    target: "Ayala North Point Family Manor → Price Drop",
    timestamp: "2026-12-06 09:40",
  },
];
