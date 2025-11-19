const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Client, Environment } = require('square');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Your safe Square values
const applicationId = "sandbox-sq0idb-xAM7ukfTUu2Vhrb3vKEekw";
const locationId = "L586HS9QVCC4N";

// Secret token stored ONLY in Vercel
const accessToken = process.env.SQUARE_ACCESS_TOKEN;

// Initialize Square client
const client = new Client({
  accessToken: accessToken,
  environment: Environment.Sandbox
});

// Test route
app.get("/", (req, res) => {
  res.json({
    status: "Backend is live!",
    applicationId,
    locationId
  });
});

// Payment route
app.post("/charge", async (req, res) => {
  const { token, amount, name, email } = req.body;

  if (!token || !amount) {
    return res.status(400).json({ success: false, error: "Missing data" });
  }

  try {
    const paymentsApi = client.paymentsApi;

    const response = await paymentsApi.createPayment({
      sourceId: token,
      idempotencyKey: Date.now().toString(),
      amountMoney: {
        amount: amount * 100,
        currency: "USD"
      },
      locationId,
      note: `Payment from ${name} (${email})`
    });

    res.json({ success: true, result: response.result });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
