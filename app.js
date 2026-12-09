const form = document.querySelector("#payment-form");
const payButton = document.querySelector("#pay-button");
const statusBox = document.querySelector("#status");
const statusIcon = document.querySelector("#status-icon");
const statusTitle = document.querySelector("#status-title");
const statusMessage = document.querySelector("#status-message");
const errorBox = document.querySelector("#error");
const receiptWrap = document.querySelector("#receipt-wrap");
const receiptText = document.querySelector("#receipt");
const newPaymentButton = document.querySelector("#new-payment");

let pollTimer = null;

function showStatus(title, message, icon = "…") {
  statusBox.classList.remove("hidden");
  statusTitle.textContent = title;
  statusMessage.textContent = message;
  statusIcon.textContent = icon;
}
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}
function reset() {
  if (pollTimer) clearTimeout(pollTimer);
  pollTimer = null;
  form.reset();
  form.classList.remove("hidden");
  statusBox.classList.add("hidden");
  receiptWrap.classList.add("hidden");
  newPaymentButton.classList.add("hidden");
  errorBox.classList.add("hidden");
  payButton.disabled = false;
  payButton.textContent = "Pay with M-Pesa";
}
newPaymentButton.addEventListener("click", reset);

async function pollPayment(checkoutRequestId, attempt = 0) {
  if (attempt >= 30) {
    showStatus("Still awaiting confirmation", "We have not received a final confirmation yet. Please check your M-Pesa messages before trying again.", "…");
    newPaymentButton.classList.remove("hidden");
    return;
  }
  try {
    const response = await fetch(`/api/status?id=${encodeURIComponent(checkoutRequestId)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not check payment status.");
    if (data.status === "SUCCESS") {
      showStatus("Payment successful!", "Safaricom has confirmed your payment. Thank you.", "✓");
      if (data.receipt) {
        receiptText.textContent = data.receipt;
        receiptWrap.classList.remove("hidden");
      }
      newPaymentButton.classList.remove("hidden");
      return;
    }
    if (data.status === "FAILED") {
      showStatus("Payment not completed", data.resultDescription || "The payment was cancelled or declined. You can try again.", "×");
      newPaymentButton.classList.remove("hidden");
      return;
    }
    showStatus("Waiting for M-Pesa", "Check your phone for the M-Pesa prompt and enter your PIN to approve the payment.", "…");
  } catch (err) {
    showStatus("Checking payment", "We are still checking for Safaricom's confirmation.", "…");
  }
  pollTimer = setTimeout(() => pollPayment(checkoutRequestId, attempt + 1), 5000);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.classList.add("hidden");
  receiptWrap.classList.add("hidden");
  newPaymentButton.classList.add("hidden");

  const amount = Number(document.querySelector("#amount").value);
  const phone = document.querySelector("#phone").value.trim();
  if (!Number.isInteger(amount) || amount < 1 || amount > 250000) {
    showError("Enter a whole-number amount between KSh 1 and KSh 250,000.");
    return;
  }
  payButton.disabled = true;
  payButton.textContent = "Sending request…";
  showStatus("Starting payment", "Please wait while we send an M-Pesa request to your phone.");

  try {
    const response = await fetch("/api/pay", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({amount, phone})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not start the payment.");
    form.classList.add("hidden");
    payButton.disabled = false;
    payButton.textContent = "Pay with M-Pesa";
    showStatus("M-Pesa prompt sent", "Check your phone. Enter your M-Pesa PIN only after verifying the payment details.");
    pollPayment(data.checkoutRequestId);
  } catch (err) {
    showStatus("Could not start payment", err.message || "Please try again later.", "!");
    newPaymentButton.classList.remove("hidden");
    payButton.disabled = false;
    payButton.textContent = "Pay with M-Pesa";
  }
});
