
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
    number = "254" + number.substring(1);
  } else if (number.startsWith("7") || number.startsWith("1")) {
    number = "254" + number;
  }

  if (!/^254[71]\d{8}$/.test(number)) {
    throw new Error("Enter a valid Kenyan M-Pesa phone number.");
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

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = "";
    }

    const amount = Number(amountInput.value);
    let phone;

    try {
      phone = normalizePhone(phoneInput.value);
    } catch (error) {
      showError(error.message);
      return;
    }

    if (!Number.isFinite(amount) || amount < 1 || !Number.isInteger(amount)) {
      showError("Enter a valid amount of at least KSh 1.");
      return;
    }

    payButton.disabled = true;
    payButton.textContent = "Connecting to M-Pesa...";

    showStatus(
      "Processing payment",
      "Please wait while we request your M-Pesa STK Push."
    );

    try {
      const response = await fetch("/api/pay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount,
          phone
        })
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to initiate M-Pesa payment."
        );
      }

      showStatus(
        "STK Push sent",
        "Check your phone and enter your M-Pesa PIN to authorize payment."
      );

      payButton.textContent = "STK Push sent";

    } catch (error) {
      showError(error.message || "Payment request failed. Please try again.");
      showStatus(
        "Payment request failed",
        "Please check your details and try again.",
        "❌"
      );

      payButton.disabled = false;
      payButton.textContent = "Pay with M-Pesa";
    }
  });
}
