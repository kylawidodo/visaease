import { Country } from "@/types/Country";

const countries: Country[] = [
    // Visa-Free Countries

  { id: "1", name: "Angola", isoCode: "ao", visaType: "Visa-Free", stayDuration: 30 },
  { id: "2", name: "Barbados", isoCode: "bb", visaType: "Visa-Free", stayDuration: 90 },
  { id: "3", name: "Belarus", isoCode: "by", visaType: "Visa-Free", stayDuration: 30 },
  { id: "4", name: "Brazil", isoCode: "br", visaType: "Visa-Free", stayDuration: 30 },
  { id: "5", name: "Brunei", isoCode: "bn", visaType: "Visa-Free", stayDuration: 14 },
  { id: "6", name: "Cambodia", isoCode: "kh", visaType: "Visa-Free", stayDuration: 30 },
  { id: "7", name: "Chile", isoCode: "cl", visaType: "Visa-Free", stayDuration: 90 },
  { id: "8", name: "Colombia", isoCode: "co", visaType: "Visa-Free", stayDuration: 90 },
  { id: "9", name: "Dominica", isoCode: "dm", visaType: "Visa-Free", stayDuration: 21 },
  { id: "10", name: "Ecuador", isoCode: "ec", visaType: "Visa-Free", stayDuration: 90 },
  { id: "11", name: "Fiji", isoCode: "fj", visaType: "Visa-Free", stayDuration: 120 },
  { id: "12", name: "Gambia", isoCode: "gm", visaType: "Visa-Free", stayDuration: 90 },
  { id: "13", name: "Guyana", isoCode: "gy", visaType: "Visa-Free", stayDuration: 30 },
  { id: "14", name: "Haiti", isoCode: "ht", visaType: "Visa-Free", stayDuration: 90 },
  { id: "15", name: "Hong Kong", isoCode: "hk", visaType: "Visa-Free", stayDuration: 30 },
  { id: "16", name: "Iran", isoCode: "ir", visaType: "Visa-Free", stayDuration: 15 },
  { id: "17", name: "Kazakhstan", isoCode: "kz", visaType: "Visa-Free", stayDuration: 30 },
  { id: "18", name: "Kiribati", isoCode: "ki", visaType: "Visa-Free", stayDuration: 90 },
  { id: "19", name: "Laos", isoCode: "la", visaType: "Visa-Free", stayDuration: 30 },
  { id: "20", name: "Macao", isoCode: "mo", visaType: "Visa-Free", stayDuration: 30 },
  { id: "21", name: "Malaysia", isoCode: "my", visaType: "Visa-Free", stayDuration: 30 },
  { id: "22", name: "Mali", isoCode: "ml", visaType: "Visa-Free", stayDuration: 30 },
  { id: "23", name: "Micronesia", isoCode: "fm", visaType: "Visa-Free", stayDuration: 30 },
  { id: "24", name: "Morocco", isoCode: "ma", visaType: "Visa-Free", stayDuration: 90 },
  { id: "25", name: "Myanmar", isoCode: "mm", visaType: "Visa-Free", stayDuration: 14 },
  { id: "26", name: "Namibia", isoCode: "na", visaType: "Visa-Free", stayDuration: 30 },
  { id: "27", name: "Palestinian Territories", isoCode: "ps", visaType: "Visa-Free" }, // No stay duration specified
  { id: "28", name: "Peru", isoCode: "pe", visaType: "Visa-Free", stayDuration: 180 },
  { id: "29", name: "Philippines", isoCode: "ph", visaType: "Visa-Free", stayDuration: 30 },
  { id: "30", name: "Rwanda", isoCode: "rw", visaType: "Visa-Free", stayDuration: 90 },
  { id: "31", name: "Saint Kitts and Nevis", isoCode: "kn", visaType: "Visa-Free", stayDuration: 90 },
  { id: "32", name: "Serbia", isoCode: "rs", visaType: "Visa-Free", stayDuration: 30 },
  { id: "33", name: "Singapore", isoCode: "sg", visaType: "Visa-Free", stayDuration: 30 },
  { id: "34", name: "St. Vincent and the Grenadines", isoCode: "vc", visaType: "Visa-Free", stayDuration: 90 },
  { id: "35", name: "Suriname", isoCode: "sr", visaType: "Visa-Free" }, // No stay duration specified
  { id: "36", name: "Tajikistan", isoCode: "tj", visaType: "Visa-Free", stayDuration: 30 },
  { id: "37", name: "Thailand", isoCode: "th", visaType: "Visa-Free", stayDuration: 60 },
  { id: "38", name: "Timor-Leste", isoCode: "tl", visaType: "Visa-Free", stayDuration: 30 },
  { id: "39", name: "Tunisia", isoCode: "tn", visaType: "Visa-Free", stayDuration: 90 },
  { id: "40", name: "Türkiye", isoCode: "tr", visaType: "Visa-Free", stayDuration: 30 },
  { id: "41", name: "Uzbekistan", isoCode: "uz", visaType: "Visa-Free", stayDuration: 30 },
  { id: "42", name: "Venezuela", isoCode: "ve", visaType: "Visa-Free", stayDuration: 90 },
  { id: "43", name: "Vietnam", isoCode: "vn", visaType: "Visa-Free", stayDuration: 30 },

// Visa on Arrival & eVisa Countries
  { id: "44", name: "Armenia", isoCode: "am", visaType: "Visa on Arrival", stayDuration: 120 },
  { id: "45", name: "Azerbaijan", isoCode: "az", visaType: "Visa on Arrival", stayDuration: 30 },
  { id: "46", name: "Bangladesh", isoCode: "bd", visaType: "Visa on Arrival", stayDuration: 30 },
  { id: "47", name: "Bolivia", isoCode: "bo", visaType: "Visa on Arrival", stayDuration: 90 },
  { id: "48", name: "Burundi", isoCode: "bi", visaType: "Visa on Arrival", stayDuration: 30 },
  { id: "49", name: "Cape Verde", isoCode: "cv", visaType: "Visa on Arrival" }, // No stay duration provided
  { id: "50", name: "Comoros", isoCode: "km", visaType: "Visa on Arrival", stayDuration: 45 },
  { id: "51", name: "Congo (Dem. Rep.)", isoCode: "cd", visaType: "eVisa", stayDuration: 90 },
  { id: "52", name: "Cuba", isoCode: "cu", visaType: "eVisa", stayDuration: 90 },
  { id: "53", name: "Netherlands", isoCode: "nd", visaType: "Visa Required"},
];

export default countries;