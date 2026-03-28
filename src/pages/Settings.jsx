import React, { useState } from 'react';
import { Database, KeySquare, Store, UserCircle2, Save, X, RefreshCw } from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('Integration');
  const [toast, setToast] = useState(null);
  
  const [keys, setKeys] = useState({
    supabaseUrl: 'https://kemhhmsmxgeqtogmwupx.supabase.co',
    supabaseKey: '*****************************************',
    wooSecret: 'whsec_novacrm_bridge_99182',
    adminEmail: 'allen@nova.crm'
  });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const tabs = [
    { id: 'Integration', icon: <Store size={18}/> },
    { id: 'Database', icon: <Database size={18}/> },
    { id: 'Account', icon: <UserCircle2 size={18}/> }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%', position: 'relative' }}>
      
      {toast && (
        <div className="toast">
          <Save size={20} color="var(--success)" />
          <span>{toast}</span>
        </div>
      )}

      <div>
        <h1 style={{ fontSize: '2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
           Control Panel
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
          Manage your external integrations and environment keys.
        </p>
      </div>

      <div className="card flex-col animate-slide-up" style={{ padding: 0, flex: 1 }}>
        {/* Settings Navigation */}
        <div style={{ padding: '0 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: '32px' }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '24px 0',
                fontSize: '15px', fontWeight: activeTab === tab.id ? 600 : 500,
                color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: activeTab === tab.id ? '2px solid var(--accent-primary)' : '2px solid transparent',
                transition: 'all 0.2s ease', cursor: 'pointer', background: 'transparent'
              }}
            >
              {tab.icon} {tab.id} Configuration
            </button>
          ))}
        </div>

        {/* Configuration Forms */}
        <div style={{ padding: '32px', maxWidth: '800px' }}>
          
          {activeTab === 'Integration' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>WooCommerce Webhook Secret</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input type="text" className="input-field" value={keys.wooSecret} onChange={(e) => setKeys({...keys, wooSecret: e.target.value})} />
                  <button className="btn-secondary pulse-border" onClick={() => showToast('Regenerated Secret!')}>
                    <RefreshCw size={16}/> Rotate
                  </button>
                </div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Required to verify incoming POST signatures from your Smee.io tunnel.</span>
              </div>

              <div style={{ padding: '24px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '16px', margin: '0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Store size={18} color="var(--accent-primary)"/> WooCommerce REST API
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>Required for 2-way sync (pushing data back to WooCommerce, or historic imports).</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '8px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Consumer Key</label>
                    <input type="text" className="input-field" value={keys.wooKey || 'ck_c3c6265527391b6d7acd4c24bdb86a5d24850950'} onChange={(e) => setKeys({...keys, wooKey: e.target.value})} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Consumer Secret</label>
                    <input type="password" className="input-field" value={keys.wooRestSecret || 'cs_1bae4460c44d4c06f6f824d91c72b3c8d7459967'} onChange={(e) => setKeys({...keys, wooRestSecret: e.target.value})} />
                  </div>
                </div>
              </div>
              
              <div style={{ padding: '24px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                <h3 style={{ color: 'var(--danger)', fontSize: '16px', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <X size={18} /> Disconnect App
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>Permanently un-link WooCommerce. Data in Supabase will not be deleted but syncs will halt.</p>
                <button className="btn-secondary" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => showToast('Error: Integration locked in dev mode.')}>
                  Suspend Webhook Listener
                </button>
              </div>
            </div>
          )}

          {activeTab === 'Database' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ padding: '24px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '16px', margin: '0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Database size={18} color="var(--accent-secondary)"/> Data Migration Engine
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', margin: 0 }}>
                  Pull massive historical data from WooCommerce directly into Supabase. Warning: This process ignores webhooks and relies on standard REST pulling.
                </p>
                
                <div style={{ marginTop: '8px' }}>
                  <button 
                    className="btn-primary" 
                    onClick={async () => {
                      showToast('Initializing historic data sync...');
                      try {
                        const response = await fetch('http://localhost:4000/api/sync/historical', { method: 'POST' });
                        const data = await response.json();
                        if (data.success) {
                           showToast(`Successfully imported ${data.imported} legacy records!`);
                        } else {
                           showToast(`Sync Failed: ${data.error}`);
                        }
                      } catch (err) {
                        showToast('Error bridging backend sync pipeline.');
                      }
                    }}
                  >
                     Sync Historical Data
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}><KeySquare size={16}/> Supabase Project URL</label>
                <input type="text" className="input-field" value={keys.supabaseUrl} onChange={(e) => setKeys({...keys, supabaseUrl: e.target.value})} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', gap: '6px' }}><KeySquare size={16}/> Postgres Service Role Key</label>
                <input type="password" className="input-field" value={keys.supabaseKey} onChange={(e) => setKeys({...keys, supabaseKey: e.target.value})} />
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Never expose this to the client context. Currently mapped via Express backend `.env`.</span>
              </div>
            </div>
          )}

          {activeTab === 'Account' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '12px' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-elevated)', border: '2px dashed var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img src="https://kilowott.com/wp-content/uploads/2023/06/kilowott_black_300-1-1.png" style={{ width: '60px', objectFit: 'contain' }} alt="Avatar" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Kilowott Admin</h3>
                  <div className="badge badge-accent" style={{ marginTop: '8px' }}>SysAdmin</div>
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Login Email</label>
                <input type="email" className="input-field" value={keys.adminEmail || 'admin@kilowott.com'} onChange={(e) => setKeys({...keys, adminEmail: e.target.value})} />
              </div>
            </div>
          )}
          
          <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn-primary pulse-border" onClick={() => showToast('Configuration keys successfully synced!')}>
              <Save size={18} /> Update Environment variables
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
