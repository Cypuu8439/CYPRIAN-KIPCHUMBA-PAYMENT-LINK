const form = document.querySelector("#payment-form");
const payButton = document.querySelector("#pay-button");
const amountInput = document.querySelector("#amount");
const phoneInput = document.querySelector("#phone");

const statusBox = document.querySelector("#status");
const statusIcon = document.querySelector("#status-icon");
const statusTitle = document.querySelector("#status-title");
const statusMessage = document.querySelector("#status-message");
const errorBox = document.querySelector("#error");

function normalizePhone(phone) {
  let number = phone.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = "254" + number.slice(1);
  } else if (number.startsWith("7") || number.startsWith("1")) {
    number = "254" + number;
  }

  if (!/^254[71]\d{8}$/.test(number)) {
    throw new Error("Enter a valid Kenyan phone number.");
  }

  return number;
}

function showStatus(title, message, icon = "⏳") {
  if (statusBox) statusBox.hidden = false;
  if (statusIcon) statusIcon.textContent = icon;
  if (statusTitle) statusTitle.textContent = title;
  if (statusMessage) statusMessage.textContent = message;
}

function showError(message) {
  if (errorBox) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  } else {
    alert(message);
  }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function checkPayment(checkoutRequestId) {
  for (let attempt = 0; attempt < 12; attempt++) {
    await sleep(5000);

    try {
      const response = await fetch("/api/status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ checkoutRequestId })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        if (String(result.resultCode) === "0") {
          showStatus(
            "Payment successful",
            "Safaricom has confirmed your payment.",
            "✅"
          );
          return;
        }

        if (
          result.resultCode !== null &&
          result.resultCode !== undefined
        ) {
          showStatus(
            "Payment not completed",
            result.resultDescription || "The transaction was not successful.",
            "❌"
          );
          return;
        }
      }
    } catch (error) {
      console.error("Status check failed:", error);
    }

    showStatus(
      "Waiting for confirmation",
      "We are checking your M-Pesa transaction. Please wait."
    );
  }

  showStatus(
    "Confirmation pending",
    "We haven't received a final result yet. Please check your M-Pesa messages before trying again."
  );
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (errorBox) {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  let phone;

  try {
    phone = normalizePhone(phoneInput.value);
  } catch (error) {
    showError(error.message);
    return;
  }

  const amount = Number(amountInput.value);

  if (!Number.isInteger(amount) || amount < 1) {
    showError("Enter a valid payment amount.");
    return;
  }

  payButton.disabled = true;
  payButton.textContent = "Connecting to M-Pesa...";

  showStatus(
    "Requesting payment",
    "Please wait while we contact Safaricom."
  );

  try {
    const response = await fetch("/api/pay", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ amount, phone })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Payment request failed.");
    }

    if (!result.checkoutRequestId) {
      throw new Error("Safaricom did not return a transaction ID.");
    }

    showStatus(
      "STK Push sent",
      "Check your phone and enter your M-Pesa PIN."
    );

    payButton.textContent = "Waiting for payment...";

    await checkPayment(result.checkoutRequestId);

  } catch (error) {
    showError(error.message);
    showStatus(
      "Payment request failed",
      "Please check your details and try again.",
      "❌"
    );
  } finally {
    payButton.disabled = false;
    payButton.textContent = "Pay with M-Pesa";
  }
});
                      
