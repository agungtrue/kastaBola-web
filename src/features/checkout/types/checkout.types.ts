export type PlanType = "ppe" | "monthly" | "ppePro";

export type PaymentStatus = "PENDING" | "VERIFYING" | "SUCCESS" | "PROCESSING";

export interface PlanDetail {
  id: PlanType;
  name: string;
  badge: string;
  price: number;
  duration: string;
  description: string;
}

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export const PLANS: Record<PlanType, PlanDetail> = {
  ppe: {
    id: "ppe",
    name: "PPE MATCHDAY ENGINE",
    badge: "PAY PER EVENT",
    price: 89000,
    duration: "24 Jam",
    description:
      "Akses sistem live match, pencatatan statistik gol/assist, dan laporan matchday publik.",
  },
  monthly: {
    id: "monthly",
    name: "KASTA PLUS MONTHLY",
    badge: "30 DAYS FULL ACCESS",
    price: 199000,
    duration: "30 Hari Penuh",
    description:
      "Bebas input pertandingan, buat event FEO/Open List, dan kelola statistik secara mandiri selama 1 bulan.",
  },
  ppePro: {
    id: "ppePro",
    name: "KASTA PRO",
    badge: "OFFICIAL ON-SITE",
    price: 299000,
    duration: "Harian (1 Hari Event)",
    description:
      "Terima beres dengan Official Resmi KastaBola di pinggir lapangan untuk pencatatan statistik & asisten turnamen.",
  },
};

export const BANK_DETAILS: BankDetails = {
  bankName: "BANK CENTRAL ASIA (BCA)",
  accountNumber: "0840550583",
  accountHolder: "SYUHADA DWI AGUNG",
};
