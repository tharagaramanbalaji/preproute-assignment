import React, { createContext, useContext, useState } from 'react';
import api from '../services/api';
import type { Test, Question } from '../services/mockData';

interface TestCreationContextType {
  currentTest: Test | null;
  currentQuestions: Question[];
  isLoading: boolean;
  error: string | null;
  startNewTest: (type: 'chapterwise' | 'pyq' | 'mock') => void;
  loadTest: (testId: string) => Promise<void>;
  saveTestDetails: (details: Partial<Test>) => Promise<string>;
  saveQuestions: (questions: Omit<Question, 'id' | 'test_id'>[]) => Promise<void>;
  publishTest: () => Promise<void>;
  resetCreationState: () => void;
  deleteQuestionLocal: (questionId: string) => void;
}

const TestCreationContext = createContext<TestCreationContextType | undefined>(undefined);

export const TestCreationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTest, setCurrentTest] = useState<Test | null>(null);
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startNewTest = (type: 'chapterwise' | 'pyq' | 'mock') => {
    setCurrentTest({
      id: '',
      name: '',
      type,
      subject: '',
      topics: [],
      sub_topics: [],
      correct_marks: 5,
      wrong_marks: -1,
      unattempt_marks: 0,
      difficulty: 'easy',
      total_time: 0,
      total_marks: 0,
      total_questions: 0,
      status: null,
      created_at: ''
    });
    setCurrentQuestions([]);
    setError(null);
  };

  const loadTest = async (testId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch test details
      const testRes = await api.get(`/tests/${testId}`);
      const testData = testRes.data.data;
      setCurrentTest(testData);

      // Fetch associated questions if there are any
      if (testData.questions && testData.questions.length > 0) {
        const questionsRes = await api.post('/questions/fetchBulk', {
          question_ids: testData.questions
        });
        setCurrentQuestions(questionsRes.data.data);
      } else {
        setCurrentQuestions([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load test details.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveTestDetails = async (details: Partial<Test>): Promise<string> => {
    setIsLoading(true);
    setError(null);
    try {
      if (!currentTest) throw new Error('No test has been initialized');

      const payload = {
        ...currentTest,
        ...details
      };

      let response;
      if (currentTest.id) {
        // Edit mode
        response = await api.put(`/tests/${currentTest.id}`, payload);
      } else {
        // Create mode
        response = await api.post('/tests', payload);
      }

      const savedTest = response.data.data;
      setCurrentTest(savedTest);
      return savedTest.id;
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to save test details.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const saveQuestions = async (questions: Omit<Question, 'id' | 'test_id'>[]) => {
    setIsLoading(true);
    setError(null);
    try {
      if (!currentTest || !currentTest.id) throw new Error('Cannot add questions. Save test details first.');

      const questionsWithTestId = questions.map((q) => ({
        ...q,
        test_id: currentTest.id
      }));

      // Call API to bulk create questions
      const response = await api.post('/questions/bulk', { questions: questionsWithTestId });
      const createdQuestions = response.data.data;

      // Update local context questions
      setCurrentQuestions((prev) => {
        // Filter out any updated/duplicate ones and append new ones
        const ids = new Set(createdQuestions.map((cq: Question) => cq.id));
        const filtered = prev.filter((pq) => !ids.has(pq.id));
        return [...filtered, ...createdQuestions];
      });

      // Reload test details to sync count & total marks
      const testRes = await api.get(`/tests/${currentTest.id}`);
      setCurrentTest(testRes.data.data);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to save questions.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const publishTest = async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!currentTest || !currentTest.id) throw new Error('No test to publish.');
      
      const response = await api.put(`/tests/${currentTest.id}`, { status: 'live' });
      setCurrentTest(response.data.data);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to publish test.';
      setError(errMsg);
      throw new Error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteQuestionLocal = (questionId: string) => {
    setCurrentQuestions((prev) => prev.filter((q) => q.id !== questionId));
  };

  const resetCreationState = () => {
    setCurrentTest(null);
    setCurrentQuestions([]);
    setError(null);
  };

  return (
    <TestCreationContext.Provider
      value={{
        currentTest,
        currentQuestions,
        isLoading,
        error,
        startNewTest,
        loadTest,
        saveTestDetails,
        saveQuestions,
        publishTest,
        resetCreationState,
        deleteQuestionLocal
      }}
    >
      {children}
    </TestCreationContext.Provider>
  );
};

export const useTestCreation = () => {
  const context = useContext(TestCreationContext);
  if (context === undefined) {
    throw new Error('useTestCreation must be used within a TestCreationProvider');
  }
  return context;
};
