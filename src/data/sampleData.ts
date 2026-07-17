// Small, representative sample shaped exactly like the columns produced by
// the FreshMart/GreenMart CSV generator (Sales.csv, Products.csv, Stores.csv,
// Inventory.csv). Swap this file for a real fetch of your generated CSVs —
// or a call to your own API — to make the AI Insights page reflect live data.

export interface ProductRow {
  ProductID: string;
  ProductName: string;
  Category: string;
  Brand: string;
  NetSales: number;
  Profit: number;
  UnitsSold: number;
}

export interface StoreRow {
  StoreID: string;
  Branch: string;
  City: string;
  NetSales: number;
  Profit: number;
}

export interface InventoryRow {
  ProductID: string;
  ProductName: string;
  CurrentStock: number;
  ReorderLevel: number;
  Warehouse: string;
}

export interface MonthlyTrendRow {
  month: string;
  netSales: number;
}

export interface PaymentMixRow {
  method: string;
  share: number;
}

export interface MembershipMixRow {
  tier: "Silver" | "Gold" | "Platinum";
  share: number;
  netSales: number;
}

export const paymentMix: PaymentMixRow[] = [
  { method: "UPI", share: 44 },
  { method: "Card", share: 27 },
  { method: "Cash", share: 19 },
  { method: "Wallet", share: 10 }
];

export const membershipMix: MembershipMixRow[] = [
  { tier: "Silver", share: 52, netSales: 58_400_000 },
  { tier: "Gold", share: 33, netSales: 41_100_000 },
  { tier: "Platinum", share: 15, netSales: 22_600_000 }
];

export const products: ProductRow[] = [
  { ProductID: "P0012", ProductName: "Kinley Mineral Water 1L", Category: "Beverage", Brand: "Kinley", NetSales: 2_910_000, Profit: 640_000, UnitsSold: 148_200 },
  { ProductID: "P0043", ProductName: "Britannia Tea Cake", Category: "Bakery", Brand: "Britannia", NetSales: 2_710_000, Profit: 588_000, UnitsSold: 96_500 },
  { ProductID: "P0091", ProductName: "Dabur Red Toothpaste", Category: "Personal Care", Brand: "Dabur", NetSales: 2_540_000, Profit: 712_000, UnitsSold: 61_300 },
  { ProductID: "P0114", ProductName: "Pril Dishwash Bar", Category: "Household", Brand: "Pril", NetSales: 2_330_000, Profit: 505_000, UnitsSold: 88_900 },
  { ProductID: "P0158", ProductName: "Bingo! Chips", Category: "Snacks", Brand: "Bingo!", NetSales: 2_180_000, Profit: 470_000, UnitsSold: 132_400 },
  { ProductID: "P0731", ProductName: "Local Bakery Premium Buns", Category: "Bakery", Brand: "Local Bakery Premium", NetSales: 41_200, Profit: 6_100, UnitsSold: 5_200 },
  { ProductID: "P0812", ProductName: "GoodKnight Mosquito Coil", Category: "Household", Brand: "GoodKnight", NetSales: 38_600, Profit: 5_400, UnitsSold: 4_800 },
  { ProductID: "P0877", ProductName: "Sumeru Frozen Peas", Category: "Frozen", Brand: "Sumeru", NetSales: 35_900, Profit: 4_900, UnitsSold: 3_600 },
  { ProductID: "P0905", ProductName: "Elite Rusk", Category: "Bakery", Brand: "Elite", NetSales: 32_100, Profit: 3_800, UnitsSold: 3_100 },
  { ProductID: "P0960", ProductName: "Clean Choice Pulses", Category: "Grocery", Brand: "Clean Choice", NetSales: 29_800, Profit: 3_200, UnitsSold: 2_700 }
];

export const stores: StoreRow[] = [
  { StoreID: "S01", Branch: "T. Nagar", City: "Chennai", NetSales: 15_300_000, Profit: 1_160_000 },
  { StoreID: "S09", Branch: "WGC Road", City: "Thoothukudi", NetSales: 15_300_000, Profit: 1_060_000 },
  { StoreID: "S05", Branch: "Fairlands", City: "Salem", NetSales: 14_600_000, Profit: 1_030_000 },
  { StoreID: "S12", Branch: "Orikkai", City: "Kanchipuram", NetSales: 13_200_000, Profit: 1_010_000 },
  { StoreID: "S08", Branch: "Katpadi", City: "Vellore", NetSales: 12_800_000, Profit: 1_130_000 },
  { StoreID: "S11", Branch: "KP Road", City: "Nagercoil", NetSales: 11_900_000, Profit: 960_000 },
  { StoreID: "S06", Branch: "Perumalpuram", City: "Tirunelveli", NetSales: 11_500_000, Profit: 1_160_000 },
  { StoreID: "S04", Branch: "Cantonment", City: "Trichy", NetSales: 11_200_000, Profit: 1_080_000 }
];

export const inventory: InventoryRow[] = [
  { ProductID: "P0043", ProductName: "Britannia Tea Cake", CurrentStock: 22, ReorderLevel: 60, Warehouse: "WH-Chennai-North" },
  { ProductID: "P0731", ProductName: "Local Bakery Premium Buns", CurrentStock: 15, ReorderLevel: 45, Warehouse: "WH-Kovai-Hub" },
  { ProductID: "P0207", ProductName: "Aavin Curd 500g", CurrentStock: 18, ReorderLevel: 50, Warehouse: "WH-Madurai-South" },
  { ProductID: "P0364", ProductName: "Fresh Pomegranate", CurrentStock: 12, ReorderLevel: 40, Warehouse: "WH-Trichy-Central" },
  { ProductID: "P0091", ProductName: "Dabur Red Toothpaste", CurrentStock: 410, ReorderLevel: 90, Warehouse: "WH-Chennai-North" }
];

export const monthlyTrend: MonthlyTrendRow[] = [
  { month: "Jan", netSales: 15_400_000 },
  { month: "Feb", netSales: 12_300_000 },
  { month: "Mar", netSales: 12_900_000 },
  { month: "Apr", netSales: 12_600_000 },
  { month: "May", netSales: 12_650_000 },
  { month: "Jun", netSales: 12_600_000 },
  { month: "Jul", netSales: 12_900_000 },
  { month: "Aug", netSales: 13_200_000 },
  { month: "Sep", netSales: 13_250_000 },
  { month: "Oct", netSales: 20_900_000 },
  { month: "Nov", netSales: 19_400_000 },
  { month: "Dec", netSales: 14_100_000 }
];
