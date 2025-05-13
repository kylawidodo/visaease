// // //created by ChatGPT
// // // This code is a parser for Machine Readable Zone (MRZ) data from passports.
// // // It supports two formats: TD3 (44 characters, 2 lines) and TD1 (30 characters, 3 lines).
export type MRZData = TD3 | TD1;

export interface TD3 {
  type: "TD3";
  document_type: string;
  issuing_country: string;
  last_name: string;
  first_name: string;
  passport_number: string;
  passport_number_check_digit: string;
  nationality: string;
  date_of_birth: string;
  date_of_birth_check_digit: string;
  sex: string;
  expiration_date: string;
  expiration_date_check_digit: string;
  personal_number: string;
  personal_number_check_digit: string;
  final_check_digit: string;
}

export interface TD1 {
  type: "TD1";
  document_type: string;
  issuing_country: string;
  document_number: string;
  document_number_check_digit: string;
  optional_data_1: string;
  date_of_birth: string;
  date_of_birth_check_digit: string;
  sex: string;
  expiration_date: string;
  expiration_date_check_digit: string;
  nationality: string;
  optional_data_2: string;
  final_check_digit: string;
  last_name: string;
  first_name: string;
}

export function parseMRZ(mrz: string): MRZData {
  const lines = mrz
    .trim()
    .split(/\n|\r/)
    .map((line) => line.trim());

  if (lines.length === 2 && lines[0].length === 44 && lines[1].length === 44) {
    return parseTD3(lines);
  } else if (lines.length === 3 && lines.every((line) => line.length === 30)) {
    return parseTD1(lines);
  } else {
    throw new Error(
      "Unsupported MRZ format. Expected TD3 (2×44) or TD1 (3×30)"
    );
  }
}

function parseTD3([line1, line2]: string[]): TD3 {
  const documentType = line1.substring(0, 1);
  const issuingCountry = line1.substring(2, 5);
  const nameSection = line1.substring(5);
  const [lastNameRaw, firstNameRaw] = nameSection.split("<<");
  const lastName = lastNameRaw.replace(/</g, " ").trim();
  const firstName = firstNameRaw.replace(/</g, " ").trim();

  const passportNumber = line2.substring(0, 9).replace(/</g, "");
  const passportNumberCheckDigit = line2.substring(9, 10);
  const nationality = line2.substring(10, 13);
  const birthDate = formatDate(line2.substring(13, 19));
  const birthCheckDigit = line2.substring(19, 20);
  const sex = line2.substring(20, 21);
  const expiryDate = formatDate(line2.substring(21, 27));
  const expiryCheckDigit = line2.substring(27, 28);
  const personalNumber = line2.substring(28, 42).replace(/</g, "");
  const personalNumberCheckDigit = line2.substring(42, 43);
  const finalCheckDigit = line2.substring(43, 44);

  return {
    type: "TD3",
    document_type: documentType,
    issuing_country: issuingCountry,
    last_name: toTitleCase(lastName),
    first_name: toTitleCase(firstName),
    passport_number: passportNumber,
    passport_number_check_digit: passportNumberCheckDigit,
    nationality,
    date_of_birth: birthDate,
    date_of_birth_check_digit: birthCheckDigit,
    sex: sex,
    expiration_date: expiryDate,
    expiration_date_check_digit: expiryCheckDigit,
    personal_number: personalNumber,
    personal_number_check_digit: personalNumberCheckDigit,
    final_check_digit: finalCheckDigit,
  };
}

function parseTD1([line1, line2, line3]: string[]): TD1 {
  const documentType = line1.substring(0, 1);
  const issuingCountry = line1.substring(2, 5);
  const documentNumber = line1.substring(5, 14).replace(/</g, "");
  const documentNumberCheckDigit = line1.substring(14, 15);
  const optionalData1 = line1.substring(15, 30).replace(/</g, "");

  const birthDate = formatDate(line2.substring(0, 6));
  const birthCheckDigit = line2.substring(6, 7);
  const sex = line2.substring(7, 8);
  const expiryDate = formatDate(line2.substring(8, 14));
  const expiryCheckDigit = line2.substring(14, 15);
  const nationality = line2.substring(15, 18);
  const optionalData2 = line2.substring(18, 29).replace(/</g, "");
  const finalCheckDigit = line2.substring(29, 30);

  const [lastNameRaw, firstNameRaw] = line3.split("<<");
  const lastName = lastNameRaw.replace(/</g, " ").trim();
  const firstName = firstNameRaw.replace(/</g, " ").trim();

  return {
    type: "TD1",
    document_type: documentType,
    issuing_country: issuingCountry,
    document_number: documentNumber,
    document_number_check_digit: documentNumberCheckDigit,
    optional_data_1: optionalData1,
    date_of_birth: birthDate,
    date_of_birth_check_digit: birthCheckDigit,
    sex: sex,
    expiration_date: expiryDate,
    expiration_date_check_digit: expiryCheckDigit,
    nationality,
    optional_data_2: optionalData2,
    final_check_digit: finalCheckDigit,
    last_name: toTitleCase(lastName),
    first_name: toTitleCase(firstName),
  };
}

// Formats YYMMDD to YYYY-MM-DD
function formatDate(d: string): string {
  const year = parseInt(d.substring(0, 2), 10);
  const month = d.substring(2, 4);
  const day = d.substring(4, 6);
  const fullYear = year > 30 ? `19${year}` : `20${year}`;
  return `${fullYear}-${month}-${day}`;
}

function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) =>
      word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ""
    )
    .join(" ");
}
