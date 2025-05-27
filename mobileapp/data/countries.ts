import { Country, VisaType } from "@/types/Country";

interface VisaRequirement {
  visaType: VisaType;
  stayDuration?: number;
}

interface DestinationCountry {
  id: string;
  name: string;
  isoCode: string;
  visaRequirements: { [passportCountry: string]: VisaRequirement };
}

const destinationCountries: DestinationCountry[] = [
  {
    id: "1",
    name: "Angola",
    isoCode: "ao",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "2",
    name: "Barbados",
    isoCode: "bb",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 180 },
      "Canada": { visaType: "Visa-Free", stayDuration: 180 }
    }
  },
  {
    id: "3",
    name: "Belarus",
    isoCode: "by",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "4",
    name: "Brazil",
    isoCode: "br",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "5",
    name: "Brunei",
    isoCode: "bn",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 14 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "6",
    name: "Cambodia",
    isoCode: "kh",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "7",
    name: "Chile",
    isoCode: "cl",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "8",
    name: "Colombia",
    isoCode: "co",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "9",
    name: "Dominica",
    isoCode: "dm",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 21 },
      "United States": { visaType: "Visa-Free", stayDuration: 180 },
      "Canada": { visaType: "Visa-Free", stayDuration: 180 }
    }
  },
  {
    id: "10",
    name: "Ecuador",
    isoCode: "ec",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "11",
    name: "Fiji",
    isoCode: "fj",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 120 },
      "United States": { visaType: "Visa-Free", stayDuration: 120 },
      "Canada": { visaType: "Visa-Free", stayDuration: 120 }
    }
  },
  {
    id: "12",
    name: "Gambia",
    isoCode: "gm",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "13",
    name: "Guyana",
    isoCode: "gy",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "14",
    name: "Haiti",
    isoCode: "ht",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "15",
    name: "Hong Kong",
    isoCode: "hk",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "16",
    name: "Iran",
    isoCode: "ir",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 15 },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "17",
    name: "Kazakhstan",
    isoCode: "kz",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "18",
    name: "Kiribati",
    isoCode: "ki",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "19",
    name: "Laos",
    isoCode: "la",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "20",
    name: "Macao",
    isoCode: "mo",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "21",
    name: "Malaysia",
    isoCode: "my",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "22",
    name: "Mali",
    isoCode: "ml",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "23",
    name: "Micronesia",
    isoCode: "fm",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "24",
    name: "Morocco",
    isoCode: "ma",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "25",
    name: "Myanmar",
    isoCode: "mm",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 14 },
      "United States": { visaType: "eVisa", stayDuration: 28 },
      "Canada": { visaType: "eVisa", stayDuration: 28 }
    }
  },
  {
    id: "26",
    name: "Namibia",
    isoCode: "na",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "27",
    name: "Palestinian Territories",
    isoCode: "ps",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "28",
    name: "Peru",
    isoCode: "pe",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 180 },
      "United States": { visaType: "Visa-Free", stayDuration: 183 },
      "Canada": { visaType: "Visa-Free", stayDuration: 183 }
    }
  },
  {
    id: "29",
    name: "Philippines",
    isoCode: "ph",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "30",
    name: "Rwanda",
    isoCode: "rw",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "31",
    name: "Saint Kitts and Nevis",
    isoCode: "kn",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "32",
    name: "Serbia",
    isoCode: "rs",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "33",
    name: "Singapore",
    isoCode: "sg",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "34",
    name: "St. Vincent and the Grenadines",
    isoCode: "vc",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "35",
    name: "Suriname",
    isoCode: "sr",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "36",
    name: "Tajikistan",
    isoCode: "tj",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 45 },
      "Canada": { visaType: "Visa-Free", stayDuration: 45 }
    }
  },
  {
    id: "37",
    name: "Thailand",
    isoCode: "th",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 60 },
      "United States": { visaType: "Visa-Free", stayDuration: 60 },
      "Canada": { visaType: "Visa-Free", stayDuration: 60 }
    }
  },
  {
    id: "38",
    name: "Timor-Leste",
    isoCode: "tl",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "39",
    name: "Tunisia",
    isoCode: "tn",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "40",
    name: "Türkiye",
    isoCode: "tr",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "41",
    name: "Uzbekistan",
    isoCode: "uz",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "eVisa", stayDuration: 30 },
      "Canada": { visaType: "eVisa", stayDuration: 30 }
    }
  },
  {
    id: "42",
    name: "Venezuela",
    isoCode: "ve",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 90 },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "43",
    name: "Vietnam",
    isoCode: "vn",
    visaRequirements: {
      "Indonesia": { visaType: "Visa-Free", stayDuration: 30 },
      "United States": { visaType: "eVisa", stayDuration: 30 },
      "Canada": { visaType: "eVisa", stayDuration: 30 }
    }
  },
  {
    id: "44",
    name: "Armenia",
    isoCode: "am",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival", stayDuration: 120 },
      "United States": { visaType: "Visa-Free", stayDuration: 180 },
      "Canada": { visaType: "Visa-Free", stayDuration: 180 }
    }
  },
  {
    id: "45",
    name: "Azerbaijan",
    isoCode: "az",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival", stayDuration: 30 },
      "United States": { visaType: "eVisa", stayDuration: 30 },
      "Canada": { visaType: "eVisa", stayDuration: 30 }
    }
  },
  {
    id: "46",
    name: "Bangladesh",
    isoCode: "bd",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival", stayDuration: 30 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "47",
    name: "Bolivia",
    isoCode: "bo",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival", stayDuration: 90 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 90 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 90 }
    }
  },
  {
    id: "48",
    name: "Burundi",
    isoCode: "bi",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival", stayDuration: 30 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "49",
    name: "Cape Verde",
    isoCode: "cv",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival" },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "50",
    name: "Comoros",
    isoCode: "km",
    visaRequirements: {
      "Indonesia": { visaType: "Visa on Arrival", stayDuration: 45 },
      "United States": { visaType: "Visa on Arrival", stayDuration: 45 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 45 }
    }
  },
  {
    id: "51",
    name: "Congo (Dem. Rep.)",
    isoCode: "cd",
    visaRequirements: {
      "Indonesia": { visaType: "eVisa", stayDuration: 90 },
      "United States": { visaType: "eVisa", stayDuration: 90 },
      "Canada": { visaType: "eVisa", stayDuration: 90 }
    }
  },
  {
    id: "53",
    name: "Netherlands",
    isoCode: "nl",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "54",
    name: "France",
    isoCode: "fr",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "55",
    name: "Afghanistan",
    isoCode: "af",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "56",
    name: "Algeria",
    isoCode: "dz",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "57",
    name: "American Samoa",
    isoCode: "as",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 0 },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "58",
    name: "Andorra",
    isoCode: "ad",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "59",
    name: "Anguilla",
    isoCode: "ai",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "60",
    name: "Argentina",
    isoCode: "ar",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "61",
    name: "Aruba",
    isoCode: "aw",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "62",
    name: "Austria",
    isoCode: "at",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "63",
    name: "Belgium",
    isoCode: "be",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "64",
    name: "Belize",
    isoCode: "bz",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "65",
    name: "Bosnia and Herzegovina",
    isoCode: "ba",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "66",
    name: "Bulgaria",
    isoCode: "bg",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "67",
    name: "Cayman Islands",
    isoCode: "ky",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "68",
    name: "Central African Republic",
    isoCode: "cf",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "69",
    name: "Chad",
    isoCode: "td",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "70",
    name: "China",
    isoCode: "cn",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "71",
    name: "Congo",
    isoCode: "cg",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "72",
    name: "Costa Rica",
    isoCode: "cr",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "73",
    name: "Croatia",
    isoCode: "hr",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "74",
    name: "Cuba",
    isoCode: "cu",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "75",
    name: "Curacao",
    isoCode: "cw",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "76",
    name: "Cyprus",
    isoCode: "cy",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "77",
    name: "Czech Republic",
    isoCode: "cz",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "78",
    name: "Denmark",
    isoCode: "dk",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "79",
    name: "Dominican Republic",
    isoCode: "do",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "80",
    name: "Egypt",
    isoCode: "eg",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa on Arrival", stayDuration: 30 },
      "Canada": { visaType: "Visa on Arrival", stayDuration: 30 }
    }
  },
  {
    id: "81",
    name: "Eritrea",
    isoCode: "er",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa Required" },
      "Canada": { visaType: "Visa Required" }
    }
  },
  {
    id: "82",
    name: "Estonia",
    isoCode: "ee",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "83",
    name: "Eswatini",
    isoCode: "sz",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "84",
    name: "Falkland Islands",
    isoCode: "fk",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 30 },
      "Canada": { visaType: "Visa-Free", stayDuration: 30 }
    }
  },
  {
    id: "85",
    name: "Faroe Islands",
    isoCode: "fo",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  },
  {
    id: "86",
    name: "Finland",
    isoCode: "fi",
    visaRequirements: {
      "Indonesia": { visaType: "Visa Required" },
      "United States": { visaType: "Visa-Free", stayDuration: 90 },
      "Canada": { visaType: "Visa-Free", stayDuration: 90 }
    }
  }
];

export default destinationCountries;