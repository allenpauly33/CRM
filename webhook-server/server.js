require('dotenv').config({ path: '../.env' })
const express = require('express')
const cors = require('cors')
const { createClient } = require('@supabase/supabase-js')
const WooCommerceRestApi = require("@woocommerce/woocommerce-rest-api").default

const app = express()

// Middleware
app.use(cors())
app.use(express.json({
  // Capture raw body for WooCommerce HMAC signature verification if needed
  verify: (req, res, buf) => { req.rawBody = buf; }
}))

// We use the service_role key to bypass RLS policies for backend webhook operations
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://kemhhmsmxgeqtogmwupx.supabase.co'
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE || process.env.VITE_SUPABASE_SERVICE_ROLE || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlbWhobXNteGdlcXRvZ213dXB4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY0Mjg3NCwiZXhwIjoyMDkwMjE4ODc0fQ.rhrVXCIvtYOqZZUN1yoxTkzDAC3fqtSIo8XZMHC47SE'
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE)

// Initialize Two-Way WooCommerce Client
const api = new WooCommerceRestApi({
  url: "https://dev-crmmm.pantheonsite.io",
  consumerKey: process.env.VITE_WOO_CONSUMER_KEY,
  consumerSecret: process.env.VITE_WOO_CONSUMER_SECRET,
  version: "wc/v3"
});

/**
 * Webhook Route: Incoming via WooCommerce `order.created` or `order.updated`
 * Setup in WP Admin -> WooCommerce -> Settings -> Advanced -> Webhooks
 */
app.post('/webhook/woocommerce/order', async (req, res) => {
  try {
    const orderData = req.body

    // In production, ALWAYS verify the x-wc-webhook-signature using crypto & the rawBody. 
    // console.log("Received Signature:", req.headers['x-wc-webhook-signature'])

    console.log(`📡 [Webhook] Received WooCommerce Order: #${orderData.id} - Status: ${orderData.status}`)

    // 1. Structure the data matching our CRM UI expectations
    const payload = {
      woo_order_id: String(orderData.id),
      customer_name: `${orderData.billing.first_name} ${orderData.billing.last_name}`,
      customer_email: orderData.billing.email,
      status: orderData.status === 'completed' ? 'Completed' :
        orderData.status === 'processing' ? 'Processing' :
          orderData.status === 'refunded' ? 'Refunded' : 'Pending',
      total: `$${orderData.total}`,
      items: orderData.line_items?.length || 0,
      tracking_number: 'Pending', // Default
      date_created: orderData.date_created,
    }

    // 2. Insert into Supabase table: crm_orders
    console.log("📝 Upserting into Supabase `crm_orders` table...")

    const { data, error } = await supabase
      .from('crm_orders')
      .upsert({ woo_order_id: payload.woo_order_id, ...payload }, { onConflict: 'woo_order_id' })
      .select()

    if (error) {
      if (SUPABASE_URL.includes('your-project')) {
        console.warn("⚠️ Placeholder URL detected. Supabase Insert skipped locally.")
      } else {
        console.error("❌ Supabase Insert Error:", error.message)
        return res.status(500).json({ error: error.message })
      }
    } else {
      console.log("✅ Successfully synced order to Supabase:", payload.woo_order_id)
    }

    // Acknowledge receipt to WooCommerce immediately
    res.status(200).send('Webhook Processed OK')
  } catch (err) {
    console.error("🔥 Critical Webhook Failure:", err)
    res.status(500).send('Webhook Processing Error')
  }
})

/**
 * Data Migration Engine: Historical Sync
 * Pulls the latest 100 orders from WooCommerce and bulk upserts them
 */
app.post('/api/sync/historical', async (req, res) => {
  try {
    console.log("🔄 Initiating Historical Sync bridging WooCommerce and Supabase...");
    
    // 1. Fetch from WooCommerce REST API
    const response = await api.get("orders", {
      per_page: 100, // Maximum allowed by Woo REST API without pagination loops
      orderby: "date",
      order: "desc"
    });

    const wooOrders = response.data;
    console.log(`📦 Fetched ${wooOrders.length} historic orders directly from WooCommerce.`);

    let mappedOrders = [];
    let mappedCustomers = [];

    // 2. Map and restructure JSON
    for (const orderData of wooOrders) {
      // Build Order Object
      mappedOrders.push({
        woo_order_id: String(orderData.id),
        customer_name: `${orderData.billing.first_name} ${orderData.billing.last_name}`.trim() || 'Guest',
        customer_email: orderData.billing.email || null,
        status: orderData.status === 'completed' ? 'Completed' :
          orderData.status === 'processing' ? 'Processing' :
            orderData.status === 'refunded' ? 'Refunded' : 'Pending',
        total: `$${orderData.total}`,
        items: orderData.line_items?.length || 0,
        tracking_number: 'Pending',
        date_created: orderData.date_created,
      });

      // Build Customer Object (if email exists)
      if (orderData.billing.email) {
        mappedCustomers.push({
          woo_customer_id: orderData.customer_id ? String(orderData.customer_id) : `guest_${orderData.billing.email}`,
          name: `${orderData.billing.first_name} ${orderData.billing.last_name}`.trim(),
          email: orderData.billing.email,
          total_ltv: Number(orderData.total),
          risk_score: 15,
        });
      }
    }

    // 3. Upsert into Supabase `crm_orders`
    if (mappedOrders.length > 0) {
      console.log("📥 Upserting Orders into Supabase...");
      const { error: orderError } = await supabase.from('crm_orders').upsert(mappedOrders, { onConflict: 'woo_order_id' });
      if (orderError) throw orderError;
    }

    // 4. Group and Upsert Customers
    if (mappedCustomers.length > 0) {
      console.log("📥 Upserting Customer Profiles into Supabase...");
      // Simple deduplication logic for the array before upserting
      const uniqueCustomers = Array.from(new Map(mappedCustomers.map(item => [item.email, item])).values());
      
      const { error: custError } = await supabase.from('crm_customers').upsert(uniqueCustomers, { onConflict: 'email' });
      if (custError) throw custError;
    }

    console.log("✅ Historic Sync Complete!");
    res.status(200).json({ success: true, imported: wooOrders.length });
  } catch (err) {
    console.error("🔥 Sync Failure:", err.response?.data || err.message);
    res.status(500).json({ error: 'Sync Processing Error' });
  }
});

const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`
🚀 WooCommerce Webhook & API Server Online!
📡 Listening for WooCommerce POSTs on http://localhost:${PORT}/webhook/woocommerce/order

To receive live webhooks locally, use localtunnel:
> npx localtunnel --port ${PORT}
  `)
})
