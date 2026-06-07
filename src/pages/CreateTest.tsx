import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { ChevronDown, X } from 'lucide-react';
import { useTestCreation } from '../context/TestCreationContext';
import api from '../services/api';
import type { Subject, Topic, SubTopic } from '../services/mockData';

interface TestFormInputs {
  name: string;
  subject: string;
  topics: string[];
  sub_topics: string[];
  duration: number;
  difficulty: 'easy' | 'medium' | 'difficult';
  correct_marks: number;
  wrong_marks: number;
  unattempt_marks: number;
  total_questions: number;
}

const CreateTest: React.FC = () => {
  const navigate = useNavigate();
  const { currentTest, saveTestDetails, startNewTest } = useTestCreation();

  // API Data States
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);

  // UI Dropdown States
  const [showTopicsDropdown, setShowTopicsDropdown] = useState(false);
  const [showSubTopicsDropdown, setShowSubTopicsDropdown] = useState(false);

  // References for clicking outside to close dropdowns
  const topicsDropdownRef = useRef<HTMLDivElement>(null);
  const subTopicsDropdownRef = useRef<HTMLDivElement>(null);

  // Initialize form
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm<TestFormInputs>({
    defaultValues: {
      name: currentTest?.name || '',
      subject: currentTest?.subject || '',
      topics: currentTest?.topics || [],
      sub_topics: currentTest?.sub_topics || [],
      duration: currentTest?.total_time || 0,
      difficulty: currentTest?.difficulty || 'easy',
      correct_marks: currentTest?.correct_marks ?? 5,
      wrong_marks: currentTest?.wrong_marks ?? -1,
      unattempt_marks: currentTest?.unattempt_marks ?? 0,
      total_questions: currentTest?.total_questions ?? 50
    }
  });

  // Sync form values if currentTest changes
  useEffect(() => {
    if (currentTest) {
      reset({
        name: currentTest.name || '',
        subject: currentTest.subject || '',
        topics: currentTest.topics || [],
        sub_topics: currentTest.sub_topics || [],
        duration: currentTest.total_time || 0,
        difficulty: currentTest.difficulty || 'easy',
        correct_marks: currentTest.correct_marks ?? 5,
        wrong_marks: currentTest.wrong_marks ?? -1,
        unattempt_marks: currentTest.unattempt_marks ?? 0,
        total_questions: currentTest.total_questions ?? 50
      });
    }
  }, [currentTest, reset]);

  // Watch fields for dynamic calculations
  const watchSubject = watch('subject');
  const watchTopics = watch('topics') || [];
  const watchSubTopics = watch('sub_topics') || [];
  const watchCorrectMarks = watch('correct_marks');
  const watchTotalQuestions = watch('total_questions');

  // Recalculate Total Marks dynamically: Total Questions * Correct Marks
  const totalMarks = (watchTotalQuestions || 0) * (parseInt(String(watchCorrectMarks)) || 0);

  // Fetch subjects on mount
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get('/subjects');
        setSubjects(res.data.data);
      } catch (err) {
        console.error('Error fetching subjects:', err);
      }
    };
    fetchSubjects();

    // Initialize test context state if not created yet
    if (!currentTest) {
      startNewTest('chapterwise');
    }
  }, []);

  // Fetch topics when subject changes
  useEffect(() => {
    const fetchTopics = async () => {
      if (!watchSubject) {
        setTopics([]);
        setValue('topics', []);
        setValue('sub_topics', []);
        return;
      }
      try {
        const res = await api.get(`/topics/subject/${watchSubject}`);
        setTopics(res.data.data);
        // Reset selected topics/subtopics if subject changed
        const currentTopicsInForm = watch('topics') || [];
        const validTopics = currentTopicsInForm.filter(tid => res.data.data.some((t: Topic) => t.id === tid));
        setValue('topics', validTopics);
      } catch (err) {
        console.error('Error fetching topics:', err);
      }
    };
    fetchTopics();
  }, [watchSubject]);

  // Fetch subtopics when topics list changes
  useEffect(() => {
    const fetchSubTopics = async () => {
      if (!watchTopics || watchTopics.length === 0) {
        setSubTopics([]);
        setValue('sub_topics', []);
        return;
      }
      try {
        const res = await api.post('/sub-topics/multi-topics', { topicIds: watchTopics });
        setSubTopics(res.data.data);
        // Reset subtopics that are no longer valid
        const currentSubTopicsInForm = watch('sub_topics') || [];
        const validSubTopics = currentSubTopicsInForm.filter(stid => res.data.data.some((st: SubTopic) => st.id === stid));
        setValue('sub_topics', validSubTopics);
      } catch (err) {
        console.error('Error fetching subtopics:', err);
      }
    };
    fetchSubTopics();
  }, [watchTopics]);

  // Handle clicking outside custom dropdowns to close them
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (topicsDropdownRef.current && !topicsDropdownRef.current.contains(event.target as Node)) {
        setShowTopicsDropdown(false);
      }
      if (subTopicsDropdownRef.current && !subTopicsDropdownRef.current.contains(event.target as Node)) {
        setShowSubTopicsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Submit test details
  const onSubmit = async (data: TestFormInputs) => {
    try {
      const testId = await saveTestDetails({
        name: data.name,
        subject: data.subject,
        topics: data.topics,
        sub_topics: data.sub_topics,
        correct_marks: Number(data.correct_marks),
        wrong_marks: Number(data.wrong_marks),
        unattempt_marks: Number(data.unattempt_marks),
        difficulty: data.difficulty,
        total_time: Number(data.duration),
        total_questions: Number(data.total_questions),
        total_marks: totalMarks
      });
      navigate(`/add-questions/${testId}`);
    } catch (err) {
      alert('Error saving test details. Please try again.');
    }
  };

  const handleAddCustomTopic = () => {
    if (!watchSubject) return;
    const customName = prompt('Enter the name of the custom Topic:');
    if (customName && customName.trim()) {
      const newId = `top-${Date.now()}`;
      const newTopic: Topic = {
        id: newId,
        name: customName.trim(),
        subject_id: watchSubject
      };
      
      // Save to localStorage
      const localTopics = JSON.parse(localStorage.getItem('preproute_topics') || '[]');
      localTopics.push(newTopic);
      localStorage.setItem('preproute_topics', JSON.stringify(localTopics));
      
      // Update local state
      setTopics([...topics, newTopic]);
      // Append to selected topics
      const current = watchTopics || [];
      setValue('topics', [...current, newId]);
    }
  };

  const handleAddCustomSubTopic = () => {
    const selectedTopics = watchTopics || [];
    if (selectedTopics.length === 0) {
      alert('Please select at least one Topic first.');
      return;
    }
    const customName = prompt('Enter the name of the custom Sub-topic:');
    if (customName && customName.trim()) {
      const newId = `subtop-${Date.now()}`;
      const newSubTopic: SubTopic = {
        id: newId,
        name: customName.trim(),
        topic_id: selectedTopics[0]
      };
      
      // Save to localStorage
      const localSubTopics = JSON.parse(localStorage.getItem('preproute_sub_topics') || '[]');
      localSubTopics.push(newSubTopic);
      localStorage.setItem('preproute_sub_topics', JSON.stringify(localSubTopics));
      
      // Update local state
      setSubTopics([...subTopics, newSubTopic]);
      // Append to selected subtopics
      const current = watchSubTopics || [];
      setValue('sub_topics', [...current, newId]);
    }
  };

  const changeTestType = (type: 'chapterwise' | 'pyq' | 'mock') => {
    if (currentTest) {
      saveTestDetails({ ...currentTest, type });
    } else {
      startNewTest(type);
    }
  };

  const activeType = currentTest?.type || 'chapterwise';

  return (
    <div style={{ animation: 'slideIn 0.3s ease' }}>
      {/* Test Creation Type Tabs */}
      <div className="tab-selectors">
        <button
          type="button"
          className={`tab-btn ${activeType === 'chapterwise' ? 'active' : ''}`}
          onClick={() => changeTestType('chapterwise')}
        >
          Chapterwise
        </button>
        <button
          type="button"
          className={`tab-btn ${activeType === 'pyq' ? 'active' : ''}`}
          onClick={() => changeTestType('pyq')}
        >
          PYQ
        </button>
        <button
          type="button"
          className={`tab-btn ${activeType === 'mock' ? 'active' : ''}`}
          onClick={() => changeTestType('mock')}
        >
          Mock Test
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Main Grid */}
        <div className="form-grid">
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Subject Selector */}
            <div className="form-group">
              <label>Subject</label>
              <div className="select-wrapper">
                <select
                  {...register('subject', {
                    required: 'Subject is required',
                    onChange: async (e) => {
                      const val = e.target.value;
                      if (val === '__add_custom__') {
                        const customName = prompt('Enter the name of the custom Subject:');
                        if (customName && customName.trim()) {
                          const newId = `sub-${Date.now()}`;
                          const newSubject: Subject = { id: newId, name: customName.trim() };
                          
                          // Save to localStorage
                          const localSubs = JSON.parse(localStorage.getItem('preproute_subjects') || '[]');
                          localSubs.push(newSubject);
                          localStorage.setItem('preproute_subjects', JSON.stringify(localSubs));
                          
                          // Update local state
                          setSubjects([...subjects, newSubject]);
                          // Set form value
                          setValue('subject', newId);
                        } else {
                          // Revert
                          setValue('subject', '');
                        }
                      }
                    }
                  })}
                  className="select-field"
                >
                  <option value="">Choose from Drop-down</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                  <option value="__add_custom__" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                    + Add Custom Subject...
                  </option>
                </select>
                <div className="select-icon">
                  <ChevronDown size={18} />
                </div>
              </div>
              {errors.subject && <span style={{ color: 'var(--danger)', fontSize: '12px' }}>{errors.subject.message}</span>}
            </div>

            {/* Topic Selector - Custom Multi-select */}
            <div className="form-group" ref={topicsDropdownRef}>
              <label>Topic</label>
              <div
                className="multi-select-container"
                onClick={() => watchSubject && setShowTopicsDropdown(!showTopicsDropdown)}
                style={{ cursor: watchSubject ? 'pointer' : 'not-allowed', opacity: watchSubject ? 1 : 0.6 }}
              >
                {watchTopics.length === 0 ? (
                  <span className="multi-select-placeholder">Choose from Drop-down</span>
                ) : (
                  watchTopics.map((topicId) => {
                    const topicObj = topics.find((t) => t.id === topicId);
                    return (
                      <span key={topicId} className="multi-select-badge">
                        {topicObj?.name || topicId}
                        <X
                          size={12}
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated = watchTopics.filter((t) => t !== topicId);
                            setValue('topics', updated);
                          }}
                        />
                      </span>
                    );
                  })
                )}
                <div className="select-icon" style={{ position: 'absolute', right: '14px' }}>
                  <ChevronDown size={18} />
                </div>

                {showTopicsDropdown && (
                  <div className="multi-select-dropdown" onClick={(e) => e.stopPropagation()}>
                    {topics.map((top) => {
                      const isSelected = watchTopics.includes(top.id);
                      return (
                        <div
                          key={top.id}
                          className={`multi-select-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            const current = watchTopics;
                            const updated = isSelected
                              ? current.filter((id) => id !== top.id)
                              : [...current, top.id];
                            setValue('topics', updated);
                          }}
                        >
                          {top.name}
                          {isSelected && <X size={12} />}
                        </div>
                      );
                    })}
                    <div
                      className="multi-select-option custom-add-option"
                      style={{
                        color: 'var(--primary)',
                        fontWeight: 600,
                        borderTop: topics.length > 0 ? '1px dashed var(--border-color)' : 'none',
                        cursor: 'pointer',
                        padding: '10px 14px'
                      }}
                      onClick={handleAddCustomTopic}
                    >
                      + Add Custom Topic...
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Duration Input */}
            <div className="form-group">
              <label>Duration (Minutes)</label>
              <input
                type="number"
                placeholder="Enter the time"
                className="input-field"
                {...register('duration', {
                  required: 'Duration is required',
                  min: { value: 1, message: 'Must be greater than 0' }
                })}
              />
              {errors.duration && <span style={{ color: 'var(--danger)', fontSize: '12px' }}>{errors.duration.message}</span>}
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Name of Test */}
            <div className="form-group">
              <label>Name of Test</label>
              <input
                type="text"
                placeholder="Enter name of Test"
                className="input-field"
                {...register('name', { required: 'Test name is required' })}
              />
              {errors.name && <span style={{ color: 'var(--danger)', fontSize: '12px' }}>{errors.name.message}</span>}
            </div>

            {/* Sub-Topic Selector - Custom Multi-select */}
            <div className="form-group" ref={subTopicsDropdownRef}>
              <label>Sub Topic</label>
              <div
                className="multi-select-container"
                onClick={() => watchTopics.length > 0 && setShowSubTopicsDropdown(!showSubTopicsDropdown)}
                style={{ cursor: watchTopics.length > 0 ? 'pointer' : 'not-allowed', opacity: watchTopics.length > 0 ? 1 : 0.6 }}
              >
                {watchSubTopics.length === 0 ? (
                  <span className="multi-select-placeholder">Choose from Drop-down</span>
                ) : (
                  watchSubTopics.map((subTopicId) => {
                    const subTopicObj = subTopics.find((st) => st.id === subTopicId);
                    return (
                      <span key={subTopicId} className="multi-select-badge">
                        {subTopicObj?.name || subTopicId}
                        <X
                          size={12}
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated = watchSubTopics.filter((st) => st !== subTopicId);
                            setValue('sub_topics', updated);
                          }}
                        />
                      </span>
                    );
                  })
                )}
                <div className="select-icon" style={{ position: 'absolute', right: '14px' }}>
                  <ChevronDown size={18} />
                </div>

                {showSubTopicsDropdown && (
                  <div className="multi-select-dropdown" onClick={(e) => e.stopPropagation()}>
                    {subTopics.map((sub) => {
                      const isSelected = watchSubTopics.includes(sub.id);
                      return (
                        <div
                          key={sub.id}
                          className={`multi-select-option ${isSelected ? 'selected' : ''}`}
                          onClick={() => {
                            const current = watchSubTopics;
                            const updated = isSelected
                              ? current.filter((id) => id !== sub.id)
                              : [...current, sub.id];
                            setValue('sub_topics', updated);
                          }}
                        >
                          {sub.name}
                          {isSelected && <X size={12} />}
                        </div>
                      );
                    })}
                    <div
                      className="multi-select-option custom-add-option"
                      style={{
                        color: 'var(--primary)',
                        fontWeight: 600,
                        borderTop: subTopics.length > 0 ? '1px dashed var(--border-color)' : 'none',
                        cursor: 'pointer',
                        padding: '10px 14px'
                      }}
                      onClick={handleAddCustomSubTopic}
                    >
                      + Add Custom Sub-topic...
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Test Difficulty Level Custom Radios */}
            <div className="form-group">
              <label>Test Difficulty Level</label>
              <div className="difficulty-selector">
                <label className="radio-label">
                  <input
                    type="radio"
                    value="easy"
                    className="radio-input"
                    {...register('difficulty')}
                  />
                  <span className="radio-custom"></span>
                  <span>Easy</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="medium"
                    className="radio-input"
                    {...register('difficulty')}
                  />
                  <span className="radio-custom"></span>
                  <span>Medium</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    value="difficult"
                    className="radio-input"
                    {...register('difficulty')}
                  />
                  <span className="radio-custom"></span>
                  <span>Difficult</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Marking Scheme Row */}
        <div className="marking-scheme-section">
          <h4 className="marking-scheme-title">Marking Scheme:</h4>
          <div className="marking-grid">
            {/* Wrong Answer Stepper */}
            <div className="marking-item">
              <label>Wrong Answer</label>
              <Controller
                name="wrong_marks"
                control={control}
                render={({ field }) => (
                  <div className="stepper-container">
                    <input
                      type="text"
                      value={
                        (() => {
                          const val = parseInt(String(field.value));
                          if (isNaN(val)) return '';
                          return val >= 0 ? `+${val}` : `${val}`;
                        })()
                      }
                      readOnly
                      className="stepper-input"
                    />
                    <div className="stepper-btn">
                      <div className="stepper-arrow" onClick={() => {
                        const val = parseInt(String(field.value));
                        field.onChange(isNaN(val) ? -1 : val + 1);
                      }}>▲</div>
                      <div className="stepper-arrow" onClick={() => {
                        const val = parseInt(String(field.value));
                        field.onChange(isNaN(val) ? -1 : val - 1);
                      }}>▼</div>
                    </div>
                  </div>
                )}
              />
            </div>

            {/* Unattempted Stepper */}
            <div className="marking-item">
              <label>Unattempted</label>
              <Controller
                name="unattempt_marks"
                control={control}
                render={({ field }) => (
                  <div className="stepper-container">
                    <input
                      type="text"
                      value={
                        (() => {
                          const val = parseInt(String(field.value));
                          if (isNaN(val)) return '';
                          return val >= 0 ? `+${val}` : `${val}`;
                        })()
                      }
                      readOnly
                      className="stepper-input"
                    />
                    <div className="stepper-btn">
                      <div className="stepper-arrow" onClick={() => {
                        const val = parseInt(String(field.value));
                        field.onChange(isNaN(val) ? 0 : val + 1);
                      }}>▲</div>
                      <div className="stepper-arrow" onClick={() => {
                        const val = parseInt(String(field.value));
                        field.onChange(isNaN(val) ? 0 : val - 1);
                      }}>▼</div>
                    </div>
                  </div>
                )}
              />
            </div>

            {/* Correct Answer Stepper */}
            <div className="marking-item">
              <label>Correct Answer</label>
              <Controller
                name="correct_marks"
                control={control}
                render={({ field }) => (
                  <div className="stepper-container">
                    <input
                      type="text"
                      value={
                        (() => {
                          const val = parseInt(String(field.value));
                          if (isNaN(val)) return '';
                          return val >= 0 ? `+${val}` : `${val}`;
                        })()
                      }
                      readOnly
                      className="stepper-input"
                    />
                    <div className="stepper-btn">
                      <div className="stepper-arrow" onClick={() => {
                        const val = parseInt(String(field.value));
                        field.onChange(isNaN(val) ? 5 : val + 1);
                      }}>▲</div>
                      <div className="stepper-arrow" onClick={() => {
                        const val = parseInt(String(field.value));
                        field.onChange(isNaN(val) ? 5 : val - 1);
                      }}>▼</div>
                    </div>
                  </div>
                )}
              />
            </div>

            {/* No of Questions Input */}
            <div className="marking-item">
              <label>No of Questions</label>
              <input
                type="number"
                placeholder="Ex:50"
                className="input-field"
                style={{ height: '44px' }}
                {...register('total_questions', {
                  required: 'Questions count required',
                  min: { value: 1, message: 'Must be at least 1' }
                })}
              />
              {errors.total_questions && <span style={{ color: 'var(--danger)', fontSize: '12px' }}>{errors.total_questions.message}</span>}
            </div>

            {/* Total Marks Display (calculated automatically) */}
            <div className="marking-item">
              <label>Total Marks</label>
              <input
                type="text"
                value={`${totalMarks} Marks`}
                readOnly
                className="input-field"
                style={{ height: '44px', backgroundColor: '#f8fafc', fontWeight: 600 }}
              />
            </div>
          </div>
        </div>

        {/* Buttons Row */}
        <div className="button-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (window.confirm('Cancel changes? You will lose any unsaved data.')) {
                navigate('/dashboard');
              }
            }}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Next
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTest;
