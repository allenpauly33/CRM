import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingBag, Settings, Bell, Search, Activity, X, Copy, ExternalLink, Check } from 'lucide-react';

// Components
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import Workflows from './pages/Workflows';
import SettingsPage from './pages/Settings';

function PageTransition() {
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  React.useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), 900);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (!isTransitioning) return null;

  return (
    <div className="transition-overlay">
      <img 
        src="https://kilowott.com/wp-content/uploads/2023/06/kilowott_black_300-1-1.png" 
        alt="Flying Logo" 
        className="fly-logo"
      />
    </div>
  );
}

function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { path: '/customers', icon: <Users size={20} />, label: 'Customers' },
    { path: '/orders', icon: <ShoppingBag size={20} />, label: 'Orders' },
    { path: '/workflows', icon: <Activity size={20} />, label: 'Workflows' },
    { path: '/settings', icon: <Settings size={20} />, label: 'Settings' }
  ];

  return (
    <div className="sidebar pt-0">
      <div className="flex items-center gap-2" style={{ padding: '24px', borderBottom: '1px solid var(--border-color)', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img 
          src="https://kilowott.com/wp-content/uploads/2023/06/kilowott_black_300-1-1.png" 
          alt="Kilowott Logo" 
          style={{ maxHeight: '45px', objectFit: 'contain', filter: 'drop-shadow(0 0 8px rgba(255, 60, 0, 0.4))' }} 
        />
      </div>

      <nav style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                color: isActive ? 'white' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-gradient)' : 'transparent',
                fontWeight: isActive ? 600 : 400,
                borderLeft: isActive ? '4px solid var(--accent-primary)' : '4px solid transparent',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                textDecoration: 'none',
                marginLeft: isActive ? '0' : '4px',
                paddingLeft: isActive ? '16px' : '12px',
                boxShadow: isActive ? '0 4px 12px rgba(255, 60, 0, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <div style={{ color: isActive ? 'white' : 'inherit', display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </div>
              {item.label}
            </Link>
          );
        })}
      </nav>
      
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)', margin: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
          <div style={{ width: '40px', height: '40px', minWidth: '40px', borderRadius: 'var(--radius-full)', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>KA</span>
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>Kilowott Admin</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>admin@kilowott.com</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Header() {
  const [showWooModal, setShowWooModal] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [copied, setCopied] = useState(false);

  const notifications = [
    { title: "James Cameron placed an order", time: "2 mins ago", type: "order", color: "var(--success)" },
    { title: "Diana Prince replied to SMS", time: "1 hr ago", type: "message", color: "var(--accent-secondary)" },
    { title: "Barry Allen trigger: VIP Milestone", time: "3 hrs ago", type: "system", color: "var(--accent-primary)" }
  ];

  return (
    <header className="glass-panel" style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '12px 24px',
      margin: '24px 24px 0 24px',
      borderRadius: 'var(--radius-lg)',
      zIndex: 50
    }}>
      <div style={{ position: 'relative', width: '320px', display: 'flex', alignItems: 'center' }}>
        <Search size={18} style={{ position: 'absolute', left: '16px', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Global search across CRM..." 
          className="input-field"
          style={{ paddingLeft: '44px', background: 'transparent', border: '1px solid transparent', width: '100%', outline: 'none', boxShadow: 'none' }}
          onFocus={(e) => {
            e.currentTarget.style.background = 'var(--bg-elevated)';
            e.currentTarget.style.borderColor = 'var(--border-color)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = 'transparent';
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', position: 'relative' }}>
        <button 
          className="btn-secondary" 
          style={{ padding: '10px', borderRadius: 'var(--radius-full)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => { setShowNotifs(!showNotifs); setShowWooModal(false); }}
        >
          <Bell size={18} />
          <span style={{ position: 'absolute', top: '0px', right: '0px', width: '10px', height: '10px', background: 'var(--accent-primary)', borderRadius: '50%', border: '2px solid var(--bg-panel)' }}></span>
        </button>
        
        <button 
          className="btn-primary" 
          style={{ padding: '10px 20px', fontSize: '14px' }}
          onClick={() => { setShowWooModal(true); setShowNotifs(false); }}
        >
          Connect WooCommerce
        </button>

        {/* Notifications Dropdown */}
        {showNotifs && (
          <div className="glass-panel animate-slide-right" style={{ 
            position: 'absolute', top: '50px', right: '180px', width: '300px', padding: '0', zIndex: 100,
            animationDuration: '0.2s', transformOrigin: 'top right'
          }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ margin: 0, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-primary)' }}>Activity Feed</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {notifications.map((n, i) => (
                <div key={i} className="table-row-hover" style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', gap: '12px', cursor: 'pointer' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: n.color, marginTop: '6px' }} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>{n.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="table-row-hover" style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: 'var(--accent-secondary)', cursor: 'pointer', borderTop: '1px solid var(--border-color)' }}>
              Mark all as read
            </div>
          </div>
        )}

        {/* WooCommerce Modal */}
        {showWooModal && (
          <>
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 99 }} onClick={() => setShowWooModal(false)}></div>
            <div className="card animate-slide-up" style={{ 
              position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', 
              width: '450px', zIndex: 100, boxShadow: 'var(--shadow-lg)' 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShoppingBag size={20} color="var(--accent-primary)"/> Link Webstore
                </h2>
                <button onClick={() => setShowWooModal(false)} style={{ color: 'var(--text-muted)' }}><X size={20}/></button>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
                Copy the Webhook URL below and paste it into your WordPress Admin (`WooCommerce {'->'} Settings {'->'} Advanced {'->'} Webhooks`).
              </p>
              
              <div style={{ background: 'var(--bg-main)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <code style={{ color: 'var(--accent-secondary)', fontSize: '13px' }}>https://smee.io/novacrmwoo</code>
                <button 
                  className="btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                  onClick={() => {
                    navigator.clipboard.writeText('https://smee.io/novacrmwoo');
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />} {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <a href="https://woocommerce.com/document/webhooks/" target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>
                <ExternalLink size={14}/> Read WooCommerce Setup Docs
              </a>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <PageTransition />
        <Navigation />
        <div className="main-content">
          <Header />
          <main style={{ padding: '24px', flex: '1', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/workflows" element={<Workflows />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
