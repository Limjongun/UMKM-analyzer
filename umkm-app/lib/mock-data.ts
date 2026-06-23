// Mock data for UMKM Smart Growth OS

export const kpiData = {
  totalPendapatan: 24560000,
  totalLaba: 7560000,
  margin: 30.8,
  orderSelesai: 356,
  healthyScore: 82,
  pendapatanChange: 18.6,
  labaChange: 22.1,
  marginChange: -3.2,
  orderChange: 12.4,
};

export const revenueChartData = [
  { tanggal: "1 Mei", pendapatan: 15400000, laba: 4200000 },
  { tanggal: "2 Mei", pendapatan: 18200000, laba: 5100000 },
  { tanggal: "3 Mei", pendapatan: 16800000, laba: 4800000 },
  { tanggal: "4 Mei", pendapatan: 20100000, laba: 5900000 },
  { tanggal: "5 Mei", pendapatan: 24560000, laba: 7560000 },
  { tanggal: "6 Mei", pendapatan: 22300000, laba: 6400000 },
  { tanggal: "7 Mei", pendapatan: 26800000, laba: 8100000 },
];

export const trafficData = [
  { name: "Instagram", value: 45, color: "#E1306C" },
  { name: "TikTok", value: 30, color: "#010101" },
  { name: "WhatsApp", value: 15, color: "#25D366" },
  { name: "Lainnya", value: 10, color: "#9CA3AF" },
];

export const topProducts = [
  {
    id: 1,
    name: "Kopi Susu Gula Aren",
    sold: 1250,
    revenue: 18750000,
    image: "/products/kopi-susu.png",
    trend: "up",
    stock: 89,
  },
  {
    id: 2,
    name: "Paket Bunding 3in1",
    sold: 890,
    revenue: 13350000,
    image: "/products/bundle.png",
    trend: "up",
    stock: 45,
  },
  {
    id: 3,
    name: "Cold Brew Coffee",
    sold: 620,
    revenue: 9920000,
    image: "/products/cold-brew.png",
    trend: "stable",
    stock: 120,
  },
  {
    id: 4,
    name: "Kopi Arabica 200g",
    sold: 430,
    revenue: 6880000,
    image: "/products/arabica.png",
    trend: "down",
    stock: 12,
  },
];

export const aiInsights = [
  {
    id: 1,
    type: "opportunity",
    color: "#0EA5A0",
    bgColor: "#E0F5F4",
    icon: "TrendingUp",
    title: "Produk Kopi Susu Gula Aren memiliki potensi naik 2.3x",
    description: "jika ditambah budget iklan 20%.",
  },
  {
    id: 2,
    type: "warning",
    color: "#F59E0B",
    bgColor: "#FEF3C7",
    icon: "AlertTriangle",
    title: "Penjualan turun 12% kemarin pada jam 13.00–16.00.",
    description: "Coba tingkatkan promosi di jam tersebut.",
  },
  {
    id: 3,
    type: "info",
    color: "#6366F1",
    bgColor: "#EEF2FF",
    icon: "Clock",
    title: "Jam terbaik untuk jualan Anda adalah 19.00–21.00",
    description: "dengan konversi tertinggi 8.7%.",
  },
];

export const adPerformance = [
  {
    platform: "Instagram Ads",
    icon: "instagram",
    color: "#E1306C",
    status: "Aktif",
    spend: 2450000,
    roas: 4.2,
  },
  {
    platform: "Facebook Ads",
    icon: "facebook",
    color: "#1877F2",
    status: "Aktif",
    spend: 1890000,
    roas: 3.6,
  },
  {
    platform: "TikTok Ads",
    icon: "tiktok",
    color: "#010101",
    status: "Aktif",
    spend: 1760000,
    roas: 5.1,
  },
];

