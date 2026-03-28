import React, { useState, useEffect } from 'react';
import { Search, Filter, MoreHorizontal, Mail, MessageSquare, Phone, MapPin, CheckCircle, ShieldAlert, Award, ChevronRight, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('ltv_desc');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [toast, setToast] = useState(null);
  const [menuOpenForId, setMenuOpenForId] = useState(null);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('crm_customers').select('*');
      if (error) throw error;
      setCustomers(data || []);
      if (data && data.length > 0) setSelectedCustomer(data[0]);
    } catch (err) {
      console.error('Error fetching customers:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const exportCSV = () => {
    if (customers.length === 0) return;
    const headers = ['Name', 'Email', 'Customer ID', 'Lifetime Value', 'Risk Score'];
    const csvContent = [
      headers.join(','),
      ...filteredCustomers.map(c => 
        `"${c.name}","${c.email}","${c.woo_customer_id}","${c.total_ltv}","${c.risk_score}"`
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `crm_customers_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported CSV file successfully!');
  };

  const calculateLoyalty = (ltv) => {
    if (ltv > 10000) return { label: 'Diamond', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.15)' };
    if (ltv > 5000) return { label: 'Platinum', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.15)' };
    if (ltv > 1000) return { label: 'Gold', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.15)' };
    return { label: 'Silver', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.15)' };
  };

  const filteredCustomers = customers
    .filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'ltv_desc') return b.total_ltv - a.total_ltv;
      if (sortBy === 'ltv_asc') return a.total_ltv - b.total_ltv;
      if (sortBy === 'risk_high') return b.risk_score - a.risk_score;
      if (sortBy === 'risk_low') return a.risk_score - b.risk_score;
      return 0;
    });

  return (
    <div className="flex gap-6 h-full position-relative" style={{ height: 'calc(100vh - 80px)', position: 'relative' }}>
      
      {toast && (
        <div className="toast">
          <Check size={20} color="var(--success)" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Directory Table */}
      <div className="card flex-col animate-slide-right" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
        <div className="flex justify-between items-center" style={{ padding: '24px', borderBottom: '1px solid var(--border-color)' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Customer Directory</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
              {filteredCustomers.length} Total Registered Customers
            </p>
          </div>
          <div className="flex gap-4">
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" placeholder="Search accounts..." className="input-field" 
                style={{ paddingLeft: '36px', width: '250px' }} 
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div style={{ position: 'relative' }}>
              <button className="btn-secondary" onClick={() => setShowSortMenu(!showSortMenu)}>
                <Filter size={18} /> Sort
              </button>
              {showSortMenu && (
                <div className="glass-panel animate-slide-up" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '8px', zIndex: 10, padding: '8px', minWidth: '160px' }}>
                  {[
                    { id: 'ltv_desc', label: 'Highest LTV' },
                    { id: 'ltv_asc', label: 'Lowest LTV' },
                    { id: 'risk_high', label: 'Highest Risk' },
                    { id: 'risk_low', label: 'Lowest Risk' }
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

            <button className="btn-secondary pulse-border" onClick={exportCSV}>
               Export List
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-elevated)', zIndex: 1 }}>
              <tr style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '16px 24px', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '16px', fontWeight: 600 }}>Health Score</th>
                <th style={{ padding: '16px', fontWeight: 600 }}>Lifetime Value</th>
                <th style={{ padding: '16px', fontWeight: 600 }}>Loyalty Tier</th>
                <th style={{ padding: '16px 24px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Synching massive CRM payload...</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No customers matching search criteria.</td></tr>
              ) : (
                filteredCustomers.map((customer, i) => {
                  const loyalty = calculateLoyalty(customer.total_ltv);
                  const isSelected = selectedCustomer?.woo_customer_id === customer.woo_customer_id;
                  
                  return (
                    <tr 
                      key={customer.woo_customer_id || i}
                      className="table-row-hover animate-slide-right"
                      onClick={() => setSelectedCustomer(customer)}
                      style={{ 
                        borderBottom: '1px solid var(--border-color)',
                        background: isSelected ? 'rgba(139, 92, 246, 0.08)' : 'transparent',
                        animationDelay: `${i * 30}ms`,
                        cursor: 'pointer'
                      }}
                    >
                      <td style={{ padding: '16px 24px' }}>
                        <div className="flex items-center gap-4">
                          <div style={{ 
                            width: '40px', height: '40px', borderRadius: '50%', 
                            background: isSelected ? 'var(--accent-primary)' : 'var(--bg-elevated)', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 600, fontSize: '18px',
                            transition: 'all 0.3s ease'
                          }}>
                            {customer.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{customer.name}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <div className="flex items-center gap-2">
                          <div style={{ width: '60px', height: '6px', background: 'var(--bg-main)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ 
                              width: `${100 - customer.risk_score}%`, height: '100%', 
                              background: customer.risk_score > 60 ? 'var(--danger)' : customer.risk_score > 30 ? 'var(--warning)' : 'var(--success)'
                            }}></div>
                          </div>
                          <span style={{ fontSize: '13px', fontWeight: 600 }}>{100 - customer.risk_score}/100</span>
                        </div>
                      </td>
                      <td style={{ padding: '16px', fontWeight: 600 }}>${(Number(customer.total_ltv) || 0).toLocaleString()}</td>
                      <td style={{ padding: '16px' }}>
                        <span style={{ 
                          padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 600,
                          backgroundColor: loyalty.bg, color: loyalty.color,
                          display: 'inline-flex', alignItems: 'center', gap: '4px'
                        }}>
                          <Award size={12} /> {loyalty.label}
                        </span>
                      </td>
                      <td style={{ padding: '16px 24px', textAlign: 'right', position: 'relative' }}>
                        <button 
                          className="btn-secondary" 
                          style={{ padding: '8px', borderRadius: '50%' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpenForId(menuOpenForId === customer.woo_customer_id ? null : customer.woo_customer_id);
                          }}
                        >
                          <MoreHorizontal size={16} />
                        </button>
                        
                        {menuOpenForId === customer.woo_customer_id && (
                          <div className="glass-panel animate-fade-in" style={{
                            position: 'absolute', top: '100%', right: '24px', width: '150px', 
                            padding: '8px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '4px'
                          }}>
                            <button 
                              className="table-row-hover" 
                              style={{ width: '100%', textAlign: 'left', padding: '8px', borderRadius: '4px', fontSize: '13px', color: 'var(--text-primary)' }}
                              onClick={(e) => { e.stopPropagation(); showToast(`Opening profile editor for ${customer.name}`); setMenuOpenForId(null); }}
                            >
                              Edit Profile
                            </button>
                            <button 
                              className="table-row-hover" 
                              style={{ width: '100%', textAlign: 'left', padding: '8px', borderRadius: '4px', fontSize: '13px', color: 'var(--danger)' }}
                              onClick={(e) => { e.stopPropagation(); showToast(`Soft-deleting account: ${customer.name}`); setMenuOpenForId(null); }}
                            >
                              Archive Record
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-out 360 Profile Panel */}
      {selectedCustomer && (
        <div className="glass-panel flex-col" style={{ width: '380px', padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '32px 24px 24px 24px', background: 'var(--bg-panel)', borderBottom: '1px solid var(--border-color)', position: 'relative' }}>
            <div style={{ 
              width: '80px', height: '80px', borderRadius: '50%', background: 'var(--accent-gradient)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 700,
              boxShadow: 'var(--shadow-glow)', marginBottom: '16px'
            }}>
              {selectedCustomer.name.charAt(0)}
            </div>
            
            <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{selectedCustomer.name}</h2>
            <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
              <MapPin size={14} /> Los Angeles, CA • Registered Date: {new Date(selectedCustomer.created_at).toLocaleDateString()}
            </div>

            <div className="flex gap-2">
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => showToast('Email sequence initiated!')}>
                <Mail size={16} /> Email
              </button>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => showToast('SMS Ping Triggered!')}>
                <MessageSquare size={16} /> SMS
              </button>
            </div>
          </div>

          <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
            <h3 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Predictive Health
            </h3>
            
            <div className="card" style={{ padding: '16px', marginBottom: '24px', background: 'rgba(255,255,255,0.02)' }}>
              <div className="flex justify-between items-center marginBottom-16">
                <span style={{ color: 'var(--text-secondary)' }}>Churn Risk</span>
                <span className={`badge ${selectedCustomer.risk_score > 60 ? 'badge-error' : selectedCustomer.risk_score > 30 ? 'badge-warning' : 'badge-success'}`}>
                  {selectedCustomer.risk_score}% Probability
                </span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'var(--bg-main)', borderRadius: '2px', overflow: 'hidden', marginTop: '12px' }}>
                <div style={{ width: `${selectedCustomer.risk_score}%`, height: '100%', background: selectedCustomer.risk_score > 60 ? 'var(--danger)' : 'var(--success)' }}></div>
              </div>
            </div>

            <h3 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Automated Workflows
            </h3>
            
            <div className="flex-col gap-2">
              {[
                { label: 'Abandoned Cart Nurture', active: true },
                { label: 'VIP Anniversary Reward', active: selectedCustomer.total_ltv > 5000 },
                { label: 'Win-back Sequence', active: selectedCustomer.risk_score > 60 }
              ].map((flow, i) => (
                <div key={i} className="flex justify-between items-center" style={{ padding: '12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '14px', color: flow.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>{flow.label}</span>
                  {flow.active ? <CheckCircle size={16} color="var(--success)" /> : <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '1px solid var(--border-color)' }}></div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
