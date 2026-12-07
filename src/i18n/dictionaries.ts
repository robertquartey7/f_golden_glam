import type { Locale } from "@/i18n/locale";

export interface Dictionary {
  common: {
    goBack: string;
    langEnglish: string;
    langSwedish: string;
  };
  nav: {
    book: string;
    services: string;
    gallery: string;
    appointments: string;
  };
  bookingStatus: {
    pending_deposit: string;
    pending_approval: string;
    confirmed: string;
    cancelled: string;
    completed: string;
  };
  home: {
    reviewsSuffix: string;
    gothenburgAtelier: string;
    heroTitle: string;
    heroSubtitleBefore: string;
    heroSubtitleAfter: string;
    bookAppointment: string;
    serviceMenuLabel: string;
    featuredInstallsTitle: string;
    sekCurrency: string;
    noServicesYet: string;
    priceLabel: string;
    bookNow: string;
    studioPoliciesTitle: string;
    policy1: string;
    policy2Before: string;
    policy2Bold: string;
    policy2After: string;
    policy3: string;
    privateAtelierBadge: string;
    footerTagline: string;
    followCta: string;
  };
  book: {
    headerTitle: string;
    selectedTreatment: string;
    stepSelectDate: string;
    loadingAvailability: string;
    chooseDateAriaLabel: string;
    fullBadge: string;
    selectedDatePrefix: string;
    stepAvailableSlots: string;
    noSlotsConfigured: string;
    periodMorning: string;
    periodAfternoon: string;
    periodEvening: string;
    slotBooked: string;
    slotSelected: string;
    slotAvailable: string;
    stepAddOns: string;
    stepClientDetails: string;
    fieldFullName: string;
    fieldFullNamePlaceholder: string;
    fieldPhone: string;
    fieldEmail: string;
    fieldInstagram: string;
    fieldNotes: string;
    fieldNotesPlaceholder: string;
    depositNotice: string;
    reserving: string;
    confirmReserve: string;
    estimatedTotal: string;
    pickADate: string;
    errorNoSlot: string;
    errorNoName: string;
    errorNoPhone: string;
    errorNoEmail: string;
    errorGeneric: string;
    errorNetwork: string;
    errorLoadAvailability: string;
  };
  confirmation: {
    statusHeld: string;
    statusConfirmed: string;
    crownAwaits: string;
    introBefore: string;
    introPending: string;
    introAwaitingApproval: string;
    introConfirmed: string;
    bookingReferenceLabel: string;
    copyCode: string;
    studioLabel: string;
    serviceTotalLabel: string;
    depositReceivedLabel: string;
    depositDueLabel: string;
    remainingBalanceLabel: string;
    dueAtStudio: string;
    payDepositTitle: string;
    payDepositBodyBefore: string;
    payDepositBodyAfter: string;
    noPaymentLinksMsg: string;
    dmLabel: string;
    studioLocationLabel: string;
    prepGuideTitle: string;
    prepItems: { title: string; body: string }[];
    manageAppointment: string;
    returnHome: string;
  };
  lookbook: {
    headerTitle: string;
    verifiedStudioWork: string;
    pageTitle: string;
    introText: string;
    bookThisLook: string;
    footerNote: string;
    looks: { title: string; tags: string[] }[];
  };
  appointments: {
    headerTitle: string;
    introText: string;
    labelReference: string;
    labelPhone: string;
    errorBothRequired: string;
    errorNoMatch: string;
    errorNetwork: string;
    searching: string;
    findMyBooking: string;
    totalLabel: string;
    depositPaidLabel: string;
    depositDueLabel: string;
    viewFullDetails: string;
  };
}

