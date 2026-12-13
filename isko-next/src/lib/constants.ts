export const PROGRAMS = [
  { code: "UAQTE", name: "Universal Access to Quality Tertiary Education", image: "/images/program-uaqte.jpg",
    description: "Free technical-vocational education and training in eligible institutions under Republic Act 10931." },
  { code: "TWSP", name: "Training for Work Scholarship Program", image: "/images/program-twsp.jpg",
    description: "Skills training for in-demand jobs, matched to the needs of industry and priority sectors." },
  { code: "PESFA", name: "Private Education Student Financial Assistance", image: "/images/program-pesfa.jpg",
    description: "Educational assistance for deserving students taking courses in private TVET institutions." },
  { code: "TTPB", name: "Tulong Trabaho Scholarship (Republic Act 11230)", image: "/images/program-ttpb.jpg",
    description: "Free training in selected qualifications to help Filipinos gain certification and find work." },
  { code: "STEP", name: "Special Training for Employment Program", image: "/images/infotech.png",
    description: "Community-based training that builds skills for self-employment and local livelihood." },
  { code: "TOP", name: "TESDA Online Program", image: "/images/language.png",
    description: "Self-paced online courses that you can take from anywhere through e-TESDA." },
  { code: "RESP", name: "Rice Extension Service Program", image: "/images/electric.png",
    description: "Training for rice farmers and their families on modern production and farm mechanization." },
] as const;

export type ProgramCode = (typeof PROGRAMS)[number]["code"];
export const programName = (code: string) => PROGRAMS.find((p) => p.code === code)?.name ?? code;

export const COURSES = [
  { name: "2D Animation NC III", sector: "Information Technology" },
  { name: "Animation NC III (Mobile Training Program)", sector: "Information Technology" },
  { name: "Visual Graphic Design NC III", sector: "Information Technology" },
  { name: "Automotive Servicing NC I", sector: "Automotive" },
  { name: "Automotive Servicing NC IV", sector: "Automotive" },
  { name: "Barista NC II", sector: "Tourism and Food" },
  { name: "Bread and Pastry Production NC II", sector: "Tourism and Food" },
  { name: "Cookery NC II", sector: "Tourism and Food" },
  { name: "Food and Beverage Services NC II", sector: "Tourism and Food" },
  { name: "Ship's Catering Services NC II", sector: "Tourism and Food" },
  { name: "Food Processing NC II", sector: "Tourism and Food" },
  { name: "General English (Elementary)", sector: "Language" },
  { name: "Advanced English", sector: "Language" },
  { name: "Advanced English as a Second Language", sector: "Language" },
];

export const STATUSES = {
  submitted: "Submitted",
  approved: "Approved",
  accounting: "With accounting",
  paid: "Paid out",
  rejected: "Needs revision",
} as const;
export type Status = keyof typeof STATUSES;

export const SEMESTERS = { not_started: "Not yet started", started: "Started", finished: "Finished" } as const;

// Vercel rejects requests over 4.5 MB, so one save must stay under it.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_FILE_LABEL = "4 MB";

export const DOCUMENTS = {
  barangay: { label: "Barangay indigency certificate", required: true },
  valid_id: { label: "Valid ID with 3 specimen signatures", required: true },
  cor: { label: "Certificate of registration", required: true },
  photo: { label: "Profile picture", required: true },
  signature: { label: "Signature", required: true },
  cert_safety: { label: "COVID-19 preventive measures certificate (e-TESDA)", required: false },
  cert_waste: { label: "Solid waste management certificate (e-TESDA)", required: false },
} as const;
export type DocumentKind = keyof typeof DOCUMENTS;

export type Application = {
  id: number; user_id: number | null; lrn: string; first_name: string; middle_name: string; last_name: string;
  province: string; municipality: string; barangay: string; email: string; phone: string; gender: string;
  civil_status: string; program: string; gwa: string; status: Status; semester: keyof typeof SEMESTERS;
  active: number; remarks: string; created_at: string; updated_at: string;
};
export type Doc = { id: number; application_id: number; kind: DocumentKind; original_name: string; stored_name: string; mime: string; uploaded_at: string };
export type Announcement = { id: number; title: string; body: string; event_date: string; created_at: string };

/** SQLite stores UTC without a zone marker; show it in Philippine time. */
export const formatDate = (value: string) =>
  new Date(value.length > 10 ? `${value.replace(" ", "T")}Z` : value).toLocaleDateString("en-PH", {
    year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Manila",
  });
