import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  ChevronRight,
  Trash2,
  Plus,
  FileSpreadsheet,
  Edit2,
  Clock,
  HelpCircle,
  Award,
  X,
  ChevronDown,
  Type,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link,
  AlignLeft,
  List,
  ListOrdered,
  Grid,
  Image,
  Palette,
  Shuffle,
  Eye
} from 'lucide-react';
import { useTestCreation } from '../context/TestCreationContext';
import api from '../services/api';
import type { Topic, SubTopic, Subject, Question } from '../services/mockData';
import './AddQuestions.css';

interface LocalQuestionDraft {
  id?: string;
  type: 'mcq';
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correct_option: 'option1' | 'option2' | 'option3' | 'option4';
  explanation: string;
  difficulty: NonNullable<Question['difficulty']>;
  topic_id: string;
  sub_topic_id: string;
  media_url?: string;
}

const mapDraftToSavePayload = (q: LocalQuestionDraft) => ({
  type: q.type,
  question: q.question,
  option1: q.option1,
  option2: q.option2,
  option3: q.option3,
  option4: q.option4,
  correct_option: q.correct_option,
  explanation: q.explanation || undefined,
  difficulty: q.difficulty || undefined,
  topic_id: q.topic_id || undefined,
  sub_topic_id: q.sub_topic_id || undefined,
  media_url: q.media_url || undefined
});

const normalizeDifficulty = (value?: string): NonNullable<Question['difficulty']> => {
  const normalized = value?.trim().toLowerCase();
  if (normalized === 'medium') return 'medium';
  if (normalized === 'difficult' || normalized === 'hard') return 'difficult';
  return 'easy';
};

