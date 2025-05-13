// //created by ChatGPT
// // This code is a parser for Machine Readable Zone (MRZ) data from passports.
// // It supports two formats: TD3 (44 characters, 2 lines) and TD1 (30 characters, 3 lines).

// export function parseMRZ(raw: string) {
//   const lines = raw
//     .trim()
//     .split(/\n|\r/)
//     .map((l) => l.trim());

//   if (lines.length === 2 && lines[0].length === 44 && lines[1].length === 44) {
//     return parseTD3(lines);
//   } else if (lines.length === 3 && lines.every((l) => l.length === 30)) {
//     return parseTD1(lines);
//   } else {
//     throw new Error("Unrecognized MRZ format (expected TD3 or TD1).");
//   }
// }

// function parseTD3([l1, l2]: string[]) {
//   const [lastNameRaw, firstNameRaw] = l1.substring(5).split("<<");
//   const passportNumber = l2.substring(0, 9);
//   const dob = l2.substring(13, 19);
//   const expiry = l2.substring(21, 27);
//   const personalNumber = l2.substring(28, 42);

//   return {
//     format: "TD3",
//     document_type: l1.substring(0, 1),
//     issuing_country: l1.substring(2, 5),
//     last_name: lastNameRaw.replace(/</g, " ").trim(),
//     first_name: firstNameRaw.replace(/</g, " ").trim(),
//     passport_number: passportNumber.replace(/</g, ""),
//     passport_number_check_digit: l2[9],
//     passport_number_valid: checkDigit(passportNumber) === l2[9],
//     nationality: l2.substring(10, 13),
//     date_of_birth: formatDate(dob),
//     date_of_birth_check_digit: l2[19],
//     date_of_birth_valid: checkDigit(dob) === l2[19],
//     sex: l2[20],
//     expiration_date: formatDate(expiry),
//     expiration_date_check_digit: l2[27],
//     expiration_date_valid: checkDigit(expiry) === l2[27],
//     personal_number: personalNumber.replace(/</g, ""),
//     personal_number_check_digit: l2[42],
//     personal_number_valid: checkDigit(personalNumber) === l2[42],
//     final_check_digit: l2[43],
//     final_check_digit_valid:
//       checkDigit(
//         passportNumber +
//           l2[9] +
//           l2.substring(13, 20) +
//           expiry +
//           l2[27] +
//           personalNumber +
//           l2[42]
//       ) === l2[43],
//   };
// }

// function parseTD1([l1, l2, l3]: string[]) {
//   const [lastNameRaw, firstNameRaw] = l1.substring(5).split("<<");
//   const documentNumber = l2.substring(0, 9);
//   const dob = l3.substring(0, 6);
//   const expiry = l3.substring(8, 14);

//   return {
//     format: "TD1",
//     document_type: l1.substring(0, 1),
//     issuing_country: l1.substring(2, 5),
//     last_name: lastNameRaw.replace(/</g, " ").trim(),
//     first_name: firstNameRaw.replace(/</g, " ").trim(),
//     document_number: documentNumber.replace(/</g, ""),
//     document_number_check_digit: l2[9],
//     document_number_valid: checkDigit(documentNumber) === l2[9],
//     optional_data_1: l2.substring(10, 20).replace(/</g, ""),
//     birth_date: formatDate(dob),
//     birth_date_check_digit: l3[6],
//     birth_date_valid: checkDigit(dob) === l3[6],
//     sex: l3[7],
//     expiration_date: formatDate(expiry),
//     expiration_date_check_digit: l3[14],
//     expiration_date_valid: checkDigit(expiry) === l3[14],
//     nationality: l3.substring(15, 18),
//     optional_data_2: l3.substring(18, 29).replace(/</g, ""),
//     final_check_digit: l3[29],
//     final_check_digit_valid:
//       checkDigit(
//         documentNumber +
//           l2[9] +
//           l2.substring(10, 20) +
//           dob +
//           l3[6] +
//           expiry +
//           l3[14] +
//           l3.substring(18, 29)
//       ) === l3[29],
//   };
// }

// function formatDate(d: string): string {
//   const year = parseInt(d.substring(0, 2), 10);
//   const month = d.substring(2, 4);
//   const day = d.substring(4, 6);
//   const fullYear = year > 30 ? `19${year}` : `20${year}`;
//   return `${fullYear}-${month}-${day}`;
// }

// // ICAO 9303 MRZ check digit algorithm
// function checkDigit(data: string): string {
//   const weights = [7, 3, 1];
//   const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ<";
//   let sum = 0;
//   for (let i = 0; i < data.length; i++) {
//     const c = data[i];
//     const val = chars.indexOf(c);
//     sum += (val >= 0 ? val : 0) * weights[i % 3];
//   }
//   return (sum % 10).toString();
// }

export function parseMRZ(mrz: string) {
  const lines = mrz
    .trim()
    .split(/\n|\r/)
    .map((line) => line.trim());

  if (lines.length !== 2 || lines[0].length !== 44 || lines[1].length !== 44) {
    throw new Error("Invalid MRZ format for TD3 (2 lines of 44 characters)");
  }

  const [line1, line2] = lines;

  // Line 1
  const documentType = line1.substring(0, 1);
  const issuingCountry = line1.substring(2, 5);
  const nameSection = line1.substring(5);
  const [lastNameRaw, firstNameRaw] = nameSection.split("<<");
  const lastName = lastNameRaw.replace(/</g, " ").trim();
  const firstName = firstNameRaw.replace(/</g, " ").trim();

  // Line 2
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
    document_type: documentType,
    issuing_country: issuingCountry,
    last_name: lastName,
    first_name: firstName,
    passport_number: passportNumber,
    passport_number_check_digit: passportNumberCheckDigit,
    nationality: nationality,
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

// Helper to format YYMMDD → YYYY-MM-DD
function formatDate(d: string): string {
  const year = parseInt(d.substring(0, 2), 10);
  const month = d.substring(2, 4);
  const day = d.substring(4, 6);
  const fullYear = year > 30 ? `19${year}` : `20${year}`;
  return `${fullYear}-${month}-${day}`;
}
