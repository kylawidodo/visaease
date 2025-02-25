export type VisaChecklist = {
    [country: string]: {
      [visaType: string]: {
        completed: any;
        id: number;
        title: string;
        subtitle: string;
        downloadLink?: string;
      }[];
    };
  };
  
  // ✅ Visa checklists organized by country
  export const visaChecklists: VisaChecklist = {
    Netherlands: {
      "Short-stay Schengen Visa": [
        {
            id: 1, title: "Check Eligibility", subtitle: "Ensure you meet all visa requirements.",
            completed: undefined
        },
        {
            id: 2, title: "Download Visa Form", subtitle: "Download and fill out the application form.", downloadLink: "https://consular.mfaservices.nl/?lang=en",
            completed: undefined
        },
        {
            id: 3, title: "Book Appointment", subtitle: "Schedule an appointment at the consulate.",
            completed: undefined
        },
        {
            id: 4, title: "Prepare Documents", subtitle: "Gather all necessary documents such as passport, photos, and bank statements.",
            completed: undefined
        },
        {
            id: 5, title: "Submit Application", subtitle: "Visit the consulate and submit your application.",
            completed: undefined
        },
      ],
      "Airport Transit Visa": [
        {
            id: 1, title: "Check Eligibility", subtitle: "Ensure you need an airport transit visa.",
            completed: undefined
        },
        {
            id: 2, title: "Download Visa Form", subtitle: "Fill out the required transit visa form.", downloadLink: "https://consular.mfaservices.nl/?lang=en",
            completed: undefined
        },
        {
            id: 3, title: "Prepare Documents", subtitle: "Gather passport, flight tickets, and visa for final destination.",
            completed: undefined
        },
        {
            id: 4, title: "Submit Application", subtitle: "Visit the Dutch consulate or embassy to submit the application.",
            completed: undefined
        },
      ],
    },
    France: {
      "Short-stay Schengen Visa": [
        {
            id: 1, title: "Verify Eligibility", subtitle: "Check if you need a Schengen visa for France.",
            completed: undefined
        },
        {
            id: 2, title: "Complete Application Form", subtitle: "Download and fill out the visa form.",
            completed: undefined
        },
        {
            id: 3, title: "Book an Appointment", subtitle: "Schedule an appointment at the nearest consulate.",
            completed: undefined
        },
        {
            id: 4, title: "Gather Required Documents", subtitle: "Collect all necessary documents like bank statements and passport.",
            completed: undefined
        },
        {
            id: 5, title: "Submit Application", subtitle: "Visit the consulate to submit your visa application.",
            completed: undefined
        },
      ],
    },
  };
  