import React, { useState, useEffect } from 'react';
import { Package, Search, Filter, Truck, Download } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Orders = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [toast, setToast] = useState(null);

  const tabs = ['All', 'Processing', 'Completed', 'Refunded'];

  useEffect(() => {
    fetchOrders();

    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'crm_orders' }, (payload) => {
        setOrders((current) => [payload.new, ...current]);
        showToast(`New incoming order from ${payload.new.customer_name || 'Guest'}`);
      }).subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('crm_orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Error fetching orders:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const exportCSV = () => {
    if (orders.length === 0) return;
    const headers = ['Order ID', 'Customer', 'Date', 'Status', 'Items', 'Total'];
    const csvContent = [
      headers.join(','),
      ...filteredOrders.map(o => 
        `"${o.woo_order_id}","${o.customer_name || 'Guest'}","${new Date(o.date_created || o.created_at).toLocaleString()}","${o.status}","${o.items}","${o.total}"`
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `crm_orders_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported CSV file successfully!');
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown Date';
    return new Date(timestamp).toLocaleString();
  };

  // Compute filtered list based on tab & search query
  const filteredOrders = orders
    .filter(o => activeTab === 'All' || o.status === activeTab)
    .filter(o => {
      const q = searchQuery.toLowerCase();
      return (o.customer_name?.toLowerCase().includes(q) || 
              o.woo_order_id?.toLowerCase().includes(q) ||
              o.tracking_number?.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.created_at || b.date_created) - new Date(a.created_at || a.date_created);
      if (sortBy === 'oldest') return new Date(a.created_at || a.date_created) - new Date(b.created_at || b.date_created);
      if (sortBy === 'high_value') return parseFloat((b.total || '').replace(/[^0-9.-]+/g,"")) - parseFloat((a.total || '').replace(/[^0-9.-]+/g,""));
      return 0;
    });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%', position: 'relative' }}>
      {toast && (
        <div className="toast">
          <Truck size={20} color="var(--success)" />
          <span>{toast}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: 0 }}>Order Tracking</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Manage mapped WooCommerce fulfillments.</p>
        </div>
        <button className="btn-primary pulse-border" onClick={exportCSV} style={{ padding: '10px 24px' }}>
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="card animate-fade-in" style={{ padding: '0', display: 'flex', flex: 1, flexDirection: 'column' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            {tabs.map((tab) => (
              <button 
                key={tab} onClick={() => setActiveTab(tab)}
                style={{ 
                  padding: '8px 16px', borderRadius: 'var(--radius-full)', fontWeight: 500, fontSize: '14px',
                  background: activeTab === tab ? 'var(--text-primary)' : 'transparent',
                  color: activeTab === tab ? 'var(--bg-main)' : 'var(--text-secondary)',
                  transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  border: activeTab === tab ? '1px solid var(--text-primary)' : '1px solid transparent',
                  cursor: 'pointer'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Search name, ID, or tracking..." 
                className="input-field" 
                style={{ paddingLeft: '36px', width: '280px' }} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div style={{ position: 'relative' }}>
              <button className="btn-secondary" style={{ padding: '10px 12px' }} onClick={() => setShowSortMenu(!showSortMenu)}>
                <Filter size={18} />
              </button>
              {showSortMenu && (
                <div className="glass-panel animate-slide-up" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '8px', zIndex: 10, padding: '8px', minWidth: '160px' }}>
                  {[
                    { id: 'newest', label: 'Newest First' },
                    { id: 'oldest', label: 'Oldest First' },
                    { id: 'high_value', label: 'Highest Value' }
                  ].map(option => (
                    <button 
                      key={option.id}
                      className="table-row-hover"
                      style={{ 
                        width: '100%', textAlign: 'left', padding: '8px 12px', borderRadius: '4px',
                        color: sortBy === option.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontWeight: sortBy === option.id ? 600 : 400
                      }}
                      onClick={() => { setSortBy(option.id); setShowSortMenu(false); }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto', flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Order ID</th>
                <th style={{ padding: '16px 16px', fontWeight: 600 }}>Customer</th>
                <th style={{ padding: '16px 16px', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '16px 16px', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '16px 16px', fontWeight: 600 }}>Items</th>
                <th style={{ padding: '16px 16px', fontWeight: 600 }}>Total</th>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Tracking</th>
              </tr>
            </thead>
            <tbody>
              {loading && orders.length === 0 ? (
                <tr><td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Fetching massive historical database size...</td></tr>
              ) : filteredOrders.length === 0 ? (
                <tr><td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No live orders found matching your search constraint.</td></tr>
              ) : filteredOrders.map((order, i) => (
                <tr 
                  key={order.id || order.woo_order_id} 
                  className="table-row-hover animate-slide-right"
                  style={{ 
                    borderBottom: '1px solid rgba(255,255,255,0.03)', 
                    cursor: 'pointer',
                    animationDelay: `${i * 30}ms`
                  }}
                >
                  <td style={{ padding: '20px 24px', fontWeight: 600, color: 'var(--text-primary)' }}>#{order.woo_order_id}</td>
                  <td style={{ padding: '20px 16px', fontWeight: 500 }}>{order.customer_name || 'Guest'}</td>
                  <td style={{ padding: '20px 16px', color: 'var(--text-secondary)', fontSize: '14px' }}>{formatDate(order.date_created || order.created_at)}</td>
                  <td style={{ padding: '20px 16px' }}>
                    <span className={`badge ${order.status?.toLowerCase() === 'completed' ? 'badge-success' : order.status?.toLowerCase() === 'refunded' ? 'badge-error' : 'badge-warning'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ padding: '20px 16px', color: 'var(--text-secondary)' }}>{order.items || 0} items</td>
                  <td style={{ padding: '20px 16px', fontWeight: 600 }}>{order.total || '$0.00'}</td>
                  <td style={{ padding: '20px 24px' }}>
                    {order.tracking_number && order.tracking_number !== 'Pending' ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-secondary)', fontSize: '14px', fontWeight: 500 }}>
                        <Truck size={14} />
                        {order.tracking_number}
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Awaiting Fulfillment</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Orders;
