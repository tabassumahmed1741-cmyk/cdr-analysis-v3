// Bangladesh Police Station Database
export interface PoliceStation {
  id: string
  name: string
  division: string
  district: string
  nameBn: string
}

export const policeStations: PoliceStation[] = [
  // DMP - Dhaka Metropolitan Police
  { id: "dmp-shahbag", name: "DMP - Shahbag", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - শাহবাগ" },
  { id: "dmp-motijheel", name: "DMP - Motijheel", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - মতিঝিল" },
  { id: "dmp-tejgaon", name: "DMP - Tejgaon", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - তেজগাঁও" },
  { id: "dmp-gulshan", name: "DMP - Gulshan", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - গুলশান" },
  { id: "dmp-mirpur", name: "DMP - Mirpur", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - মিরপুর" },
  { id: "dmp-dhanmondi", name: "DMP - Dhanmondi", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - ধানমন্ডি" },
  { id: "dmp-lalbagh", name: "DMP - Lalbagh", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - লালবাগ" },
  { id: "dmp-ramna", name: "DMP - Ramna", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - রমনা" },
  { id: "dmp-kotwali", name: "DMP - Kotwali", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - কোতোয়ালি" },
  { id: "dmp-uttara", name: "DMP - Uttara", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - উত্তরা" },
  { id: "dmp-badda", name: "DMP - Badda", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - বাড্ডা" },
  { id: "dmp-khilgaon", name: "DMP - Khilgaon", division: "Dhaka", district: "Dhaka", nameBn: "ডিএমপি - খিলগাঁও" },

  // Gazipur
  { id: "gazipur-sripur", name: "Gazipur - Sripur", division: "Dhaka", district: "Gazipur", nameBn: "গাজীপুর - শ্রীপুর" },
  { id: "gazipur-tongi", name: "Gazipur - Tongi", division: "Dhaka", district: "Gazipur", nameBn: "গাজীপুর - টঙ্গী" },
  { id: "gazipur-sadar", name: "Gazipur - Sadar", division: "Dhaka", district: "Gazipur", nameBn: "গাজীপুর - সদর" },
  {
    id: "gazipur-kaliakair",
    name: "Gazipur - Kaliakair",
    division: "Dhaka",
    district: "Gazipur",
    nameBn: "গাজীপুর - কালিয়াকৈর",
  },

  // Chattogram
  {
    id: "cmp-kotwali",
    name: "CMP - Kotwali",
    division: "Chattogram",
    district: "Chattogram",
    nameBn: "সিএমপি - কোতোয়ালি",
  },
  {
    id: "cmp-pahartali",
    name: "CMP - Pahartali",
    division: "Chattogram",
    district: "Chattogram",
    nameBn: "সিএমপি - পাহাড়তলী",
  },
  {
    id: "cmp-agrabad",
    name: "CMP - Agrabad",
    division: "Chattogram",
    district: "Chattogram",
    nameBn: "সিএমপি - আগ্রাবাদ",
  },
  {
    id: "cmp-panchlaish",
    name: "CMP - Panchlaish",
    division: "Chattogram",
    district: "Chattogram",
    nameBn: "সিএমপি - পাঁচলাইশ",
  },

  // Rajshahi
  { id: "rmp-boalia", name: "RMP - Boalia", division: "Rajshahi", district: "Rajshahi", nameBn: "আরএমপি - বোয়ালিয়া" },
  { id: "rmp-motihar", name: "RMP - Motihar", division: "Rajshahi", district: "Rajshahi", nameBn: "আরএমপি - মতিহার" },
  { id: "rmp-rajpara", name: "RMP - Rajpara", division: "Rajshahi", district: "Rajshahi", nameBn: "আরএমপি - রাজপাড়া" },

  // Khulna
  { id: "kmp-kotwali", name: "KMP - Kotwali", division: "Khulna", district: "Khulna", nameBn: "কেএমপি - কোতোয়ালি" },
  { id: "kmp-sonadanga", name: "KMP - Sonadanga", division: "Khulna", district: "Khulna", nameBn: "কেএমপি - সোনাডাঙ্গা" },
  { id: "kmp-khalishpur", name: "KMP - Khalishpur", division: "Khulna", district: "Khulna", nameBn: "কেএমপি - খালিশপুর" },

  // Sylhet
  { id: "smp-kotwali", name: "SMP - Kotwali", division: "Sylhet", district: "Sylhet", nameBn: "এসএমপি - কোতোয়ালি" },
  { id: "smp-airport", name: "SMP - Airport", division: "Sylhet", district: "Sylhet", nameBn: "এসএমপি - এয়ারপোর্ট" },
  {
    id: "smp-south-surma",
    name: "SMP - South Surma",
    division: "Sylhet",
    district: "Sylhet",
    nameBn: "এসএমপি - দক্ষিণ সুরমা",
  },

  // Barishal
  { id: "bmp-kotwali", name: "BMP - Kotwali", division: "Barishal", district: "Barishal", nameBn: "বিএমপি - কোতোয়ালি" },
  { id: "bmp-kawnia", name: "BMP - Kawnia", division: "Barishal", district: "Barishal", nameBn: "বিএমপি - কাওনিয়া" },

  // Rangpur
  {
    id: "rangpur-kotwali",
    name: "Rangpur - Kotwali",
    division: "Rangpur",
    district: "Rangpur",
    nameBn: "রংপুর - কোতোয়ালি",
  },
  { id: "rangpur-sadar", name: "Rangpur - Sadar", division: "Rangpur", district: "Rangpur", nameBn: "রংপুর - সদর" },

  // Mymensingh
  {
    id: "mymensingh-kotwali",
    name: "Mymensingh - Kotwali",
    division: "Mymensingh",
    district: "Mymensingh",
    nameBn: "ময়মনসিংহ - কোতোয়ালি",
  },
  {
    id: "mymensingh-sadar",
    name: "Mymensingh - Sadar",
    division: "Mymensingh",
    district: "Mymensingh",
    nameBn: "ময়মনসিংহ - সদর",
  },

  // Narayanganj
  {
    id: "narayanganj-sadar",
    name: "Narayanganj - Sadar",
    division: "Dhaka",
    district: "Narayanganj",
    nameBn: "নারায়ণগঞ্জ - সদর",
  },
  {
    id: "narayanganj-siddhirganj",
    name: "Narayanganj - Siddhirganj",
    division: "Dhaka",
    district: "Narayanganj",
    nameBn: "নারায়ণগঞ্জ - সিদ্ধিরগঞ্জ",
  },

  // Comilla
  {
    id: "comilla-kotwali",
    name: "Comilla - Kotwali",
    division: "Chattogram",
    district: "Comilla",
    nameBn: "কুমিল্লা - কোতোয়ালি",
  },
  { id: "comilla-sadar", name: "Comilla - Sadar", division: "Chattogram", district: "Comilla", nameBn: "কুমিল্লা - সদর" },

  // Cox's Bazar
  {
    id: "coxs-bazar-sadar",
    name: "Cox's Bazar - Sadar",
    division: "Chattogram",
    district: "Cox's Bazar",
    nameBn: "কক্সবাজার - সদর",
  },
  {
    id: "coxs-bazar-teknaf",
    name: "Cox's Bazar - Teknaf",
    division: "Chattogram",
    district: "Cox's Bazar",
    nameBn: "কক্সবাজার - টেকনাফ",
  },
]

export const divisions = ["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Sylhet", "Barishal", "Rangpur", "Mymensingh"]

export function getStationsByDivision(division: string): PoliceStation[] {
  return policeStations.filter((station) => station.division === division)
}

export function getStationsByDistrict(district: string): PoliceStation[] {
  return policeStations.filter((station) => station.district === district)
}
