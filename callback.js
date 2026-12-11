
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const callback = req.body?.Body?.stkCallback;

    if (!callback || !callback.CheckoutRequestID) {
      return res.status(400).json({
        success: false,
        message: "Invalid callback payload"
      });
    }

    const {
      CheckoutRequestID,
      MerchantRequestID,
      ResultCode,
      ResultDesc
    } = callback;

    if (Number(ResultCode) === 0) {
      const items = callback.CallbackMetadata?.Item || [];

      const metadata = Object.fromEntries(
        items.map(item => [item.Name, item.Value])
      );

      console.log("M-PESA PAYMENT SUCCESS", {
        CheckoutRequestID,
        MerchantRequestID,
        Amount: metadata.Amount,
        Receipt: metadata.MpesaReceiptNumber,
        PhoneNumber: metadata.PhoneNumber,
        TransactionDate: metadata.TransactionDate
      });

    } else {
      console.log("M-PESA PAYMENT NOT SUCCESSFUL", {
        CheckoutRequestID,
        MerchantRequestID,
        ResultCode,
        ResultDesc
      });
    }

    return res.status(200).json({
      ResultCode: 0,
      ResultDesc: "Accepted"
    });

  } catch (error) {
    console.error("Callback processing error:", error);

    return res.status(500).json({
      success: false,
      message: "Callback processing failed"
    });
  }
}
