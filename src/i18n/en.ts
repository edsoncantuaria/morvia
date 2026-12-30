const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

export const en = {
  month: (anoMes: string) => {
    const [y, m] = anoMes.split("-").map(Number);
    return `${MONTHS[m - 1]} ${y}`;
  },
  date: (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  },
  meta: {
    title: "Morvia — the landlord's monthly rent ledger",
    description:
      "Offline rent ledger: monthly installments, partial payments and verifiable numbered receipts. No account, no server.",
  },
  nav: {
    comparison: "Comparison",
    features: "Features",
    open: "Open ledger",
    back: "Back to overview",
    language: "Language",
    sections: "Sections",
    home: "Morvia home",
  },
  landing: {
    title: "Rent day, fully accounted for.",
    lead: "Installments, partial payments and numbered receipts in one offline ledger. No account and no fees.",
    looseTitle: "Loose spreadsheet & chat",
    pains: [
      [
        "Partial payment lost in chat",
        "“Sent half today, the rest on Friday” — buried under 40 newer messages.",
      ],
      [
        "Receipt copied by hand",
        "Last month's file reused, with the old date and the wrong amount in words.",
      ],
      [
        "Adjustment forgotten",
        "The new rent was agreed months ago; the spreadsheet still bills the old one.",
      ],
    ],
    morviaTitle: "Morvia monthly ledger",
    pickMonth: "Billing period",
    due: "Rent due",
    received: "Received",
    balance: "Balance",
    noReceipt: "Receipt is issued as soon as a payment is recorded.",
    featuresTitle: "Three jobs, done properly",
    features: [
      [
        "Installments & partial payments",
        "Every month is generated from the contract. Record the full amount, half or any part, and the balance stays in sight.",
      ],
      [
        "Verifiable numbered receipts",
        "Amount in words, issuer, period and a short integrity code that changes if any field changes.",
      ],
      [
        "100% local backup",
        "Data stays in this browser. Export a JSON file and preview it before restoring.",
      ],
    ],
    ctaTitle: "Start with the first property.",
    footer: "Offline rent ledger. No tax or rent-index calculation.",
  },
  app: {
    title: "Ledger",
    tabs: {
      ledger: "Ledger",
      properties: "Properties & Contracts",
      archive: "Receipts & Backup",
    },
    local: "Saved only in this browser",
  },
  status: {
    paid: "Paid",
    partial: "Partial",
    open: "Open",
    overdue: "Overdue",
  },
  filter: {
    label: "Filter by status",
    all: "All",
    paid: "Paid",
    partial: "Partial",
    open: "Open",
  },
  stamp: "PAID",
  kpi: {
    due: "Due this month",
    received: "Received this month",
    open: "Open this year",
    year: "Received this year",
  },
  methods: {
    pix: "Pix",
    transfer: "Bank transfer",
    cash: "Cash",
    bankslip: "Bank slip",
  },
  reasons: {
    annual: "Agreed annual adjustment",
    renewal: "Contract renewal",
    agreement: "Agreement between the parties",
  },
  ledger: {
    property: "Property",
    dueOn: "Due",
    balance: "Balance",
    received: "Received",
    receive: "Record payment",
    receipt: "Receipt",
    perMonth: "/month",
    noMatch: "No billing period with this status.",
    noContract: "This property has no contract yet.",
    emptyTitle: "The ledger is empty",
    emptyText:
      "Add a property, then a contract, and every month shows up here.",
    addFirst: "Add first property",
    sample: "Load sample ledger",
  },
  properties: {
    title: "Properties & contracts",
    newProperty: "New property",
    newContract: "New contract",
    adjust: "Adjust rent",
    landlord: "Landlord details",
    noLandlord: "Landlord not filled in yet.",
    none: "No properties yet.",
    noContract: "No contract yet.",
    previous: "Replaced contract",
    since: "from",
    months: "months",
    dueDay: "due day",
  },
  archive: {
    title: "Issued receipts",
    search: "Search receipts",
    searchHint: "Number, tenant, property or code",
    none: "No receipts issued yet.",
    noMatch: "No receipt matches the search.",
    view: "View",
    backup: "Backup",
    backupText: "The ledger lives only in this browser. Keep a copy.",
    export: "Export JSON",
    import: "Import JSON",
    erase: "Erase ledger",
  },
  receipt: {
    title: "Rent receipt",
    number: "No.",
    code: "Integrity code",
    issuer: "Issuer (landlord)",
    property: "Property",
    period: "Billing period",
    issued: "Date",
    signature: "landlord",
    print: "Print / PDF",
    copy: "Copy text",
    none: "No receipt selected.",
    noneText: "Record a payment or open a receipt.",
    body: (
      d: Record<
        | "locador"
        | "inquilino"
        | "valor"
        | "extenso"
        | "mes"
        | "imovel"
        | "endereco"
        | "forma",
        string
      >,
    ) =>
      `${d.locador} received from ${d.inquilino} the amount of ${d.valor} (${d.extenso}) as rent for ${d.mes} for the property ${d.imovel}, ${d.endereco}, paid by ${d.forma}.`,
    partial: (balance: string) =>
      `Partial payment. Balance still open for the period: ${balance}.`,
  },
  form: {
    cancel: "Cancel",
    required: "Required field.",
    propertyTitle: "New property",
    propertyHelp: "Name, address and city are printed on the receipt.",
    name: "Property name",
    nameHint: "E.g. Apartment 12",
    address: "Address",
    addressHint: "Street, number",
    city: "City / state",
    cityHint: "E.g. Campinas/SP",
    saveProperty: "Add property",
    contractTitle: "New contract",
    contractHelp:
      "Billing periods are generated month by month from the first one.",
    property: "Property",
    noProperty: "No property registered yet.",
    tenant: "Tenant",
    tenantHint: "Full name",
    doc: "CPF / CNPJ (optional)",
    phone: "Phone (optional)",
    rent: "Monthly rent (R$)",
    day: "Due day",
    start: "First period (MM/YYYY)",
    count: "Number of months",
    saveContract: "Generate periods",
    receiveTitle: (month: string) => `Payment for ${month}`,
    howMuch: "Amount received",
    full: "Full",
    half: "Half",
    other: "Other amount",
    partial: "partial",
    amount: "Value received (R$)",
    method: "Payment method",
    date: "Payment date (DD/MM/YYYY)",
    landlord: "Landlord name",
    saveReceive: "Confirm payment",
    adjustTitle: "Adjust rent",
    adjustHelp:
      "No index is calculated: enter the new amount and the first period it applies to.",
    contract: "Contract",
    newRent: "New monthly rent (R$)",
    from: "Applies from (MM/YYYY)",
    reason: "Recorded reason",
    saveAdjust: "Record adjustment",
    landlordTitle: "Landlord details",
    landlordHelp: "Used on the receipts issued from now on.",
    landlordName: "Landlord name",
    landlordDoc: "Landlord CPF / CNPJ (optional)",
    landlordPhone: "Landlord phone (optional)",
    save: "Save",
    importTitle: "Check the backup",
    importHelp: "Confirming replaces the current ledger with the file below.",
    countProperties: "Properties",
    countContracts: "Contracts",
    countReceipts: "Receipts",
    hash: "Integrity hash",
    confirmImport: "Confirm & import",
    eraseTitle: "Erase the whole ledger?",
    eraseHelp:
      "Properties, contracts and receipts are removed from this browser. This cannot be undone without a backup.",
    confirmErase: "Erase everything",
    errAmount: "Enter a valid amount, e.g. 1,850.00.",
    errRange: (max: string) => `Enter an amount up to ${max}.`,
    errDate: "Enter a valid date as DD/MM/YYYY.",
    errMonth: "Use MM/YYYY.",
    errDay: "Day from 1 to 31.",
    errMonths: "From 1 to 60 months.",
  },
  toast: {
    property: (name: string) => `Property ${name} added.`,
    contract: (n: number, name: string) =>
      `${n} billing periods generated for ${name}.`,
    paid: (month: string) => `${month} paid in full. Receipt issued.`,
    partial: (balance: string) =>
      `Partial payment recorded. Balance: ${balance}.`,
    adjust: (value: string, month: string) =>
      `Rent adjusted to ${value} from ${month}.`,
    landlord: "Landlord details saved.",
    copied: "Receipt text copied.",
    copyFail: "Copying is not available in this browser.",
    printing: "Print dialog opened.",
    exported: (hash: string) => `Backup exported. Hash ${hash}.`,
    imported: "Backup imported.",
    badFile: "Invalid file: a JSON backup exported by Morvia is expected.",
    sample: "Sample ledger loaded.",
    erased: "Ledger erased.",
    saveFail: "The browser refused to save. Export a backup now.",
    corrupt: "Saved data could not be read. A copy was kept in this browser.",
  },
};

export type Dicionario = typeof en;