export const notifications = [
  {
    id: 1,
    type: "warning",
    icon: "Package",
    color: "#F59E0B",
    title: "Stok Kopi Arabica 200g tersisa 15 pcs",
    time: "2 menit lalu",
  },
  {
    id: 2,
    type: "info",
    icon: "BarChart2",
    color: "#6366F1",
    title: "Campaign Instagram — budget hampir habis",
    time: "10 menit lalu",
  },
  {
    id: 3,
    type: "success",
    icon: "ShoppingBag",
    color: "#10B981",
    title: "Pesanan baru #INV-1024 Rp 125.000",
    time: "25 menit lalu",
  },
  {
    id: 4,
    type: "success",
    icon: "FileText",
    color: "#0EA5A0",
    title: "Laporan harian siap — Download laporan",
    time: "1 jam lalu",
  },
  {
    id: 5,
    type: "info",
    icon: "Zap",
    color: "#8B5CF6",
    title: "AI menemukan peluang harga baru untuk 3 produk",
    time: "2 jam lalu",
  },
];

export const aiChatMessages = [
  {
    id: 1,
    role: "assistant",
    content: "Hai Rizky! 👋\nSaya AI Assistant Anda.\nAda yang bisa saya bantu?",
  },
];

export const quickQueries = [
  "Produk mana yang harus saya push?",
  "Kenapa penjualan turun 12% kemarin?",
  "Buatkan strategi jualan minggu ini",
  "Berapa harga ideal untuk produk ini?",
];

export const quickModules = [
  { icon: "Wallet", label: "Catat Keuangan", href: "/dashboard/keuangan", color: "#0EA5A0" },
  { icon: "Package", label: "Tambah Produk", href: "/dashboard/produk", color: "#6366F1" },
  { icon: "Megaphone", label: "Buat Iklan", href: "/dashboard/ads", color: "#E1306C" },
  { icon: "Sparkles", label: "Buat Konten AI", href: "/dashboard/ai-content", color: "#F59E0B" },
  { icon: "BarChart3", label: "Lihat Analytics", href: "/dashboard/analytics", color: "#8B5CF6" },
  { icon: "ShoppingCart", label: "Kelola Pesanan", href: "/dashboard/pesanan", color: "#10B981" },
  { icon: "BoxSelect", label: "Cek Stok", href: "/dashboard/inventory", color: "#F97316" },
  { icon: "Bot", label: "AI Assistant", href: "/dashboard/ai-content", color: "#06B6D4" },
];

// Keuangan Module data
export const cashflowData = [
  { bulan: "Jan", pemasukan: 62000000, pengeluaran: 38000000 },
  { bulan: "Feb", pemasukan: 71000000, pengeluaran: 42000000 },
  { bulan: "Mar", pemasukan: 68000000, pengeluaran: 41000000 },
  { bulan: "Apr", pemasukan: 85000000, pengeluaran: 49000000 },
  { bulan: "Mei", pemasukan: 94000000, pengeluaran: 52000000 },
  { bulan: "Jun", pemasukan: 108000000, pengeluaran: 61000000 },
];

export const recentTransactions = [
  { id: "TRX-001", type: "pemasukan", description: "Penjualan Kopi Susu Gula Aren", amount: 750000, date: "23 Jun 2026", category: "Penjualan" },
  { id: "TRX-002", type: "pengeluaran", description: "Pembelian bahan baku kopi", amount: 2400000, date: "22 Jun 2026", category: "Bahan Baku" },
  { id: "TRX-003", type: "pemasukan", description: "Penjualan Paket Bundle 3in1", amount: 1350000, date: "22 Jun 2026", category: "Penjualan" },
  { id: "TRX-004", type: "pengeluaran", description: "Biaya iklan Instagram", amount: 500000, date: "21 Jun 2026", category: "Marketing" },
  { id: "TRX-005", type: "pemasukan", description: "Penjualan Cold Brew Coffee", amount: 960000, date: "21 Jun 2026", category: "Penjualan" },
];

// Analytics data
export const funnelData = [
  { stage: "Impresi", value: 124500, color: "#0EA5A0" },
  { stage: "Klik", value: 8320, color: "#06B6D4" },
  { stage: "Keranjang", value: 1240, color: "#6366F1" },
  { stage: "Checkout", value: 480, color: "#8B5CF6" },
  { stage: "Pembelian", value: 356, color: "#10B981" },
];

export const weeklyRevenueData = [
  { day: "Sen", value: 3200000 },
  { day: "Sel", value: 4100000 },
  { day: "Rab", value: 3700000 },
  { day: "Kam", value: 5200000 },
  { day: "Jum", value: 6800000 },
  { day: "Sab", value: 8900000 },
  { day: "Min", value: 7400000 },
];
