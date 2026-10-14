// MOCK DATA — replace with real API responses

/** Open sales quotes linked to customer records (Customers list portfolio strip). */
export type CustomerOpenQuote = {
  id: string;
  customerId: string;
  totalPence: number;
};

export const OPEN_CUSTOMER_QUOTES: CustomerOpenQuote[] = [
  { id: "SQ-1904", customerId: "cus-14", totalPence: 740_000 },
  { id: "SQ-2088", customerId: "cus-02", totalPence: 125_000 },
  { id: "SQ-2091", customerId: "cus-06", totalPence: 89_000 },
  { id: "SQ-2094", customerId: "cus-11", totalPence: 42_500 },
];
