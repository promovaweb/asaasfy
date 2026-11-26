/** Synthetic responses shared by interactive checks and terminal frame regressions. */
export const otherKey = "$aact_prod_second-fixture-87654321";

/** Serve deterministic account data on the test loopback transport. */
export async function localResponse(req: Request, calls: string[]) {
  const path = new URL(req.url).pathname.replace(/\/$/, "");
  calls.push(req.method + " " + path);
  if (req.method === "DELETE") await Bun.sleep(100);
  const second = req.headers.get("access_token") === otherKey;
  if (path.endsWith("balance"))
    return Response.json({ balance: second ? 24 : 12 });
  if (path.endsWith("/statistics")) {
    const status = new URL(req.url).searchParams.get("status");
    return Response.json(
      !status
        ? { quantity: 2, value: 35 }
        : status === "RECEIVED"
          ? { quantity: 1, value: 10 }
          : status === "OVERDUE"
            ? { quantity: 1, value: 25 }
            : { quantity: 0, value: 0 },
    );
  }
  if (path.endsWith("/myAccount/status"))
    return Response.json({
      id: "excluded-status-id",
      documentation: "APPROVED",
      commercialInfo: "APPROVED",
      bankAccountInfo: "APPROVED",
      general: "PENDING",
    });
  if (path.endsWith("/payments"))
    return Response.json({
      hasMore: false,
      totalCount: 2,
      data: [
        {
          id: "p1",
          description: "Invoice one",
          customer: "c1",
          dueDate: "2026-11-20",
          billingType: "PIX",
          invoiceUrl: "https://example.test/invoices/p1",
          netValue: 9.25,
          value: 10,
          status: "RECEIVED",
        },
        {
          id: "p2",
          description: "  ",
          customer: "c2",
          dueDate: "2026-11-21",
          billingType: "BOLETO",
          invoiceUrl: "https://example.test/invoices/p2",
          netValue: 24.25,
          value: 25,
          status: "OVERDUE",
        },
      ],
    });
  if (path.endsWith("/financialTransactions"))
    return Response.json({
      data: [{ date: "2026-11-21", description: "Sale deposit", value: 9.25 }],
    });
  if (/\/customers\/c[12]$/.test(path))
    return Response.json({
      name: path.endsWith("1") ? "Ada Silva" : "Lia Lima",
    });
  if (path.endsWith("/myAccount/commercialInfo"))
    return Response.json({
      companyName: "Sample business",
      cpfCnpj: "12345678000190",
      email: "contact@example.test",
      mobilePhone: "11987654321",
      address: "Main St",
      addressNumber: "10",
      city: { name: "Santos", state: "SP" },
      complement: null,
      postalCode: "11000000",
      site: "example.test",
    });
  if (path.endsWith("/wallets"))
    return Response.json({ data: [{ id: "sample-wallet" }] });
  if (path.endsWith("/fees"))
    return Response.json({
      payment: {
        pix: { fixedFeeValue: 0 },
        bankSlip: { defaultValue: 1.2 },
        creditCard: {
          oneInstallmentPercentage: 2.99,
          upToSixInstallmentsPercentage: 3,
          operationValue: 0.3,
        },
        debitCard: { defaultPercentage: 1 },
      },
      transfer: {
        ted: { feeValue: 3 },
        pix: { feeValue: 1 },
        monthlyTransfersWithoutFee: 30,
      },
      notification: { messagingFeeValue: 0.1 },
    });
  if (path.endsWith("/customers"))
    return Response.json({
      hasMore: false,
      totalCount: 1,
      data: [
        { id: "c1", name: "Sample customer", email: "customer@example.test" },
      ],
    });
  return Response.json({ name: "Sample business", status: "APPROVED" });
}
