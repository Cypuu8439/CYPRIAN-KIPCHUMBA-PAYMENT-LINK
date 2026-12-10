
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

// Create demo confirmation button
const demoButton = document.createElement("button");

demoButton.type = "button";
demoButton.className = "secondary hidden";
demoButton.textContent = "Complete demo payment";

statusBox.appendChild(demoButton);

// Display payment status
function showStatus(title, message, icon = "…") {
    statusBox.classList.remove("hidden");

    statusTitle.textContent = title;
    statusMessage.textContent = message;
    statusIcon.textContent = icon;
}

// Display errors
function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

// Reset payment form
function reset() {
    form.reset();

    form.classList.remove("hidden");
    statusBox.classList.add("hidden");

    receiptWrap.classList.add("hidden");
    newPaymentButton.classList.add("hidden");
    demoButton.classList.add("hidden");
    errorBox.classList.add("hidden");

    payButton.disabled = false;
    payButton.textContent = "Pay with M-Pesa";
}

// New payment
newPaymentButton.addEventListener("click", reset);

// Complete simulated payment
demoButton.addEventListener("click", () => {

    demoButton.disabled = true;
    demoButton.textContent = "Processing demo...";

    showStatus(
        "Demo payment successful!",
        "This is a simulated transaction for demonstration purposes. No real M-Pesa payment was made and no money was transferred.",
        "✓"
    );

    receiptWrap.classList.remove("hidden");

    receiptText.textContent = "DEMO ONLY - NOT A SAFARICOM RECEIPT";

    demoButton.classList.add("hidden");
    newPaymentButton.classList.remove("hidden");

});

// Handle payment form
form.addEventListener("submit", (event) => {

    event.preventDefault();

    errorBox.classList.add("hidden");
    receiptWrap.classList.add("hidden");

    demoButton.classList.add("hidden");
    newPaymentButton.classList.add("hidden");

    const amount = Number(
        document.querySelector("#amount").value
    );

    const phone = document.querySelector("#phone").value.trim();

    // Validate amount
    if (
        !Number.isInteger(amount) ||
        amount < 1 ||
        amount > 250000
    ) {
        showError(
            "Enter a whole-number amount between KSh 1 and KSh 250,000."
        );
        return;
    }

    // Validate phone number
    const normalizedPhone = phone.replace(/[\s-]/g, "");

    if (!/^(?:\+?254|0)7\d{8}$/.test(normalizedPhone)) {
        showError(
            "Enter a valid Kenyan mobile number, for example 0712345678 or 254712345678."
        );
        return;
    }

    // Display checkout
    form.classList.add("hidden");

    payButton.disabled = true;

    showStatus(
        "Demo checkout",
        `You have selected KSh ${amount.toLocaleString("en-KE")}. Phone number: ${phone}. This is a front-end demonstration, not a real M-Pesa request.`,
        "!"
    );

    // Show simulated payment option
    demoButton.disabled = false;
    demoButton.textContent = "Complete demo payment";
    demoButton.classList.remove("hidden");

    payButton.disabled = false;
    payButton.textContent = "Pay with M-Pesa";

});

// Start with a clean form
reset();
