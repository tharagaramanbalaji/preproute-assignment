import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Eye, Trash2, FilePlus } from 'lucide-react';
import { useTestCreation } from '../context/TestCreationContext';
import api from '../services/api';
import type { Test } from '../services/mockData';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { startNewTest, loadTest } = useTestCreation();
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'draft'>('all');

  const fetchTests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tests');
      setTests(res.data.data);
    } catch (err) {
      console.error('Error fetching tests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleCreateNew = () => {
    startNewTest('chapterwise');
    navigate('/create-test');
  };

  const handleEditQuestions = async (testId: string) => {
    await loadTest(testId);
    navigate(`/add-questions/${testId}`);
  };

  const handleDelete = async (testId: string) => {
    if (window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
      try {
        await api.delete(`/tests/${testId}`);
        fetchTests();
      } catch (err) {
        alert('Failed to delete the test.');
      }
    }
  };

  // Filter tests based on search query and status filter
  const filteredTests = tests.filter((test) => {
    const matchesSearch =
      test.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      test.subject.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus =
      statusFilter === 'all' || test.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ animation: 'slideIn 0.3s ease' }}>
      {/* Dashboard Top Section */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h2>Test Dashboard</h2>
          <p>Create, manage and publish quizzes and mock tests</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateNew}>
          <Plus size={18} /> Create New Test
        </button>
      </div>

      {/* Toolbar / Filters */}
      <div className="dashboard-toolbar">
        <div className="search-input-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search tests by name or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="search-icon">
            <Search size={18} />
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Filter Status:</span>
          <select
            className="select-field"
            style={{ width: '150px', padding: '8px 12px' }}
            value={statusFilter}
            onChange={(e: any) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="live">Live</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="table-container">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--primary)', fontWeight: '500' }}>
            Loading tests list...
          </div>
        ) : filteredTests.length === 0 ? (
          <div className="empty-state">
            <FilePlus size={48} style={{ color: 'var(--text-muted)' }} />
            <h3>No Tests Found</h3>
            <p>Get started by creating your first test structure.</p>
            <button
              className="btn btn-secondary"
              onClick={handleCreateNew}
              style={{ marginTop: '16px', display: 'inline-flex' }}
            >
              Create Test Structure
            </button>
          </div>
        ) : (
          <table className="test-table">
            <thead>
              <tr>
                <th>Test Name</th>
                <th>Subject</th>
                <th>Topics</th>
                <th>Questions</th>
                <th>Status</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTests.map((test) => (
                <tr key={test.id}>
                  <td style={{ fontWeight: 600 }}>{test.name}</td>
                  <td>{test.subject}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', maxWidth: '200px' }}>
                      {test.topics.map((t, i) => (
                        <span
                          key={i}
                          style={{
                            fontSize: '11px',
                            background: '#f1f5f9',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{test.total_questions || 0} Qs</td>
                  <td>
                    <span className={`status-badge ${test.status || 'draft'}`}>
                      {test.status || 'draft'}
                    </span>
                  </td>
                  <td>
                    {test.created_at
                      ? new Date(test.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })
                      : 'N/A'}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="icon-action-btn"
                        title="Edit Questions"
                        onClick={() => handleEditQuestions(test.id)}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="icon-action-btn delete"
                        title="Delete Test"
                        onClick={() => handleDelete(test.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
