import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, Edit2, Clock, HelpCircle, Award, Calendar, ChevronDown, Gauge, Eye } from 'lucide-react';
import { useTestCreation } from '../context/TestCreationContext';
import api from '../services/api';
import type { Subject, Topic, SubTopic } from '../services/mockData';

const PreviewPublish: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { currentTest, currentQuestions, loadTest } = useTestCreation();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Scheduling states matching mockup defaults
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('schedule');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [liveUntil, setLiveUntil] = useState<'always' | '1week' | '2weeks' | '3weeks' | '1month' | 'custom'>('custom');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    if (testId) {
      loadTest(testId);
    }
  }, [testId]);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const subRes = await api.get('/subjects');
        setSubjects(subRes.data.data);

        if (currentTest) {
          const topRes = await api.get(`/topics/subject/${currentTest.subject}`);
          setTopics(topRes.data.data);

          const subTopRes = await api.post('/sub-topics/multi-topics', { topicIds: currentTest.topics });
          setSubTopics(subTopRes.data.data);
        }
      } catch (err) {
        console.error('Error fetching metadata:', err);
      }
    };
    fetchMetadata();
  }, [currentTest]);

  const handleConfirm = async () => {
    if (!currentTest) return;
    setIsPublishing(true);
    try {
      const payload = {
        status: publishMode === 'now' ? 'live' : 'draft',
        // Storing scheduling metadata on the mock test object
        schedule_mode: publishMode,
        schedule_date: publishMode === 'schedule' ? scheduleDate : undefined,
        schedule_time: publishMode === 'schedule' ? scheduleTime : undefined,
        live_until: liveUntil,
        end_date: liveUntil === 'custom' ? endDate : undefined,
        end_time: liveUntil === 'custom' ? endTime : undefined
      };
      await api.put(`/tests/${currentTest.id}`, payload);
      setShowSuccessModal(true);
    } catch (err) {
      alert('Failed to publish the test. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleModalClose = () => {
    setShowSuccessModal(false);
    navigate('/dashboard');
  };

  if (!currentTest) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading test overview...</div>;
  }

  // Hydrate display names
  const subjectName = subjects.find(s => s.id === currentTest.subject)?.name || currentTest.subject;
  const topicNames = currentTest.topics.map(tid => topics.find(t => t.id === tid)?.name || tid);
  const subTopicNames = currentTest.sub_topics.map(stid => subTopics.find(st => st.id === stid)?.name || stid);

  const renderRadioOption = (key: typeof liveUntil, label: string) => {
    const isSelected = liveUntil === key;
    return (
      <label style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '14px',
        fontWeight: 500,
        color: 'var(--text-primary)',
        cursor: 'pointer',
        userSelect: 'none'
      }}>
        <input
          type="radio"
          name="liveUntil"
          checked={isSelected}
          onChange={() => setLiveUntil(key)}
          style={{ display: 'none' }}
        />
        <div style={{
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          border: isSelected ? '6px solid #6366f1' : '2px solid var(--border-color)',
          backgroundColor: 'white',
          transition: 'all 0.15s ease',
          flexShrink: 0
        }} />
        <span>{label}</span>
      </label>
    );
  };

  return (
    <div style={{ animation: 'slideIn 0.3s ease', padding: '10px 20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Title & Completion status */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>Test creation</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Test created</h2>
          <span style={{
            backgroundColor: '#ecfdf5',
            color: '#059669',
            border: '1px solid #a7f3d0',
            fontSize: '12px',
            fontWeight: 600,
            padding: '4px 12px',
            borderRadius: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <Check size={13} />
            All {currentQuestions.length} Questions done
          </span>
        </div>
      </div>

      {/* Review details Card */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative'
      }}>
        {/* Buttons Row */}
        <div style={{ position: 'absolute', right: '24px', top: '24px', display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => setShowPreviewModal(true)}
            style={{
              color: '#4f46e5',
              cursor: 'pointer',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1.5px solid #e0e7ff',
              backgroundColor: '#e0e7ff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 600
            }}
          >
            <Eye size={14} /> View Test
          </button>
          
          <button
            onClick={() => navigate('/create-test')}
            style={{
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Edit test details"
          >
            <Edit2 size={16} />
          </button>
        </div>

        {/* Type pill */}
        <span style={{
          display: 'inline-block',
          backgroundColor: '#1e1b4b',
          color: 'white',
          fontSize: '11px',
          fontWeight: 700,
          padding: '4px 12px',
          borderRadius: '16px',
          marginBottom: '16px'
        }}>
          {currentTest.type === 'chapterwise' ? 'Chapter Wise' : currentTest.type === 'pyq' ? 'PYQ' : 'Mock Test'}
        </span>

        {/* Heading & difficulty */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <span style={{ fontSize: '20px' }}>📚</span>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {currentTest.name || 'Chapter 1'}
          </h3>
          <span style={{
            backgroundColor: '#e6fffa',
            border: '1px solid #b2f5ea',
            color: '#0d9488',
            fontSize: '11px',
            fontWeight: 600,
            padding: '4px 12px',
            borderRadius: '16px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            textTransform: 'capitalize'
          }}>
            <Gauge size={12} />
            {currentTest.difficulty}
          </span>
        </div>

        {/* Info Grid and metrics */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
          {/* Metadata list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '13px' }}>
              <span style={{ width: '90px', color: 'var(--text-muted)', fontWeight: 500 }}>Subject</span>
              <span style={{ marginRight: '8px', color: 'var(--text-muted)' }}>:</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{subjectName}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '13px' }}>
              <span style={{ width: '90px', color: 'var(--text-muted)', fontWeight: 500 }}>Topic</span>
              <span style={{ marginRight: '8px', color: 'var(--text-muted)' }}>:</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {topicNames.map((name, i) => (
                  <span key={i} style={{
                    border: '1px solid #fde68a',
                    color: '#b45309',
                    backgroundColor: '#fffbeb',
                    padding: '2px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600
                  }}>
                    {name}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', fontSize: '13px' }}>
              <span style={{ width: '90px', color: 'var(--text-muted)', fontWeight: 500 }}>Sub Topic</span>
              <span style={{ marginRight: '8px', color: 'var(--text-muted)' }}>:</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {subTopicNames.map((name, i) => (
                  <span key={i} style={{
                    border: '1px solid #fde68a',
                    color: '#b45309',
                    backgroundColor: '#fffbeb',
                    padding: '2px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600
                  }}>
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metrics box on right */}
          <div style={{
            border: '1.5px solid var(--border-color)',
            borderRadius: '8px',
            padding: '10px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: '#f8fafc'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              <Clock size={14} color="var(--text-muted)" />
              <span>{currentTest.total_time} Min</span>
            </div>
            <div style={{ height: '16px', width: '1px', backgroundColor: '#cbd5e1' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              <HelpCircle size={14} color="var(--text-muted)" />
              <span>{currentQuestions.length || currentTest.total_questions} Q's</span>
            </div>
            <div style={{ height: '16px', width: '1px', backgroundColor: '#cbd5e1' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              <Award size={14} color="var(--text-muted)" />
              <span>{currentTest.total_marks} Marks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scheduler Tab controller */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginTop: '10px' }}>
        <button
          type="button"
          onClick={() => setPublishMode('now')}
          style={{
            padding: '8px 24px',
            borderRadius: '6px',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer',
            backgroundColor: publishMode === 'now' ? '#eff6ff' : '#f8fafc',
            border: publishMode === 'now' ? '1px solid #3b82f6' : '1px solid var(--border-color)',
            color: publishMode === 'now' ? '#1d4ed8' : 'var(--text-secondary)'
          }}
        >
          Publish Now
        </button>
        <button
          type="button"
          onClick={() => setPublishMode('schedule')}
          style={{
            padding: '8px 24px',
            borderRadius: '6px',
            fontWeight: 600,
            fontSize: '13px',
            cursor: 'pointer',
            backgroundColor: publishMode === 'schedule' ? '#eff6ff' : '#f8fafc',
            border: publishMode === 'schedule' ? '1px solid #3b82f6' : '1px solid var(--border-color)',
            color: publishMode === 'schedule' ? '#1d4ed8' : 'var(--text-secondary)'
          }}
        >
          Schedule Publish
        </button>
      </div>

      {/* Select Date and Time Pickers */}
      {publishMode === 'schedule' && (
        <div style={{ animation: 'slideIn 0.2s ease', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Select Date and Time</h4>
          <div style={{ display: 'flex', gap: '16px', maxWidth: '600px' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type="date"
                className="input-field"
                style={{ height: '44px', paddingRight: '40px', cursor: 'pointer', borderRadius: '8px' }}
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
              />
              <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }}>
                <Calendar size={18} />
              </div>
            </div>
            
            <div style={{ flex: 1, position: 'relative' }}>
              <input
                type="time"
                className="input-field"
                style={{ height: '44px', paddingRight: '40px', cursor: 'pointer', borderRadius: '8px' }}
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
              />
              <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }}>
                <ChevronDown size={18} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live Until selection grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Live Until</h4>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
          Choose how long this test should remain available on the platform.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px 40px',
          maxWidth: '600px',
          marginTop: '12px',
          marginBottom: '12px'
        }}>
          {renderRadioOption('always', 'Always Available')}
          {renderRadioOption('3weeks', '3 Weeks')}
          {renderRadioOption('1week', '1 Week')}
          {renderRadioOption('1month', '1 Month')}
          {renderRadioOption('2weeks', '2 Weeks')}
          {renderRadioOption('custom', 'Custom Duration')}
        </div>
      </div>

      {/* Custom Duration Date/Time inputs */}
      {liveUntil === 'custom' && (
        <div style={{ animation: 'slideIn 0.2s ease', display: 'flex', gap: '16px', maxWidth: '600px', marginBottom: '10px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="date"
              className="input-field"
              style={{ height: '44px', paddingRight: '40px', cursor: 'pointer', borderRadius: '8px' }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }}>
              <Calendar size={18} />
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative' }}>
            <input
              type="time"
              className="input-field"
              style={{ height: '44px', paddingRight: '40px', cursor: 'pointer', borderRadius: '8px' }}
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
            <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', pointerEvents: 'none' }}>
              <ChevronDown size={18} />
            </div>
          </div>
        </div>
      )}

      {/* Bottom actions row */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '20px' }}>
        <button
          type="button"
          onClick={() => navigate(`/add-questions/${currentTest.id}`)}
          style={{
            padding: '10px 28px',
            backgroundColor: '#f1f5f9',
            color: '#4b5563',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isPublishing}
          style={{
            padding: '10px 28px',
            backgroundColor: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          {isPublishing ? 'Processing...' : 'Confirm'}
        </button>
      </div>

      {/* Success Modal overlay */}
      {showSuccessModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          animation: 'fadeIn 0.2s'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '32px',
            borderRadius: '12px',
            width: '400px',
            textAlign: 'center',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'var(--success-light)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Check size={32} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 700 }}>
              {publishMode === 'schedule' ? 'Test Scheduled!' : 'Test Published Live!'}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Your test <strong>{currentTest.name}</strong> has been {publishMode === 'schedule' ? 'scheduled' : 'published'} successfully.
            </p>
            <button
              onClick={handleModalClose}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', height: '44px', marginTop: '10px' }}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Test Preview Modal */}
      {showPreviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '40px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '800px',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-lg)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>{currentTest.name}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {subjectName} | {currentTest.difficulty} | {currentTest.total_time} mins
                </span>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                style={{ cursor: 'pointer', border: 'none', background: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600 }}
              >
                Close
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {currentQuestions.map((q, idx) => (
                <div key={q.id || idx} style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '16px',
                  backgroundColor: 'white'
                }}>
                  <span style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '13px', display: 'block', marginBottom: '8px' }}>
                    Question {idx + 1}
                  </span>

                  <div
                    style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px', lineHeight: '1.5' }}
                    dangerouslySetInnerHTML={{ __html: q.question }}
                  />

                  {q.media_url && (
                    <div style={{ marginBottom: '12px', maxWidth: '240px', borderRadius: '6px', overflow: 'hidden' }}>
                      <img src={q.media_url} alt="attachment" style={{ width: '100%', maxHeight: '160px', objectFit: 'contain' }} />
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                    {(['option1', 'option2', 'option3', 'option4'] as const).map((optKey) => {
                      const isCorrect = q.correct_option === optKey;
                      return (
                        <div
                          key={optKey}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: isCorrect ? '1.5px solid var(--success)' : '1px solid var(--border-color)',
                            backgroundColor: isCorrect ? 'var(--success-light)' : 'var(--bg-primary)',
                            fontSize: '13px',
                            color: isCorrect ? '#065f46' : 'var(--text-secondary)',
                            fontWeight: isCorrect ? 600 : 400
                          }}
                        >
                          <span style={{ fontWeight: 600, marginRight: '4px' }}>{optKey.replace('option', '')}:</span>
                          {q[optKey]}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div style={{ padding: '8px 12px', backgroundColor: '#f8fafc', borderLeft: '3px solid var(--border-focus)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-primary"
                onClick={() => setShowPreviewModal(false)}
                style={{ padding: '8px 24px' }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviewPublish;
