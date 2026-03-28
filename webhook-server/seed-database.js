require('dotenv').config()
const { createClient } = require('@supabase/supabase-js')

// Extract keys from environment (using the actual keys provided in server.js earlier)
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://kemhhmsmxgeqtogmwupx.supabase.co'
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtlbWhobXNteGdlcXRvZ213dXB4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY0Mjg3NCwiZXhwIjoyMDkwMjE4ODc0fQ.rhrVXCIvtYOqZZUN1yoxTkzDAC3fqtSIo8XZMHC47SE'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE)

const generateRandomData = () => {
  const statuses = ['Completed', 'Processing', 'Refunded', 'Pending'];
  const trackingPresets = ['UPS-10293X', 'FedEx-90182', 'USPS-119283', 'Pending'];

  const customers = [
    { woo_customer_id: 'CUS-1', name: 'James Cameron', email: 'james@panavision.com', risk: 85, ltv: 1240 },
    { woo_customer_id: 'CUS-2', name: 'Sarah Connor', email: 'sarah.c@resist.org', risk: 12, ltv: 3100 },
    { woo_customer_id: 'CUS-3', name: 'John Matrix', email: 'commando@valverde.gov', risk: 45, ltv: 450 },
    { woo_customer_id: 'CUS-4', name: 'Ellen Ripley', email: 'eripley@weyland.corp', risk: 90, ltv: 8550 },
    { woo_customer_id: 'CUS-5', name: 'Tony Stark', email: 'tony@stark.com', risk: 5, ltv: 94000 },
    { woo_customer_id: 'CUS-6', name: 'Bruce Wayne', email: 'bwayne@wayne.ent', risk: 15, ltv: 150000 },
    { woo_customer_id: 'CUS-7', name: 'Clark Kent', email: 'ckent@dailyplanet.news', risk: 95, ltv: 60 },
    { woo_customer_id: 'CUS-8', name: 'Diana Prince', email: 'diana@themyscira.gov', risk: 20, ltv: 4500 },
    { woo_customer_id: 'CUS-9', name: 'Barry Allen', email: 'ballen@ccpd.gov', risk: 75, ltv: 120 },
    { woo_customer_id: 'CUS-10', name: 'Hal Jordan', email: 'hjordan@ferris.air', risk: 65, ltv: 340 }
  ];

  const payloadCustomers = customers.map(c => ({
    woo_customer_id: c.woo_customer_id,
    name: c.name,
    email: c.email,
    total_ltv: c.ltv,
    risk_score: c.risk,
    created_at: new Date(Date.now() - Math.random() * 10000000000).toISOString()
  }));

  const payloadOrders = [];
  for (let i = 0; i < 30; i++) {
    const cust = customers[Math.floor(Math.random() * customers.length)];
    const dateCreated = new Date(Date.now() - Math.random() * 5000000000); // within last ~60 days
    payloadOrders.push({
      woo_order_id: `100${i + 40}`,
      customer_email: cust.email,
      customer_name: cust.name,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      total: `$${(Math.random() * 500 + 10).toFixed(2)}`,
      items: Math.floor(Math.random() * 6) + 1,
      tracking_number: trackingPresets[Math.floor(Math.random() * trackingPresets.length)],
      date_created: dateCreated.toISOString(),
      created_at: dateCreated.toISOString()
    });
  }

  return { payloadCustomers, payloadOrders };
};

const runSeed = async () => {
  console.log('🔥 Initializing database wipe via Supabase Service Role...')
  
  try {
    // 1. Delete all existing records (Note: Using neq on id to wipe the table)
    const { error: err1 } = await supabase.from('crm_orders').delete().neq('woo_order_id', 'impossible-string-wipe')
    if (err1) throw err1
    
    const { error: err2 } = await supabase.from('crm_customers').delete().neq('woo_customer_id', 'impossible-string-wipe')
    if (err2) throw err2

    console.log('✅ Wiped crm_orders and crm_customers completely.')

    const { payloadCustomers, payloadOrders } = generateRandomData();

    // 2. Insert Customers
    console.log(`Inserting ${payloadCustomers.length} seeded customers...`)
    const { error: custErr } = await supabase.from('crm_customers').insert(payloadCustomers)
    if (custErr) throw custErr

    // 3. Insert Orders
    console.log(`Inserting ${payloadOrders.length} seeded orders...`)
    const { error: ordErr } = await supabase.from('crm_orders').insert(payloadOrders)
    if (ordErr) throw ordErr

    console.log('🎉 Database Seeding Complete! The React CRM should now be flooded with rich data.')

  } catch (error) {
    console.error('❌ SEED ERROR:', error.message)
  }
}

runSeed();
