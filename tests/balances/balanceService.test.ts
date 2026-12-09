
import test from "node:test";
import assert from "node:assert/strict";

import { calculateNets } from "../../src/lib/services/balanceService";

test("calculates debts from agreed proposal shares", () => {
  const nets = calculateNets(
    [
      {
        payerId: "A",
        shares: [
          { userId: "A", amountPaise: 5000, involved: true },
          { userId: "B", amountPaise: 3000, involved: true },
          { userId: "C", amountPaise: 2000, involved: true },
        ],
      },
    ],
    []
  );

  assert.deepEqual(nets, [
    { fromUserId: "B", toUserId: "A", amountPaise: 3000 },
    { fromUserId: "C", toUserId: "A", amountPaise: 2000 },
  ]);
});

test("subtracts partial settlements", () => {
  const nets = calculateNets(
    [
      {
        payerId: "A",
        shares: [
          { userId: "A", amountPaise: 5000, involved: true },
          { userId: "B", amountPaise: 5000, involved: true },
        ],
      },
    ],
    [{ fromUserId: "B", toUserId: "A", amountPaise: 2000 }]
  );

  assert.deepEqual(nets, [
    { fromUserId: "B", toUserId: "A", amountPaise: 3000 },
  ]);
});

test("clears a debt after full settlement", () => {
  const nets = calculateNets(
    [
      {
        payerId: "A",
        shares: [
          { userId: "A", amountPaise: 5000, involved: true },
          { userId: "B", amountPaise: 5000, involved: true },
        ],
      },
    ],
    [{ fromUserId: "B", toUserId: "A", amountPaise: 5000 }]
  );

  assert.deepEqual(nets, []);
});

test("nets opposite-direction debts", () => {
  const nets = calculateNets(
    [
      {
        payerId: "A",
        shares: [
          { userId: "A", amountPaise: 5000, involved: true },
          { userId: "B", amountPaise: 3000, involved: true },
        ],
      },
      {
        payerId: "B",
        shares: [
          { userId: "B", amountPaise: 5000, involved: true },
          { userId: "A", amountPaise: 1000, involved: true },
        ],
      },
    ],
    []
  );

  assert.deepEqual(nets, [
    { fromUserId: "B", toUserId: "A", amountPaise: 2000 },
  ]);
});

test("rejects a settlement larger than the outstanding debt", () => {
  assert.throws(
    () =>
      calculateNets(
        [
          {
            payerId: "A",
            shares: [
              { userId: "A", amountPaise: 3000, involved: true },
              { userId: "B", amountPaise: 3000, involved: true },
            ],
          },
        ],
        [{ fromUserId: "B", toUserId: "A", amountPaise: 5000 }]
      ),
    /Settlement exceeds outstanding debt/
  );
});

test("does not create a reverse debt after an overpayment", () => {
  assert.throws(
    () =>
      calculateNets(
        [
          {
            payerId: "A",
            shares: [
              { userId: "A", amountPaise: 3000, involved: true },
              { userId: "B", amountPaise: 3000, involved: true },
            ],
          },
        ],
        [{ fromUserId: "B", toUserId: "A", amountPaise: 4000 }]
      ),
    /Settlement exceeds outstanding debt/
  );
});
