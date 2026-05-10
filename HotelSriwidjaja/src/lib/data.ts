import type {
  Room,
  Facility,
  PaymentOption,
  TeamMember,
  Testimonial,
} from "@/types";

export const rooms: Room[] = [
  {
    id: "sfd-01",
    slug: "standard-fan-double",
    name: "Standard Fan Double",
    category: "standard-fan",
    description:
      "Kamar sederhana dengan 2 tempat tidur single, dilengkapi kipas angin, cocok untuk tamu dengan kebutuhan menginap yang praktis dan ekonomis.",
    shortDescription:
      "2 tempat tidur single dengan kipas angin — pilihan praktis dan ekonomis.",
    price: 150000,
    maxGuests: 2,
    bedType: "2 Single Bed",
    size: 0,
    amenities: [
      "2 Tempat Tidur Single",
      "Kipas Angin",
      "Kamar Mandi Pribadi",
    ],
    images: ["/sfd.jpeg"],
    available: true,
  },
  {
    id: "mdbl-01",
    slug: "medium-double",
    name: "Medium Double",
    category: "medium",
    description:
      "Kamar dengan 2 tempat tidur single, dilengkapi AC, meja kecil, dan ventilasi yang cukup untuk kenyamanan istirahat yang lebih baik.",
    shortDescription:
      "2 tempat tidur single dengan AC dan meja kecil.",
    price: 200000,
    maxGuests: 2,
    bedType: "2 Single Bed",
    size: 0,
    amenities: [
      "2 Tempat Tidur Single",
      "AC",
      "Meja Kecil",
      "Ventilasi Memadai",
      "Kamar Mandi Pribadi",
    ],
    images: ["/mdmdbl.jpeg", "/mdmdbl2.jpeg"],
    available: true,
  },
  {
    id: "exdbl-01",
    slug: "executive-double",
    name: "Executive Double",
    category: "executive",
    description:
      "Kamar lebih luas dengan 2 tempat tidur, dilengkapi AC, TV, lemari, serta area yang lebih lega untuk kenyamanan maksimal selama menginap.",
    shortDescription:
      "Kamar luas dengan AC, TV, dan lemari — nyaman untuk istirahat lebih lama.",
    price: 250000,
    maxGuests: 2,
    bedType: "2 Bed",
    size: 0,
    amenities: [
      "2 Tempat Tidur",
      "AC",
      "TV",
      "Lemari Pakaian",
      "Ruang Lebih Lega",
      "Kamar Mandi Pribadi",
    ],
    images: ["/exdbl.jpeg", "/exdbl2.jpeg"],
    available: true,
  },
  {
    id: "fam-01",
    slug: "family-ac",
    name: "Family AC",
    category: "family",
    description:
      "Kamar berkapasitas lebih besar dengan 2 tempat tidur luas, dilengkapi AC, cocok untuk keluarga atau rombongan yang membutuhkan ruang lebih luas.",
    shortDescription:
      "Kamar luas dengan AC untuk keluarga atau rombongan.",
    price: 350000,
    maxGuests: 4,
    bedType: "2 Tempat Tidur Luas",
    size: 0,
    amenities: [
      "2 Tempat Tidur Luas",
      "AC",
      "Kapasitas Keluarga",
      "Ruang Luas",
      "Kamar Mandi Pribadi",
    ],
    images: ["/fam.jpeg"],
    available: true,
  },
];

