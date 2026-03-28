import React, { useState } from 'react';
import { Mail, MessageSquare, Plus, Activity, Zap, CheckCircle2, CircleDashed } from 'lucide-react';

const Workflows = () => {
  const [workflows, setWorkflows] = useState([
    { id: 1, name: 'Abandoned Cart Nurture', type: 'Email', status: 'Active', triggers: 142, conversions: '12.4%' },
    { id: 2, name: 'VIP Anniversary Reward', type: 'SMS', status: 'Active', triggers: 89, conversions: '45.1%' },
    { id: 3, name: 'Win-back Sequence', type: 'Email', status: 'Draft', triggers: 0, conversions: '0%' },
    { id: 4, name: 'Order Shipped Alert', type: 'SMS + Email', status: 'Active', triggers: 1045, conversions: 'N/A' },
  ]);

  const toggleStatus = (id) => {
    setWorkflows(workflows.map(w => {
      if (w.id === id) {
        return { ...w, status: w.status === 'Active' ? 'Draft' : 'Active' };
      }
      return w;
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>
      <div style={{ display: 'flex', justifyBetween: 'space-between', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={28} color="var(--accent-secondary)" /> Automations
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            Visual logic builder connecting your WooCommerce triggers directly to Supabase Edge Functions.
          </p>
        </div>
        <button className="btn-primary" style={{ padding: '10px 24px' }}>
          <Plus size={18} /> New Workflow
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
        {workflows.map(workflow => (
          <div key={workflow.id} className="card animate-slide-up" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  {workflow.type.includes('SMS') ? <MessageSquare size={16} color="var(--accent-secondary)"/> : <Mail size={16} color="var(--accent-primary)"/>}
                  <span style={{ fontSize: '13px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>{workflow.type}</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{workflow.name}</h3>
              </div>
              
              {/* Toggle Switch */}
              <button 
                onClick={() => toggleStatus(workflow.id)}
                style={{ 
                  background: 'transparent',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  color: workflow.status === 'Active' ? 'var(--success)' : 'var(--text-muted)',
                  fontSize: '14px', fontWeight: 600
                }}
              >
                {workflow.status === 'Active' ? <CheckCircle2 size={18} fill="var(--success-bg)" /> : <CircleDashed size={18} />}
                {workflow.status}
              </button>
            </div>

            <div style={{ background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--radius-md)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', border: '1px solid var(--border-color)' }}>
               <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>All-Time Triggers</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{workflow.triggers}</div>
               </div>
               <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Conversion Rate</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>{workflow.conversions}</div>
               </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '8px' }}>
               <button className="text-gradient" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: 600 }}>
                 <Activity size={14} color="var(--accent-primary)"/> Edit Canvas
               </button>
            </div>
            
          </div>
        ))}

        {/* Create New Canvas Module */}
        <div className="card animate-slide-up" style={{ 
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
            minHeight: '260px', background: 'rgba(255,255,255,0.01)', borderStyle: 'dashed', cursor: 'pointer' 
          }}
          onClick={() => alert("Launching Canvas Builder...")}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Plus size={24} color="var(--text-secondary)" />
          </div>
          <h3 style={{ color: 'var(--text-primary)' }}>Start from Scratch</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Build a custom automation flow</p>
        </div>

      </div>
    </div>
  );
};

export default Workflows;
