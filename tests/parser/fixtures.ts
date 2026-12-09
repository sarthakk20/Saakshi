export const parserFixtures = [
  {
    name: "Swiggy UPI payment",
    rawPayload: "Rs.450.00 debited from account to swiggy@oksbi",
    expectedAmountPaise: 45000,
    expectedMerchant: "Swiggy",
    expectedCategory: "food",
  },
  {
    name: "MSEB Power payment",
    rawPayload: "Paid INR 1280 to MSEB Power via UPI Ref 123456",
    expectedAmountPaise: 128000,
    expectedMerchant: "MSEB Power",
    expectedCategory: "utilities",
  },
  {
    name: "Amazon Pay purchase",
    rawPayload: "You paid Amazon Pay India Rs.2,499.00 using @okaxis",
    expectedAmountPaise: 249900,
    expectedMerchant: "Amazon Pay India",
    expectedCategory: "shopping",
  },
  {
    name: "Maid payment",
    rawPayload: "UPI payment of INR 600 to maid-sunita@paytm Successful",
    expectedAmountPaise: 60000,
    expectedMerchant: "Sunita",
    expectedCategory: "household",
  },
  {
    name: "IRCTC ticket booking",
    rawPayload: "IRCTC ticket booking Rs.1850 successful",
    expectedAmountPaise: 185000,
    expectedMerchant: "IRCTC",
    expectedCategory: "travel",
  },
  {
    name: "Apollo Pharmacy purchase",
    rawPayload: "Apollo Pharmacy Rs.420",
    expectedAmountPaise: 42000,
    expectedMerchant: "Apollo Pharmacy",
    expectedCategory: "healthcare",
  },
];