const en: Dictionary = {
  common: {
    goBack: "Go back",
    langEnglish: "English",
    langSwedish: "Swedish",
  },
  nav: {
    book: "Book",
    services: "Services",
    gallery: "Gallery",
    appointments: "Appointments",
  },
  bookingStatus: {
    pending_deposit: "Pending Deposit",
    pending_approval: "Pending Approval",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    completed: "Completed",
  },
  home: {
    reviewsSuffix: "(176+ reviews)",
    gothenburgAtelier: "Gothenburg Atelier",
    heroTitle: "Flawless Frontals & Custom Wig Installs",
    heroSubtitleBefore:
      "Signature HD lace melt, bespoke customization, and razor-sharp styling by master stylist",
    heroSubtitleAfter: "in Bergsjön.",
    bookAppointment: "Book Appointment",
    serviceMenuLabel: "Service Menu",
    featuredInstallsTitle: "Featured Installs",
    sekCurrency: "SEK Currency",
    noServicesYet: "No services are published yet — add some from the admin dashboard.",
    priceLabel: "Price",
    bookNow: "Book Now",
    studioPoliciesTitle: "Studio Policies & Preparation",
    policy1: "Hair must be washed, blow-dried oil-free, and thoroughly detangled before arrival.",
    policy2Before: "New lace wigs must be dropped off at least ",
    policy2Bold: "48 hours prior",
    policy2After: " for custom plucking & bleaching.",
    policy3:
      "Strict 24-hour cancellation policy applies to reschedule without deposit forfeiture.",
    privateAtelierBadge: "Private Atelier",
    footerTagline:
      "Curated wig experiences and flawless HD installs in Bergsjön, Gothenburg. Owned and directed by @{handle}.",
    followCta: "Follow @{handle}",
  },
  book: {
    headerTitle: "Checkout Booking",
    selectedTreatment: "Selected Treatment",
    stepSelectDate: "Select Appointment Date",
    loadingAvailability: "Loading availability…",
    chooseDateAriaLabel: "Choose a date",
    fullBadge: "Full",
    selectedDatePrefix: "Selected date:",
    stepAvailableSlots: "Available Studio Slots",
    noSlotsConfigured: "No slots configured for this date yet.",
    periodMorning: "Morning Sessions",
    periodAfternoon: "Afternoon Sessions",
    periodEvening: "Evening Sessions",
    slotBooked: "Booked",
    slotSelected: "Selected",
    slotAvailable: "Available",
    stepAddOns: "Bespoke Add-Ons",
    stepClientDetails: "Client Reservation Details",
    fieldFullName: "Full Name",
    fieldFullNamePlaceholder: "e.g. Amina Hassan",
    fieldPhone: "Phone",
    fieldEmail: "Email (for confirmation)",
    fieldInstagram: "Instagram Handle (optional)",
    fieldNotes: "Wig Length & Lace Details (optional)",
    fieldNotesPlaceholder: "e.g. 26-inch Raw Virgin 13x6 HD Lace Frontal, needs side part parting",
    depositNotice:
      "A {percent}% deposit ({deposit}) is required. Please contact Golden Glam directly to arrange it outside the website. Your request is confirmed after the owner records the deposit and approves your appointment.",
    reserving: "Reserving…",
    confirmReserve: "Submit Appointment Request",
    estimatedTotal: "Estimated Total",
    pickADate: "Pick a date",
    errorNoSlot: "Please choose an available time slot.",
    errorNoName: "Please enter your full name.",
    errorNoPhone: "Please enter a valid phone number.",
    errorNoEmail: "Please enter a valid email address for booking updates.",
    errorGeneric: "Something went wrong. Please try again.",
    errorNetwork: "Network error — please check your connection and try again.",
    errorLoadAvailability: "Could not load availability. Please refresh.",
  },
  confirmation: {
    statusHeld: "Reservation Held",
    statusConfirmed: "Reservation Confirmed",
    crownAwaits: "Your Crown Awaits ✨",
    introBefore: "We've reserved your chair at {studioLabel}.",
    introPending: "Your request is received. Contact Golden Glam to arrange the deposit outside the website. The owner will approve your appointment after recording it.",
    introAwaitingApproval: "Your deposit is received. Your appointment is waiting for admin approval.",
    introConfirmed: "Your flawless install is secured.",
    bookingReferenceLabel: "Booking Reference",
    copyCode: "Copy code",
    studioLabel: "Studio",
    serviceTotalLabel: "Service & Customization Total",
    depositReceivedLabel: "Deposit Received",
    depositDueLabel: "Deposit Due",
    remainingBalanceLabel: "Remaining Balance",
    dueAtStudio: "Due at studio",
    payDepositTitle: "Arrange Your Deposit Offline",
    payDepositBodyBefore: "Contact Golden Glam directly to arrange the requested deposit of {amount}. Quote reference",
    payDepositBodyAfter: "Deposits are handled outside the website. Your request remains pending until the owner records the deposit and approves your appointment.",
    noPaymentLinksMsg:
      "Arrange the deposit directly with Golden Glam. Deposits are received and recorded by the owner outside this website.",
    dmLabel: "DM",
    studioLocationLabel: "Studio Location",
    prepGuideTitle: "Client Preparation Guide",
    prepItems: [
      {
        title: "Clean, Blow-Dried Hair",
        body: "Arrive with hair fully washed, blow-dried straight, and free of heavy oils or butters for flat braid foundation.",
      },
      {
        title: "48hr Advance Wig Drop-Off",
        body: "Lace must be handed in at least 48 hours prior for knot bleaching, tint matching, and customized hairline plucking.",
      },
      {
        title: "Punctuality & Guests",
        body: "To preserve an intimate boutique atmosphere, no extra guests are permitted. A grace period of 15 minutes applies.",
      },
    ],
    manageAppointment: "Manage My Appointment",
    returnHome: "Return to Home",
  },
  lookbook: {
    headerTitle: "The Lookbook",
    verifiedStudioWork: "Verified Studio Work",
    pageTitle: "Gothenburg Client Installs",
    introText:
      "A curated look at recent melts, closures, and frontal customizations from the Bergsjön studio.",
    bookThisLook: "Book This Look",
    footerNote: "Every look is styled and photographed in-studio — no filters on the lace melt.",
    looks: [
      {
        title: "Auburn Silk Press Melt",
        tags: ["Custom Tint Lace", "Heat Shield Treatment", "Hot Comb Flattening"],
      },
      {
        title: "Jet Black Seamless Closure",
        tags: ["Glue-less Fit Option", "Knot Sealing", "Long-Lasting Curls"],
      },
      {
        title: "Honey Blonde Custom Frontal",
        tags: ["Dimensional Color Tone", "Custom Pre-plucking", "Lace Melting Band"],
      },
      {
        title: "Baby Braid Detail",
        tags: ["Custom Pre-plucking", "Lace Melting Band", "Studio Install"],
      },
    ],
  },
  appointments: {
    headerTitle: "My Appointments",
    introText:
      "Look up your booking with the reference code from your confirmation email or SMS, along with the phone number you booked with.",
    labelReference: "Booking Reference",
    labelPhone: "Phone Number",
    errorBothRequired: "Please enter both your booking reference and phone number.",
    errorNoMatch: "No matching booking found.",
    errorNetwork: "Network error — please try again.",
    searching: "Searching…",
    findMyBooking: "Find My Booking",
    totalLabel: "Total",
    depositPaidLabel: "Deposit paid",
    depositDueLabel: "Deposit due {amount}",
    viewFullDetails: "View Full Details",
  },
};