export const facilities: Facility[] = [
  {
    id: "ruang-tunggu",
    name: "Ruang Tunggu Lantai 2",
    description:
      "Area duduk yang nyaman dengan pencahayaan alami, cocok untuk bersantai, bekerja ringan, atau berkumpul.",
    shortDescription:
      "Area duduk nyaman dengan pencahayaan alami di lantai 2.",
    icon: "—",
    images: ["/rt2.jpeg", "/rt3.jpeg"],
    features: [
      "Pencahayaan alami",
      "Kursi dan meja tersedia",
      "Cocok untuk bersantai & bekerja ringan",
    ],
  },
  {
    id: "kantin",
    name: "Kantin",
    description:
      "Tersedia kantin yang menyediakan makanan dan minuman sederhana untuk memenuhi kebutuhan tamu sehari-hari.",
    shortDescription:
      "Kantin dengan pilihan makanan dan minuman sederhana.",
    icon: "—",
    images: ["/kntn.jpeg", "/kntn2.jpeg"],
    features: [
      "Makanan & minuman tersedia",
      "Harga terjangkau",
      "Buka setiap hari",
    ],
  },
  {
    id: "mushollah",
    name: "Ruang Mushollah",
    description:
      "Fasilitas tempat ibadah yang bersih dan tenang, memberikan kenyamanan bagi tamu untuk beribadah.",
    shortDescription:
      "Tempat ibadah yang bersih dan tenang untuk tamu.",
    icon: "—",
    images: ["/msl.jpeg"],
    features: [
      "Bersih dan terawat",
      "Suasana tenang",
      "Perlengkapan ibadah tersedia",
    ],
  },
];

export const paymentOptions: PaymentOption[] = [
  {
    id: "bca_va",
    name: "BCA Virtual Account",
    icon: "•",
    description: "Transfer via BCA Virtual Account",
  },
  {
    id: "mandiri_va",
    name: "Mandiri Virtual Account",
    icon: "•",
    description: "Transfer via Mandiri Virtual Account",
  },
  {
    id: "bni_va",
    name: "BNI Virtual Account",
    icon: "•",
    description: "Transfer via BNI Virtual Account",
  },
  {
    id: "qris",
    name: "QRIS",
    icon: "•",
    description: "Scan QRIS dari aplikasi e-wallet atau mobile banking",
  },
  {
    id: "credit_card",
    name: "Kartu Kredit",
    icon: "•",
    description: "Visa, Mastercard, JCB",
  },
];

export const teamMembers: TeamMember[] = [
  {
    name: "Bapak Ahmad Hidayat",
    role: "General Manager",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Ibu Siti Rahmawati",
    role: "Front Office Manager",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Bapak Rizki Pratama",
    role: "Head Chef",
    image:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80",
  },
];

export const testimonials: Testimonial[] = [
  {
    name: "Dewi Anggraini",
    rating: 5,
    text: "Hotel yang sangat nyaman dengan pelayanan ramah. Lokasi strategis di pusat kota, dekat dengan Masjid Agung dan Jembatan Ampera. Sarapannya juga enak, banyak pilihan masakan Palembang!",
    date: "2025-12-15",
    origin: "Jakarta",
  },
  {
    name: "Budi Santoso",
    rating: 5,
    text: "Sudah beberapa kali menginap di sini untuk urusan bisnis. Kamar bersih, WiFi kencang, dan staff sangat membantu. Meeting room-nya juga lengkap fasilitasnya.",
    date: "2026-01-20",
    origin: "Surabaya",
  },
  {
    name: "Maria Tan",
    rating: 4,
    text: "Pengalaman menginap yang menyenangkan. Dekorasi hotelnya unik dengan sentuhan budaya Palembang. Kamar Deluxe-nya sangat luas dan nyaman. Pasti akan kembali lagi!",
    date: "2026-02-10",
    origin: "Medan",
  },
];

export const hotelInfo = {
  name: "Hotel Sriwidjaja",
  tagline: "Penginapan tradisional Palembang dengan keramahan dan kenyamanan.",
  address: "Jalan Letkol Iskandar No. 31, Ilir Timur I, Palembang, Sumatera Selatan 30113",
  phone: "+62 82179135555",
  whatsapp: "6282179135555",
  email: "info@hotelsriwidjaja.com",
  checkInTime: "14:00",
  checkOutTime: "12:00",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Jl.+Letkol+Iskandar+No.31+Palembang+Hotel+Sriwidjaja&output=embed&hl=id",
  mapLinkUrl: "https://maps.app.goo.gl/mdjwN18tNcnw7UeKA",
  operatingHours: {
    frontDesk: "24 Jam",
    restaurant: "06:00 - 22:00",
    roomService: "06:00 - 23:00",
  },
  socialMedia: {
    instagram: "https://instagram.com/hotelsriwidjaja",
    facebook: "https://facebook.com/hotelsriwidjaja",
    tiktok: "https://tiktok.com/@hotelsriwidjaja",
  },
};