const AddQuestions: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { currentTest, currentQuestions, loadTest, saveQuestions } = useTestCreation();

  // Scope Metadata States
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  
  // Local active index & questions slots array
  const [activeIndex, setActiveIndex] = useState(0);
  const [localQuestions, setLocalQuestions] = useState<LocalQuestionDraft[]>([]);
  const [isLoadingMetadata, setIsLoadingMetadata] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const editorRef = React.useRef<HTMLDivElement>(null);
  const csvInputRef = React.useRef<HTMLInputElement>(null);
  const [hasInitializedEditor, setHasInitializedEditor] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Sync content from state to editor div when activeIndex changes
  useEffect(() => {
    if (editorRef.current && localQuestions.length > 0) {
      editorRef.current.innerHTML = localQuestions[activeIndex]?.question || '';
    }
  }, [activeIndex]);

  // Handle initial load populate
  useEffect(() => {
    if (editorRef.current && localQuestions.length > 0 && !hasInitializedEditor) {
      editorRef.current.innerHTML = localQuestions[activeIndex]?.question || '';
      setHasInitializedEditor(true);
    }
  }, [localQuestions, hasInitializedEditor]);

  // Load test details
  useEffect(() => {
    if (testId) {
      loadTest(testId);
    }
  }, [testId]);

  // Load subjects, topics, and subtopics config
  useEffect(() => {
    const fetchMetadata = async () => {
      if (!currentTest) return;
      setIsLoadingMetadata(true);
      try {
        const subRes = await api.get('/subjects');
        setSubjects(subRes.data.data);

        const topicsRes = await api.get(`/topics/subject/${currentTest.subject}`);
        const testTopics = topicsRes.data.data.filter((t: Topic) => currentTest.topics.includes(t.id));
        setTopics(testTopics);

        if (currentTest.topics.length > 0) {
          const subTopicsRes = await api.post('/sub-topics/multi-topics', { topicIds: currentTest.topics });
          const testSubTopics = subTopicsRes.data.data.filter((st: SubTopic) => currentTest.sub_topics.includes(st.id));
          setSubTopics(testSubTopics);
        }
      } catch (err) {
        console.error('Error loading question scope details:', err);
      } finally {
        setIsLoadingMetadata(false);
      }
    };
    fetchMetadata();
  }, [currentTest]);

  // Populate questions slots when test details are loaded
  useEffect(() => {
    if (!currentTest) return;
    
    const totalSlots = currentTest.total_questions || 50;
    const initialSlots: LocalQuestionDraft[] = Array.from({ length: totalSlots }, (_, idx) => {
      // Find if there is an existing question in currentQuestions for this index
      const existing = currentQuestions[idx];
      if (existing) {
        return {
          id: existing.id,
          type: 'mcq',
          question: existing.question || '',
          option1: existing.option1 || '',
          option2: existing.option2 || '',
          option3: existing.option3 || '',
          option4: existing.option4 || '',
          correct_option: existing.correct_option || 'option1',
          explanation: existing.explanation || '',
          difficulty: normalizeDifficulty(existing.difficulty),
          topic_id: existing.topic_id || '',
          sub_topic_id: existing.sub_topic_id || '',
          media_url: existing.media_url
        };
      }
      return {
        type: 'mcq',
        question: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        correct_option: 'option1',
        explanation: '',
        difficulty: 'easy',
        topic_id: '',
        sub_topic_id: ''
      };
    });

    setLocalQuestions(initialSlots);
  }, [currentTest, currentQuestions]);

  const activeQuestion = localQuestions[activeIndex] || {
    type: 'mcq',
    question: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correct_option: 'option1',
    explanation: '',
    difficulty: 'easy',
    topic_id: '',
    sub_topic_id: ''
  };

  // Helper to check if a question draft is complete/valid
  const isQuestionComplete = (q: LocalQuestionDraft) => {
    return (
      q.question.trim().length > 0 &&
      q.option1.trim().length > 0 &&
      q.option2.trim().length > 0 &&
      q.option3.trim().length > 0 &&
      q.option4.trim().length > 0 &&
      q.correct_option
    );
  };

  // Update active question field
  const updateActiveQuestion = (fields: Partial<LocalQuestionDraft>) => {
    setLocalQuestions((prev) => {
      const updated = [...prev];
      updated[activeIndex] = {
        ...updated[activeIndex],
        ...fields
      };
      return updated;
    });
  };

  // Clear active question fields
  const handleDeleteActive = () => {
    if (window.confirm('Clear all inputs for this question slot?')) {
      updateActiveQuestion({
        question: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        correct_option: 'option1',
        explanation: '',
        difficulty: 'easy',
        topic_id: '',
        sub_topic_id: ''
      });
      if (editorRef.current) {
        editorRef.current.innerHTML = '';
      }
    }
  };

  // Delete the active question slot entirely
  const handleDeleteQuestionSlot = async () => {
    if (localQuestions.length <= 1) {
      alert('A test must have at least one question slot.');
      return;
    }

    if (window.confirm(`Are you sure you want to delete Question ${activeIndex + 1}?`)) {
      const updatedQuestions = localQuestions.filter((_, idx) => idx !== activeIndex);
      setLocalQuestions(updatedQuestions);

      // Adjust activeIndex if it's now out of bounds
      if (activeIndex >= updatedQuestions.length) {
        setActiveIndex(updatedQuestions.length - 1);
      }

      // Update test questions count on mock API
      if (currentTest) {
        try {
          await api.put(`/tests/${currentTest.id}`, { total_questions: updatedQuestions.length });
        } catch (err) {
          console.error('Failed to update total questions count:', err);
        }
      }
    }
  };

  // Shuffle the order of local question drafts
  const handleShuffleQuestions = () => {
    if (localQuestions.length <= 1) return;

    if (window.confirm('Are you sure you want to shuffle the order of the questions?')) {
      const shuffled = [...localQuestions];
      // Fisher-Yates shuffle algorithm
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setLocalQuestions(shuffled);
      setActiveIndex(0);
    }
  };

  const handleRenameTest = async () => {
    if (!currentTest) return;
    const newName = prompt('Enter new name for the test:', currentTest.name);
    if (newName && newName.trim() && newName.trim() !== currentTest.name) {
      try {
        await api.put(`/tests/${currentTest.id}`, { name: newName.trim() });
        await loadTest(currentTest.id);
      } catch (err) {
        alert('Failed to rename the test.');
      }
    }
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      try {
        const rows = parseCSV(text);
        if (rows.length < 2) {
          alert('CSV file is empty or has no data rows.');
          return;
        }

        const headers = rows[0].map(h => h.trim().toLowerCase());
        const dataRows = rows.slice(1);

        // Find column indexes based on headers
        const qIdx = headers.indexOf('question');
        const opt1Idx = headers.indexOf('option1');
        const opt2Idx = headers.indexOf('option2');
        const opt3Idx = headers.indexOf('option3');
        const opt4Idx = headers.indexOf('option4');
        const correctIdx = headers.indexOf('correct_option') !== -1 ? headers.indexOf('correct_option') : headers.indexOf('correct');
        const expIdx = headers.indexOf('explanation');
        const diffIdx = headers.indexOf('difficulty');
        const topicIdx = headers.indexOf('topic');
        const subTopicIdx = headers.indexOf('sub_topic');

        // Check required fields
        if (qIdx === -1 || opt1Idx === -1 || opt2Idx === -1 || opt3Idx === -1 || opt4Idx === -1 || correctIdx === -1) {
          alert('CSV must contain headers: question, option1, option2, option3, option4, correct_option');
          return;
        }

        const parsedQuestions: LocalQuestionDraft[] = [];

        for (const row of dataRows) {
          if (row.length < 6 || !row[qIdx]?.trim()) continue;

          // Normalize correct option
          let correctVal = row[correctIdx]?.trim().toLowerCase() || 'option1';
          if (correctVal === '1' || correctVal === 'option1' || correctVal.includes('option 1')) {
            correctVal = 'option1';
          } else if (correctVal === '2' || correctVal === 'option2' || correctVal.includes('option 2')) {
            correctVal = 'option2';
          } else if (correctVal === '3' || correctVal === 'option3' || correctVal.includes('option 3')) {
            correctVal = 'option3';
          } else if (correctVal === '4' || correctVal === 'option4' || correctVal.includes('option 4')) {
            correctVal = 'option4';
          } else {
            correctVal = 'option1';
          }

          // Try to map topic and sub-topic name to IDs
          let topicId = '';
          if (topicIdx !== -1 && row[topicIdx]) {
            const tName = row[topicIdx].trim();
            const matchedTopic = topics.find(t => t.name.toLowerCase() === tName.toLowerCase());
            if (matchedTopic) {
              topicId = matchedTopic.id;
            } else if (tName) {
              // Create custom topic
              const newId = `top-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
              const newTopic: Topic = { id: newId, name: tName, subject_id: currentTest?.subject || '' };
              const localTopics = JSON.parse(localStorage.getItem('preproute_topics') || '[]');
              localTopics.push(newTopic);
              localStorage.setItem('preproute_topics', JSON.stringify(localTopics));
              setTopics(prev => [...prev, newTopic]);
              topicId = newId;
            }
          }

          let subTopicId = '';
          if (subTopicIdx !== -1 && row[subTopicIdx]) {
            const stName = row[subTopicIdx].trim();
            const matchedSubTopic = subTopics.find(st => st.name.toLowerCase() === stName.toLowerCase());
            if (matchedSubTopic) {
              subTopicId = matchedSubTopic.id;
            } else if (stName && topicId) {
              // Create custom sub-topic
              const newId = `subtop-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
              const newSubTopic: SubTopic = { id: newId, name: stName, topic_id: topicId };
              const localSubTopics = JSON.parse(localStorage.getItem('preproute_sub_topics') || '[]');
              localSubTopics.push(newSubTopic);
              localStorage.setItem('preproute_sub_topics', JSON.stringify(localSubTopics));
              setSubTopics(prev => [...prev, newSubTopic]);
              subTopicId = newId;
            }
          }

          parsedQuestions.push({
            type: 'mcq',
            question: row[qIdx],
            option1: row[opt1Idx] || '',
            option2: row[opt2Idx] || '',
            option3: row[opt3Idx] || '',
            option4: row[opt4Idx] || '',
            correct_option: correctVal as any,
            explanation: expIdx !== -1 ? row[expIdx] || '' : '',
            difficulty: normalizeDifficulty(diffIdx !== -1 ? row[diffIdx] : undefined),
            topic_id: topicId,
            sub_topic_id: subTopicId
          });
        }

        if (parsedQuestions.length === 0) {
          alert('No valid questions found in CSV.');
          return;
        }

        // Merge or replace questions
        if (window.confirm(`Found ${parsedQuestions.length} questions. Do you want to replace current questions? (Cancel to append)`)) {
          setLocalQuestions(parsedQuestions);
          setActiveIndex(0);
          if (editorRef.current) {
            editorRef.current.innerHTML = parsedQuestions[0].question;
          }
          if (currentTest) {
            await api.put(`/tests/${currentTest.id}`, { total_questions: parsedQuestions.length });
          }
        } else {
          const merged = [...localQuestions.filter(q => isQuestionComplete(q)), ...parsedQuestions];
          setLocalQuestions(merged);
          if (currentTest) {
            await api.put(`/tests/${currentTest.id}`, { total_questions: merged.length });
          }
        }

        alert(`Successfully imported ${parsedQuestions.length} questions from CSV!`);
      } catch (err) {
        console.error(err);
        alert('Error parsing CSV. Ensure it has correct headers and format.');
      }
    };

    reader.readAsText(file);
    e.target.value = '';
  };

  const parseCSV = (text: string): string[][] => {
    const result: string[][] = [];
    const lines = text.split(/\r?\n/);
    
    for (const line of lines) {
      if (!line.trim()) continue;
      const row: string[] = [];
      let insideQuote = false;
      let entry = '';
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          row.push(entry.trim());
          entry = '';
        } else {
          entry += char;
        }
      }
      row.push(entry.trim());
      result.push(row);
    }
    return result;
  };

  const applyFormatting = (action: string) => {
    // Force focus in the editor div first
    editorRef.current?.focus();

    switch (action) {
      case 'Bold':
        document.execCommand('bold', false);
        break;
      case 'Italic':
        document.execCommand('italic', false);
        break;
      case 'Underline':
        document.execCommand('underline', false);
        break;
      case 'Strikethrough':
        document.execCommand('strikeThrough', false);
        break;
      case 'Link':
        const url = prompt('Enter URL:', 'https://');
        if (url) {
          document.execCommand('createLink', false, url);
        }
        break;
      case 'Align':
        document.execCommand('justifyCenter', false);
        break;
      case 'Bullet List':
        document.execCommand('insertUnorderedList', false);
        break;
      case 'Numbered List':
        document.execCommand('insertOrderedList', false);
        break;
      case 'Table':
        const tableHTML = `<table border="1" style="border-collapse: collapse; width: 100%; margin-top: 8px;">
          <thead>
            <tr><th style="padding: 4px 8px;">Column 1</th><th style="padding: 4px 8px;">Column 2</th></tr>
          </thead>
          <tbody>
            <tr><td style="padding: 4px 8px;">Cell 1</td><td style="padding: 4px 8px;">Cell 2</td></tr>
          </tbody>
        </table><br/>`;
        document.execCommand('insertHTML', false, tableHTML);
        break;
      case 'Math Formula':
        const formula = prompt('Enter math formula (LaTeX):', '\\sigma') || '';
        if (formula) {
          document.execCommand('insertHTML', false, ` $${formula}$ `);
        }
        break;
      case 'Insert Image':
        const imgInput = document.createElement('input');
        imgInput.type = 'file';
        imgInput.accept = 'image/*';
        imgInput.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (readerEvent) => {
              const base64 = readerEvent.target?.result as string;
              if (base64) {
                editorRef.current?.focus();
                document.execCommand('insertImage', false, base64);
                if (editorRef.current) {
                  const val = editorRef.current.innerHTML;
                  setLocalQuestions((prev) => {
                    const updated = [...prev];
                    updated[activeIndex] = {
                      ...updated[activeIndex],
                      question: val
                    };
                    return updated;
                  });
                }
              }
            };
            reader.readAsDataURL(file);
          }
        };
        imgInput.click();
        break;
      case 'Format Clear':
        document.execCommand('removeFormat', false);
        break;
      case 'Font Style':
        document.execCommand('formatBlock', false, '<h3>');
        break;
      default:
        return;
    }

    // Explicitly trigger the state update since execCommand updates DOM directly
    if (editorRef.current) {
      const val = editorRef.current.innerHTML;
      setLocalQuestions((prev) => {
        const updated = [...prev];
        updated[activeIndex] = {
          ...updated[activeIndex],
          question: val
        };
        return updated;
      });
    }
  };

  // Save drafts to context/API and navigate
  const handleSaveDrafts = async (targetPath?: string) => {
    setIsSaving(true);
    try {
      // Find completed questions
      const completedList = localQuestions.filter(isQuestionComplete);
      
      if (completedList.length === 0) {
        alert('Please complete at least 1 question before saving.');
        setIsSaving(false);
        return;
      }

      // Sync and save to context/API
      const questionsToSave = completedList.map(mapDraftToSavePayload);

      // Call API bulk create questions
      await saveQuestions(questionsToSave);

      if (targetPath) {
        navigate(targetPath);
      } else {
        alert('All completed questions saved successfully as draft.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save question drafts.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddQuestionSlot = () => {
    setLocalQuestions((prev) => [
      ...prev,
      {
        type: 'mcq',
        question: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        correct_option: 'option1',
        explanation: '',
        difficulty: 'easy',
        topic_id: '',
        sub_topic_id: ''
      }
    ]);
    // Optionally update test questions count
    if (currentTest) {
      api.put(`/tests/${currentTest.id}`, { total_questions: localQuestions.length + 1 });
    }
  };

  if (!currentTest || isLoadingMetadata) {
    return <div style={{ padding: '30px', textAlign: 'center', fontWeight: 'bold' }}>Loading test editor scope...</div>;
  }

  const subjectName = subjects.find((s) => s.id === currentTest.subject)?.name || currentTest.subject;
  const testTopicNames = currentTest.topics.map((tid) => topics.find((t) => t.id === tid)?.name || tid);
  const testSubTopicNames = currentTest.sub_topics.map((stid) => subTopics.find((st) => st.id === stid)?.name || stid);

  // Standard editor toolbar actions
  const toolbarActions = [
    { icon: <Type size={14} />, tooltip: 'Font Style', action: 'Font Style' },
    { icon: <Bold size={14} />, tooltip: 'Bold', action: 'Bold' },
    { icon: <Italic size={14} />, tooltip: 'Italic', action: 'Italic' },
    { icon: <Underline size={14} />, tooltip: 'Underline', action: 'Underline' },
    { icon: <Strikethrough size={14} />, tooltip: 'Strikethrough', action: 'Strikethrough' },
    { icon: <Link size={14} />, tooltip: 'Link', action: 'Link' },
    { icon: <AlignLeft size={14} />, tooltip: 'Align', action: 'Align' },
    { icon: <List size={14} />, tooltip: 'Bullet List', action: 'Bullet List' },
    { icon: <ListOrdered size={14} />, tooltip: 'Numbered List', action: 'Numbered List' },
    { icon: <Grid size={14} />, tooltip: 'Table', action: 'Table' },
    { icon: <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Σ</span>, tooltip: 'Math Formula', action: 'Math Formula' },
    { icon: <Image size={14} />, tooltip: 'Insert Image', action: 'Insert Image' },
    { icon: <Palette size={14} />, tooltip: 'Format Clear', action: 'Format Clear' }
  ];

  return (
    <div style={{ animation: 'slideIn 0.3s ease' }}>

      <div className="editor-layout">
        {/* Left Side: Questions Selection List */}
        <aside className="question-list-sidebar">
          <div className="sidebar-header-row">
            <h4>Question creation</h4>
            <button
              type="button"
              onClick={handleShuffleQuestions}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                borderRadius: '4px',
                transition: 'background-color 0.2s'
              }}
              title="Shuffle questions order"
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Shuffle size={14} />
            </button>
          </div>

          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Total Questions : {localQuestions.length}
          </div>

          <div className="question-slots-container">
            {localQuestions.map((q, idx) => {
              const isCurrent = idx === activeIndex;
              const isDone = isQuestionComplete(q);
              
              return (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`question-slot-item ${isCurrent ? 'active' : ''} ${isDone ? 'completed' : ''}`}
                >
                  <div className={`slot-left-group ${isCurrent ? 'active' : ''} ${isDone ? 'completed' : ''}`}>
                    {isDone ? (
                      <CheckCircle size={15} color="#10b981" />
                    ) : (
                      <span className={`indicator-dot ${isCurrent ? 'active' : ''}`} />
                    )}
                    <span>Question {idx + 1}</span>
                  </div>
                  <ChevronRight size={14} color="var(--text-muted)" />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Side: Main Editor Dashboard */}
        <section className="editor-main-panel">
          
          {/* Header metadata summary card */}
          <div className="test-summary-card">
            <div className="summary-details">
              <div className="summary-heading">
                <span className="tab-btn active" style={{ padding: '4px 12px', fontSize: '11px', margin: 0 }}>
                  {currentTest.type === 'chapterwise' ? 'Chapter Wise' : currentTest.type === 'pyq' ? 'PYQ' : 'Mock Test'}
                </span>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {currentTest.name}
                  <button onClick={handleRenameTest} style={{ color: 'var(--primary)', cursor: 'pointer', border: 'none', background: 'none' }} title="Rename test">
                    <Edit2 size={13} />
                  </button>
                </h3>
                <span className="difficulty-badge">{currentTest.difficulty}</span>
              </div>

              <div className="summary-meta-table">
                <span className="meta-label">Subject</span>
                <span className="meta-val">: {subjectName}</span>

                <span className="meta-label">Topic</span>
                <div className="summary-badges-row">
                  : {testTopicNames.map((name, i) => (
                    <span key={i} className="summary-outline-badge">{name}</span>
                  ))}
                </div>

                <span className="meta-label">Sub Topic</span>
                <div className="summary-badges-row">
                  : {testSubTopicNames.map((name, i) => (
                    <span key={i} className="summary-outline-badge" style={{ borderColor: '#60a5fa', color: '#1d4ed8', backgroundColor: '#eff6ff' }}>
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="summary-right-metrics">
              <span className="metric-tag">
                <Clock size={14} /> {currentTest.total_time} Min
              </span>
              <span className="metric-tag">
                <HelpCircle size={14} /> {currentTest.total_questions} Q's
              </span>
              <span className="metric-tag">
                <Award size={14} /> {currentTest.total_marks} Marks
              </span>
            </div>
          </div>

          {/* Active Question Editor Area */}
          <div className="question-builder-card">
            
            {/* Title row */}
            <div className="qb-header">
              <h4 className="qb-title">Question {activeIndex + 1} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>/{localQuestions.length}</span></h4>
              
              <div className="qb-actions">
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px', backgroundColor: '#e0e7ff', color: '#4f46e5', borderColor: '#c7d2fe' }}
                onClick={() => setShowPreviewModal(true)}
              >
                <Eye size={14} /> Preview Test
              </button>
              <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={handleAddQuestionSlot}>
                <Plus size={14} /> MCQ
              </button>
                <button type="button" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => csvInputRef.current?.click()}>
                  <FileSpreadsheet size={14} /> CSV
                </button>
                <input
                  type="file"
                  ref={csvInputRef}
                  accept=".csv"
                  onChange={handleCSVUpload}
                  style={{ display: 'none' }}
                />
              </div>
            </div>

            {/* Delete / Clear Actions Row */}
            <div style={{ display: 'flex', gap: '16px', alignSelf: 'flex-start' }}>
              <button
                type="button"
                onClick={handleDeleteActive}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: 'none',
                  background: 'none'
                }}
              >
                <Trash2 size={13} /> Clear Inputs
              </button>

              <button
                type="button"
                onClick={handleDeleteQuestionSlot}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--danger)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: 'none',
                  background: 'none'
                }}
              >
                <Trash2 size={13} /> Delete Question Slot
              </button>
            </div>

            {/* Rich Text Editor mock toolbar */}
            <div className="form-group">
              <div className="editor-toolbar">
                {toolbarActions.map((action, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="toolbar-btn"
                    title={action.tooltip}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormatting(action.action)}
                  >
                    {action.icon}
                  </button>
                ))}
              </div>
              
              {/* Question Text Input */}
              <div
                ref={editorRef}
                contentEditable
                className="editor-textarea"
                aria-label="Question editor"
                onInput={(e) => {
                  const val = e.currentTarget.innerHTML;
                  setLocalQuestions((prev) => {
                    const updated = [...prev];
                    updated[activeIndex] = {
                      ...updated[activeIndex],
                      question: val
                    };
                    return updated;
                  });
                }}
                style={{
                  minHeight: '120px',
                  border: '1px solid var(--border-color)',
                  borderRadius: '0 0 8px 8px',
                  padding: '16px',
                  fontSize: '14px',
                  outline: 'none',
                  backgroundColor: 'white',
                  overflowY: 'auto'
                }}
              />
            </div>

            {/* MCQ Options inputs */}
            <div className="mcq-options-container">
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Type the options below
              </label>

              {(['option1', 'option2', 'option3', 'option4'] as const).map((optKey) => {
                const isSelected = activeQuestion.correct_option === optKey;
                return (
                  <div key={optKey} className="option-row">
                    {/* Circle radio select */}
                    <div
                      onClick={() => updateActiveQuestion({ correct_option: optKey })}
                      className={`option-radio-btn ${isSelected ? 'correct' : ''}`}
                      title="Mark as correct answer"
                    />

                    {/* Option Text Box */}
                    <input
                      type="text"
                      className="option-input-field"
                      placeholder="Type Option here"
                      value={activeQuestion[optKey]}
                      onChange={(e) => updateActiveQuestion({ [optKey]: e.target.value })}
                    />

                    {/* Delete Option input */}
                    <X
                      size={14}
                      className="option-trash-btn"
                      onClick={() => updateActiveQuestion({ [optKey]: '' })}
                    />
                  </div>
                );
              })}
            </div>

            {/* Solution/Explanation Box */}
            <div className="form-group" style={{ marginTop: '10px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Add Solution
              </label>
              <textarea
                className="input-field"
                placeholder="Type here"
                rows={3}
                style={{ resize: 'vertical', minHeight: '80px', borderRadius: '8px' }}
                value={activeQuestion.explanation}
                onChange={(e) => updateActiveQuestion({ explanation: e.target.value })}
              />
            </div>

            {/* Optional Question Image Attachment */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Question Image Attachment (Optional)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {activeQuestion.media_url ? (
                  <div style={{ position: 'relative', width: '120px', height: '80px', border: '1.5px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                    <img
                      src={activeQuestion.media_url}
                      alt="attachment"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={() => updateActiveQuestion({ media_url: undefined })}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '18px',
                        height: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '10px',
                        fontWeight: 'bold'
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const fileInput = document.createElement('input');
                      fileInput.type = 'file';
                      fileInput.accept = 'image/*';
                      fileInput.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (readerEvent) => {
                            const base64 = readerEvent.target?.result as string;
                            updateActiveQuestion({ media_url: base64 });
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      fileInput.click();
                    }}
                    className="btn btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Image size={14} /> Upload Image Attachment
                  </button>
                )}
              </div>
            </div>

            {/* Question Settings Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginTop: '16px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              {/* Difficulty Dropdown */}
              <div className="form-group">
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>Difficulty Level</label>
                <div className="select-wrapper">
                  <select
                    className="select-field"
                    style={{ height: '40px', padding: '8px 12px', borderRadius: '8px' }}
                    value={activeQuestion.difficulty}
                    onChange={(e) => updateActiveQuestion({ difficulty: normalizeDifficulty(e.target.value) })}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="difficult">Difficult</option>
                  </select>
                  <div className="select-icon">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              {/* Topic Dropdown */}
              <div className="form-group">
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>Topic</label>
                <div className="select-wrapper">
                  <select
                    className="select-field"
                    style={{ height: '40px', padding: '8px 12px', borderRadius: '8px' }}
                    value={activeQuestion.topic_id}
                    onChange={async (e) => {
                      const val = e.target.value;
                      if (val === '__add_custom__') {
                        const customName = prompt('Enter custom Topic name:');
                        if (customName && customName.trim()) {
                          const newId = `top-${Date.now()}`;
                          const newTopic: Topic = {
                            id: newId,
                            name: customName.trim(),
                            subject_id: currentTest.subject
                          };
                          
                          // Save to localStorage
                          const localTopics = JSON.parse(localStorage.getItem('preproute_topics') || '[]');
                          localTopics.push(newTopic);
                          localStorage.setItem('preproute_topics', JSON.stringify(localTopics));
                          
                          // Update test topics list
                          try {
                            const updatedTopics = [...currentTest.topics, newId];
                            await api.put(`/tests/${currentTest.id}`, { topics: updatedTopics });
                            currentTest.topics = updatedTopics; // local update
                          } catch (err) {
                            console.error('Failed to update test topics:', err);
                          }
                          
                          // Update topics list state
                          setTopics([...topics, newTopic]);
                          // Update question topic_id
                          updateActiveQuestion({ topic_id: newId });
                        }
                      } else {
                        updateActiveQuestion({ topic_id: val });
                      }
                    }}
                  >
                    <option value="">Select Topic</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                    <option value="__add_custom__">+ Add Custom Topic...</option>
                  </select>
                  <div className="select-icon">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              {/* Sub-Topic Dropdown */}
              <div className="form-group">
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>Sub Topic</label>
                <div className="select-wrapper">
                  <select
                    className="select-field"
                    style={{ height: '40px', padding: '8px 12px', borderRadius: '8px' }}
                    value={activeQuestion.sub_topic_id}
                    onChange={async (e) => {
                      const val = e.target.value;
                      if (val === '__add_custom__') {
                        const customName = prompt('Enter custom Sub-topic name:');
                        if (customName && customName.trim()) {
                          const newId = `subtop-${Date.now()}`;
                          const parentTopicId = activeQuestion.topic_id || (topics.length > 0 ? topics[0].id : '');
                          if (!parentTopicId) {
                            alert('Please select or add a Topic first.');
                            return;
                          }
                          const newSubTopic: SubTopic = {
                            id: newId,
                            name: customName.trim(),
                            topic_id: parentTopicId
                          };
                          
                          // Save to localStorage
                          const localSubTopics = JSON.parse(localStorage.getItem('preproute_sub_topics') || '[]');
                          localSubTopics.push(newSubTopic);
                          localStorage.setItem('preproute_sub_topics', JSON.stringify(localSubTopics));
                          
                          // Update test subtopics list
                          try {
                            const updatedSubTopics = [...currentTest.sub_topics, newId];
                            await api.put(`/tests/${currentTest.id}`, { sub_topics: updatedSubTopics });
                            currentTest.sub_topics = updatedSubTopics; // local update
                          } catch (err) {
                            console.error('Failed to update test subtopics:', err);
                          }
                          
                          // Update subTopics list state
                          setSubTopics([...subTopics, newSubTopic]);
                          // Update question sub_topic_id
                          updateActiveQuestion({ sub_topic_id: newId });
                        }
                      } else {
                        updateActiveQuestion({ sub_topic_id: val });
                      }
                    }}
                  >
                    <option value="">Select Sub Topic</option>
                    {subTopics
                      .filter((st) => !activeQuestion.topic_id || st.topic_id === activeQuestion.topic_id)
                      .map((st) => (
                        <option key={st.id} value={st.id}>{st.name}</option>
                      ))}
                    <option value="__add_custom__">+ Add Custom Sub-topic...</option>
                  </select>
                  <div className="select-icon">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Footer Action Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', alignItems: 'center' }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (window.confirm('Exit without saving question edits?')) {
                  navigate('/dashboard');
                }
              }}
              style={{ backgroundColor: '#fca5a5', color: '#7f1d1d', fontWeight: 600, padding: '10px 20px' }}
            >
              Exit Test Creation
            </button>

            <div style={{ display: 'flex', gap: '12px' }}>
              {activeIndex > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActiveIndex(activeIndex - 1)}
                  style={{ padding: '10px 20px' }}
                >
                  Previous Question
                </button>
              )}

              {activeIndex < localQuestions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!isQuestionComplete(activeQuestion)) {
                      alert('Please complete the current question (fill question, 4 options, and select the correct option) before proceeding.');
                      return;
                    }
                    setActiveIndex(activeIndex + 1);
                  }}
                  style={{ padding: '10px 20px' }}
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleSaveDrafts(`/preview-publish/${testId}`)}
                  disabled={isSaving}
                  style={{ padding: '10px 20px', backgroundColor: '#10b981' }}
                >
                  {isSaving ? 'Saving...' : 'Save & Preview'}
                </button>
              )}
            </div>
          </div>

        </section>
      </div>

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
                style={{ cursor: 'pointer', border: 'none', background: 'none', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {localQuestions.map((q, idx) => {
                const isComplete = isQuestionComplete(q);
                return (
                  <div key={idx} style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '16px',
                    backgroundColor: isComplete ? 'white' : '#fef2f2',
                    borderColor: isComplete ? 'var(--border-color)' : '#fecaca'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '13px' }}>Question {idx + 1}</span>
                      {!isComplete && (
                        <span style={{ fontSize: '11px', color: '#dc2626', fontWeight: 600 }}>Draft/Incomplete</span>
                      )}
                    </div>

                    <div
                      style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px', lineHeight: '1.5' }}
                      dangerouslySetInnerHTML={{ __html: q.question || '<span style="color:var(--text-muted)">[Empty Question]</span>' }}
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
                            {q[optKey] || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>empty</span>}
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
                );
              })}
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

export default AddQuestions;