const sv: Dictionary = {
  common: {
    goBack: "Tillbaka",
    langEnglish: "Engelska",
    langSwedish: "Svenska",
  },
  nav: {
    book: "Boka",
    services: "Tjänster",
    gallery: "Galleri",
    appointments: "Bokningar",
  },
  bookingStatus: {
    pending_deposit: "Väntar på deposition",
    pending_approval: "Väntar på godkännande",
    confirmed: "Bekräftad",
    cancelled: "Avbokad",
    completed: "Genomförd",
  },
  home: {
    reviewsSuffix: "(176+ recensioner)",
    gothenburgAtelier: "Ateljé i Göteborg",
    heroTitle: "Felfria frontaler & skräddarsydda peruckinstallationer",
    heroSubtitleBefore:
      "Signatur-HD-spetssmältning, skräddarsydd anpassning och skarp styling av vår mästarstylist",
    heroSubtitleAfter: "i Bergsjön.",
    bookAppointment: "Boka tid",
    serviceMenuLabel: "Tjänstemeny",
    featuredInstallsTitle: "Utvalda installationer",
    sekCurrency: "Pris i SEK",
    noServicesYet: "Inga tjänster är publicerade ännu — lägg till några i adminpanelen.",
    priceLabel: "Pris",
    bookNow: "Boka nu",
    studioPoliciesTitle: "Studiopolicy & förberedelser",
    policy1: "Håret ska vara tvättat, fönat oljefritt och ordentligt utrett innan ankomst.",
    policy2Before: "Nya spetsperuker måste lämnas in senast ",
    policy2Bold: "48 timmar innan",
    policy2After: " för anpassad plockning och blekning.",
    policy3: "Sträng 24-timmarsregel gäller vid ombokning för att inte förlora handpenningen.",
    privateAtelierBadge: "Privat ateljé",
    footerTagline:
      "Skräddarsydda peruckupplevelser och felfria HD-installationer i Bergsjön, Göteborg. Ägs och drivs av @{handle}.",
    followCta: "Följ @{handle}",
  },
  book: {
    headerTitle: "Slutför bokning",
    selectedTreatment: "Vald behandling",
    stepSelectDate: "Välj datum för din tid",
    loadingAvailability: "Laddar lediga tider…",
    chooseDateAriaLabel: "Välj ett datum",
    fullBadge: "Fullbokad",
    selectedDatePrefix: "Valt datum:",
    stepAvailableSlots: "Lediga tider i studion",
    noSlotsConfigured: "Inga tider är inlagda för det här datumet ännu.",
    periodMorning: "Förmiddag",
    periodAfternoon: "Eftermiddag",
    periodEvening: "Kväll",
    slotBooked: "Bokad",
    slotSelected: "Vald",
    slotAvailable: "Ledig",
    stepAddOns: "Skräddarsydda tillägg",
    stepClientDetails: "Dina kontaktuppgifter",
    fieldFullName: "Fullständigt namn",
    fieldFullNamePlaceholder: "t.ex. Amina Hassan",
    fieldPhone: "Telefon",
    fieldEmail: "E-post (för bekräftelse)",
    fieldInstagram: "Instagram-användarnamn (valfritt)",
    fieldNotes: "Perucklängd & spetsdetaljer (valfritt)",
    fieldNotesPlaceholder: "t.ex. 26-tums Raw Virgin 13x6 HD-spetsfrontal, behöver mittbena",
    depositNotice:
      "En handpenning på {percent}% ({deposit}) krävs. Kontakta Golden Glam direkt för att ordna den utanför webbplatsen. Din bokning bekräftas när ägaren har registrerat handpenningen och godkänt tiden.",
    reserving: "Reserverar…",
    confirmReserve: "Skicka tidsförfrågan",
    estimatedTotal: "Beräknat totalpris",
    pickADate: "Välj ett datum",
    errorNoSlot: "Välj en ledig tid.",
    errorNoName: "Ange ditt fullständiga namn.",
    errorNoPhone: "Ange ett giltigt telefonnummer.",
    errorNoEmail: "Ange en giltig e-postadress för bokningsuppdateringar.",
    errorGeneric: "Något gick fel. Försök igen.",
    errorNetwork: "Nätverksfel — kontrollera din anslutning och försök igen.",
    errorLoadAvailability: "Kunde inte ladda lediga tider. Uppdatera sidan.",
  },
  confirmation: {
    statusHeld: "Reservation gjord",
    statusConfirmed: "Bokning bekräftad",
    crownAwaits: "Din krona väntar ✨",
    introBefore: "Vi har reserverat din stol hos {studioLabel}.",
    introPending: "Vi har tagit emot din förfrågan. Kontakta Golden Glam för att ordna handpenningen utanför webbplatsen. Ägaren godkänner din tid när betalningen har registrerats.",
    introAwaitingApproval: "Din handpenning är mottagen. Din tid väntar på godkännande.",
    introConfirmed: "Din felfria installation är säkrad.",
    bookingReferenceLabel: "Bokningsreferens",
    copyCode: "Kopiera kod",
    studioLabel: "Studio",
    serviceTotalLabel: "Tjänst & tillägg totalt",
    depositReceivedLabel: "Handpenning mottagen",
    depositDueLabel: "Handpenning ej betald",
    remainingBalanceLabel: "Kvarstående belopp",
    dueAtStudio: "Betalas i studion",
    payDepositTitle: "Ordna handpenningen utanför webbplatsen",
    payDepositBodyBefore: "Kontakta Golden Glam direkt för att ordna handpenningen på {amount}. Ange referensen",
    payDepositBodyAfter: "Handpenningar hanteras utanför webbplatsen. Din förfrågan väntar tills ägaren har registrerat betalningen och godkänt tiden.",
    noPaymentLinksMsg:
      "Ordna handpenningen direkt med Golden Glam. Ägaren tar emot och registrerar handpenningar utanför webbplatsen.",
    dmLabel: "Skicka DM",
    studioLocationLabel: "Studions adress",
    prepGuideTitle: "Förberedelser inför ditt besök",
    prepItems: [
      {
        title: "Rent, fönat hår",
        body: "Kom med håret nytvättat, fönat rakt och fritt från tunga oljor eller pomador för en jämn flätgrund.",
      },
      {
        title: "Lämna in peruken 48 timmar innan",
        body: "Spets måste lämnas in minst 48 timmar innan för blekning av knutar, tonmatchning och anpassad plockning av hårfästet.",
      },
      {
        title: "Punktlighet & besök",
        body: "För att bevara en intim boutique-känsla tillåts inga medföljande gäster. En marginal på 15 minuter gäller.",
      },
    ],
    manageAppointment: "Hantera min bokning",
    returnHome: "Tillbaka till startsidan",
  },
  lookbook: {
    headerTitle: "Lookbook",
    verifiedStudioWork: "Verifierat studioarbete",
    pageTitle: "Installationer från Göteborg",
    introText:
      "Ett urval av senaste smältningarna, closures och frontalanpassningarna från studion i Bergsjön.",
    bookThisLook: "Boka den här looken",
    footerNote: "Varje look är stylad och fotograferad i studion — inga filter på spetssmältningen.",
    looks: [
      {
        title: "Auburn silkespress-smältning",
        tags: ["Anpassad spetstoning", "Värmeskydd", "Plattång-finish"],
      },
      {
        title: "Helsvart sömlös closure",
        tags: ["Limfri passform", "Förseglade knutar", "Långvariga lockar"],
      },
      {
        title: "Honungsblond anpassad frontal",
        tags: ["Dimensionell färgton", "Anpassad förplockning", "Spetssmältningsband"],
      },
      {
        title: "Detalj med minifläta",
        tags: ["Anpassad förplockning", "Spetssmältningsband", "Studioinstallation"],
      },
    ],
  },
  appointments: {
    headerTitle: "Mina bokningar",
    introText:
      "Slå upp din bokning med referenskoden från din bekräftelse via e-post eller sms, tillsammans med telefonnumret du bokade med.",
    labelReference: "Bokningsreferens",
    labelPhone: "Telefonnummer",
    errorBothRequired: "Ange både din bokningsreferens och ditt telefonnummer.",
    errorNoMatch: "Ingen matchande bokning hittades.",
    errorNetwork: "Nätverksfel — försök igen.",
    searching: "Söker…",
    findMyBooking: "Hitta min bokning",
    totalLabel: "Totalt",
    depositPaidLabel: "Handpenning betald",
    depositDueLabel: "Handpenning ej betald, {amount}",
    viewFullDetails: "Visa alla detaljer",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, sv };
