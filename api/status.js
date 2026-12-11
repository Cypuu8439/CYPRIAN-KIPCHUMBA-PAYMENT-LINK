
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const {
      DARAJA_CONSUMER_KEY,
      DARAJA_CONSUMER_SECRET,
      DARAJA_PASSKEY,
      DARAJA_SHORTCODE
    } = process.env;

    if (
      !DARAJA_CONSUMER_KEY ||
      !DARAJA_CONSUMER_SECRET ||
      !DARAJA_PASSKEY ||
      !DARAJA_SHORTCODE
    ) {
      return res.status(500).json({
        success: false,
        message: "Daraja environment variables are missing."
      });
    }

    const { checkoutRequestId } = req.body || {};

    if (
      typeof checkoutRequestId !== "string" ||
      !checkoutRequestId.startsWith("ws_CO_")
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid CheckoutRequestID is required."
      });
    }

    const credentials = Buffer.from(
      `${DARAJA_CONSUMER_KEY}:${DARAJA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenResponse = await fetch(
      "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: {
          Authorization: `Basic ${credentials}`
        }
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error("Safaricom authentication failed.");
    }

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
      parts.map(part => [part.type, part.value])
    );

    const timestamp =
      values.year + values.month + values.day +
      values.hour + values.minute + values.second;

    const password = Buffer.from(
      `${DARAJA_SHORTCODE}${DARAJA_PASSKEY}${timestamp}`
    ).toString("base64");

    const queryResponse = await fetch(
      "https://api.safaricom.co.ke/mpesa/stkpushquery/v1/query",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          BusinessShortCode: DARAJA_SHORTCODE,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestId
        })
      }
    );

    const result = await queryResponse.json();

    if (!queryResponse.ok) {
      return res.status(502).json({
        success: false,
        message: result.errorMessage || "Safaricom query failed."
      });
    }

    return res.status(200).json({
      success: true,
      responseCode: result.ResponseCode,
      resultCode: result.ResultCode ?? null,
      resultDescription: result.ResultDesc || result.ResponseDescription,
      checkoutRequestId
    });

  } catch (error) {
    console.error("Payment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check payment status."
    });
  }
}
