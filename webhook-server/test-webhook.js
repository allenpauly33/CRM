// Native fetch in Node 18+

const mockWooCommerceOrder = {
  id: 9982,
  status: "processing",
  currency: "USD",
  date_created: new Date().toISOString(),
  total: "159.00",
  billing: {
    first_name: "James",
    last_name: "Bond",
    email: "007@mi6.gov",
    phone: "123-456-7890"
  },
  line_items: [
    {
      id: 1,
      name: "Aston Martin DB5 Model",
      product_id: 104,
      quantity: 1,
      subtotal: "159.00",
      total: "159.00",
    }
  ]
};

async function testWebhook() {
  console.log("Simulating WooCommerce Webhook Payload... 🚀");

  try {
    const res = await fetch('http://localhost:4000/webhook/woocommerce/order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-wc-webhook-event': 'order.created',
        'x-wc-webhook-topic': 'order.created',
        'x-wc-webhook-signature': 'mock-signature-hash123'
      },
      body: JSON.stringify(mockWooCommerceOrder)
    });

    const statusText = await res.text();
    console.log(`Server Responded: [${res.status}] ${statusText}`);

  } catch (error) {
    console.error("Failed to connect to webhook receiver. Is server.js running?", error.message);
  }
}

testWebhook();
