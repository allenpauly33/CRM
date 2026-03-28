import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { TrendingUp, Users, DollarSign, Activity, ArrowUpRight, ArrowDownRight, Package } from 'lucide-react';

const KPICard = ({ title, value, change, isPositive, icon }) => (
  <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{title}</span>
      <div style={{ padding: '8px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
        {icon}
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
      <h2 style={{ fontSize: '2rem', margin: 0, lineHeight: 1 }}>{value}</h2>
      <span style={{ 
        display: 'flex', alignItems: 'center', fontSize: '14px', fontWeight: 600,
        color: isPositive ? 'var(--success)' : 'var(--danger)',
        background: isPositive ? 'var(--success-bg)' : 'var(--danger-bg)',
        padding: '2px 8px', borderRadius: 'var(--radius-full)'
      }}>
        {isPositive ? <ArrowUpRight size={14} style={{ marginRight: '4px' }} /> : <ArrowDownRight size={14} style={{ marginRight: '4px' }} />}
        {change}
      </span>
    </div>
  </div>
);

const ChurnRadarWidget = () => {
  const [toast, setToast] = useState(null);

  const triggerWinback = (name) => {
    setToast(`Automated win-back sequence dispatched to ${name}!`);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="card animate-fade-in delay-100" style={{ gridColumn: 'span 1', position: 'relative' }}>
      
      {toast && (
        <div className="toast" style={{ position: 'absolute', top: '-60px', right: '0', zIndex: 50, padding: '12px 16px', fontSize: '14px' }}>
          <Activity size={16} color="var(--success)" />
          <span>{toast}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={20} color="var(--accent-secondary)" /> Churn Radar
        </h3>
        <span className="badge badge-warning">Predictive AI</span>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {[
          { name: 'Sarah Jenkins', risk: 'High', lastOrder: '45 days ago', drop: '80%' },
          { name: 'Michael Chen', risk: 'Medium', lastOrder: '22 days ago', drop: '40%' },
          { name: 'Emma Watson', risk: 'Medium', lastOrder: '28 days ago', drop: '35%' },
        ].map((customer, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {customer.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 500 }}>{customer.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{customer.lastOrder} • {customer.drop} frequency drop</div>
              </div>
            </div>
            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => triggerWinback(customer.name)}>Win-back</button>
          </div>
        ))}
      </div>
    </div>
  );
};

const RecentOrdersWidget = () => {
  const [orders, setOrders] = useState([]);
  
  useEffect(() => {
    // 1. Initial Data Fetch
    const fetchRecentOrders = async () => {
      const { data } = await supabase
        .from('crm_orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
        
      if (data) setOrders(data);
    };
    
    fetchRecentOrders();

    // 2. Real-time Webhook Receiver
    const channel = supabase.channel('dashboard-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'crm_orders' }, payload => {
        setOrders(current => [payload.new, ...current].slice(0, 5));
      }).subscribe();
      
    return () => supabase.removeChannel(channel);
  }, []);

  return (
    <div className="card animate-fade-in delay-200" style={{ gridColumn: 'span 2' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package size={20} color="var(--accent-primary)" /> Live Stream
        </h3>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', color: 'var(--success)' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 10px var(--success)', animation: 'pulse 2s infinite' }}></span>
          Syncing
        </span>
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '12px', fontWeight: 500 }}>Order ID</th>
              <th style={{ padding: '12px', fontWeight: 500 }}>Customer</th>
              <th style={{ padding: '12px', fontWeight: 500 }}>Status</th>
              <th style={{ padding: '12px', fontWeight: 500 }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
               <tr><td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>Waiting for live WooCommerce orders...</td></tr>
            ) : orders.map((order, i) => (
              <tr key={order.woo_order_id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', animation: 'fadeIn 0.5s ease' }}>
                <td style={{ padding: '16px 12px', fontWeight: 500 }}>#{order.woo_order_id}</td>
                <td style={{ padding: '16px 12px' }}>{order.customer_name || 'Guest'}</td>
                <td style={{ padding: '16px 12px' }}>
                  <span className={`badge ${order.status?.toLowerCase() === 'completed' ? 'badge-success' : order.status?.toLowerCase() === 'refunded' ? 'badge-error' : 'badge-warning'}`}>
                    {order.status || 'Pending'}
                  </span>
                </td>
                <td style={{ padding: '16px 12px', fontWeight: 600 }}>{order.total || '$0.00'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Dashboard = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Real-time sync from WooCommerce store.</p>
        </div>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
        <KPICard title="Total Revenue" value="$45,231" change="+12.5%" isPositive={true} icon={<DollarSign color="var(--accent-primary)" />} />
        <KPICard title="Active Customers" value="2,401" change="+5.2%" isPositive={true} icon={<Users color="var(--accent-secondary)" />} />
        <KPICard title="Avg. Order" value="$84.50" change="-1.2%" isPositive={false} icon={<TrendingUp color="var(--warning)" />} />
        <KPICard title="Retention" value="68.4%" change="+2.4%" isPositive={true} icon={<Activity color="var(--success)" />} />
      </div>

      {/* Widgets Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
        <RecentOrdersWidget />
        <ChurnRadarWidget />
      </div>
    </div>
  );
};

export default Dashboard;
