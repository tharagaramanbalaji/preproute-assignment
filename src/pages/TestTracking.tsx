import React from 'react';
import { TrendingUp, Users, CheckCircle } from 'lucide-react';

const TestTracking: React.FC = () => {
  const mockStats = [
    { name: 'Algebra Chapter Test 1', attempts: 124, avgScore: '84%', completion: '98%', status: 'Active' },
    { name: 'Newtonian Physics Mock', attempts: 0, avgScore: '0%', completion: '0%', status: 'Draft' }
  ];

  return (
    <div style={{ animation: 'slideIn 0.3s ease' }}>
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h2>Test Tracking</h2>
          <p>Monitor real-time candidate scores, submissions, and metrics</p>
        </div>
      </div>

      {/* Analytics Card Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '30px' }}>
        <div style={{
          backgroundColor: 'white',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Submissions</div>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>124 Candidates</div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#d1fae5', color: '#10b981' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Average Platform Score</div>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>84.2%</div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#d97706' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Completion Rate</div>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>98.1%</div>
          </div>
        </div>
      </div>

      {/* Tracking Table */}
      <div className="table-container">
        <table className="test-table">
          <thead>
            <tr>
              <th>Active Test Name</th>
              <th>Status</th>
              <th>Total Attempts</th>
              <th>Average Score</th>
              <th>Completion Rate</th>
            </tr>
          </thead>
          <tbody>
            {mockStats.map((stat, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 600 }}>{stat.name}</td>
                <td>
                  <span className={`status-badge ${stat.status.toLowerCase() === 'active' ? 'live' : 'draft'}`}>
                    {stat.status}
                  </span>
                </td>
                <td>{stat.attempts} candidates</td>
                <td style={{ fontWeight: 600 }}>{stat.avgScore}</td>
                <td>{stat.completion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TestTracking;
