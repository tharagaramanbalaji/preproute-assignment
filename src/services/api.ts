import axios from 'axios';
import {
  MOCK_SUBJECTS,
  MOCK_TOPICS,
  MOCK_SUB_TOPICS,
  INITIAL_TESTS,
  INITIAL_QUESTIONS
} from './mockData';
import type { Subject, Topic, SubTopic, Test, Question } from './mockData';

// API Base URL config. Points to real endpoint if configured, otherwise uses mock
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to attach Authorization header if token exists
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Initialize localStorage databases if empty
const initMockDB = () => {
  if (!localStorage.getItem('preproute_tests')) {
    localStorage.setItem('preproute_tests', JSON.stringify(INITIAL_TESTS));
  }
  if (!localStorage.getItem('preproute_questions')) {
    localStorage.setItem('preproute_questions', JSON.stringify(INITIAL_QUESTIONS));
  }
  if (!localStorage.getItem('preproute_subjects')) {
    localStorage.setItem('preproute_subjects', JSON.stringify(MOCK_SUBJECTS));
  }
  if (!localStorage.getItem('preproute_topics')) {
    localStorage.setItem('preproute_topics', JSON.stringify(MOCK_TOPICS));
  }
  if (!localStorage.getItem('preproute_sub_topics')) {
    localStorage.setItem('preproute_sub_topics', JSON.stringify(MOCK_SUB_TOPICS));
  }
};

initMockDB();

// Helpers to get/set from mock DB
const getTestsFromDB = (): Test[] => JSON.parse(localStorage.getItem('preproute_tests') || '[]');
const saveTestsToDB = (tests: Test[]) => localStorage.setItem('preproute_tests', JSON.stringify(tests));

const getQuestionsFromDB = (): Question[] => JSON.parse(localStorage.getItem('preproute_questions') || '[]');
const saveQuestionsToDB = (questions: Question[]) => localStorage.setItem('preproute_questions', JSON.stringify(questions));

const getSubjectsFromDB = (): Subject[] => JSON.parse(localStorage.getItem('preproute_subjects') || '[]');
const getTopicsFromDB = (): Topic[] => JSON.parse(localStorage.getItem('preproute_topics') || '[]');
const getSubTopicsFromDB = (): SubTopic[] => JSON.parse(localStorage.getItem('preproute_sub_topics') || '[]');

// If VITE_API_URL is NOT defined, we intercept Axios requests to return mock data!
if (!import.meta.env.VITE_API_URL) {
  console.log('Using in-memory mock API interceptor.');

  api.interceptors.request.use(async (config) => {
    // We mock the response by throwing an error that carries the mock data,
    // or we can resolve it using a custom adapter.
    // Let's intercept and mock the adapter.
    return config;
  });

  // Use axios custom adapter to redirect local calls to memory db
  api.defaults.adapter = async (config) => {
    const url = config.url || '';
    const method = (config.method || 'get').toLowerCase();
    const data = config.data ? JSON.parse(config.data) : null;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      // 1. Auth Login
      if (url.includes('/auth/login') && method === 'post') {
        const { userId, password } = data;
        if (userId === 'vedant-admin' && password === 'vedant123') {
          return {
            data: {
              success: true,
              data: {
                token: 'mock-jwt-token-vedant-admin',
                user: { id: 'usr-1', name: 'Vedant Admin', role: 'Admin', avatar: '/avatar.png' }
              }
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config
          };
        } else {
          throw {
            response: {
              status: 401,
              data: { success: false, message: 'Invalid username or password' }
            }
          };
        }
      }

      // 2. Get All Subjects
      if (url === '/subjects' && method === 'get') {
        return {
          data: { success: true, data: getSubjectsFromDB() },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 3. Get Topics by Subject
      if (url.startsWith('/topics/subject/') && method === 'get') {
        const subjectId = url.split('/topics/subject/')[1];
        const filteredTopics = getTopicsFromDB().filter((t) => t.subject_id === subjectId);
        return {
          data: { success: true, data: filteredTopics },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 4. Get Sub-topics by Topic
      if (url.startsWith('/sub-topics/topic/') && method === 'get') {
        const topicId = url.split('/sub-topics/topic/')[1];
        const filteredSubTopics = getSubTopicsFromDB().filter((st) => st.topic_id === topicId);
        return {
          data: { success: true, data: filteredSubTopics },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 11. Sub Topic by Topic List (multi-topics)
      if (url.includes('/sub-topics/multi-topics') && method === 'post') {
        const { topicIds } = data;
        const filteredSubTopics = getSubTopicsFromDB().filter((st) => topicIds.includes(st.topic_id));
        return {
          data: { success: true, data: filteredSubTopics },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 5. Get All Tests
      if (url === '/tests' && method === 'get') {
        // Hydrate subject and topics names
        const tests = getTestsFromDB();
        const subjects = getSubjectsFromDB();
        const topics = getTopicsFromDB();

        const hydratedTests = tests.map((t) => {
          const subObj = subjects.find((s) => s.id === t.subject);
          const topNames = t.topics.map((tid) => topics.find((top) => top.id === tid)?.name || tid);
          return {
            ...t,
            subject: subObj ? subObj.name : t.subject,
            topics: topNames
          };
        });

        return {
          data: { success: true, data: hydratedTests },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 6. Create Test
      if (url === '/tests' && method === 'post') {
        const tests = getTestsFromDB();
        const newTest: Test = {
          ...data,
          id: `test-${Date.now()}`,
          status: 'draft',
          questions: [],
          created_at: new Date().toISOString()
        };
        tests.push(newTest);
        saveTestsToDB(tests);
        return {
          data: { success: true, data: newTest, message: 'Test created successfully' },
          status: 201,
          statusText: 'Created',
          headers: {},
          config
        };
      }

      // 8. Get Test by ID
      if (url.startsWith('/tests/') && method === 'get') {
        const testId = url.split('/tests/')[1];
        const tests = getTestsFromDB();
        const test = tests.find((t) => t.id === testId);

        if (!test) {
          throw {
            response: {
              status: 404,
              data: { success: false, message: 'Test not found' }
            }
          };
        }

        // Hydrate subject name if required, or return as is
        return {
          data: { success: true, data: test },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 7 & 10. Update Test & Publish Test
      if (url.startsWith('/tests/') && method === 'put') {
        const testId = url.split('/tests/')[1];
        const tests = getTestsFromDB();
        const testIndex = tests.findIndex((t) => t.id === testId);

        if (testIndex === -1) {
          throw {
            response: {
              status: 404,
              data: { success: false, message: 'Test not found' }
            }
          };
        }

        const updatedTest = {
          ...tests[testIndex],
          ...data
        };
        tests[testIndex] = updatedTest;
        saveTestsToDB(tests);

        return {
          data: { success: true, data: updatedTest, message: 'Test updated successfully' },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // 9. Bulk Create Questions
      if (url.includes('/questions/bulk') && method === 'post') {
        const { questions } = data;
        const currentQuestions = getQuestionsFromDB();
        const tests = getTestsFromDB();

        const createdQuestions: Question[] = [];
        const testIdsToUpdate: Set<string> = new Set();

        questions.forEach((q: any) => {
          const newQ: Question = {
            ...q,
            id: `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`
          };
          currentQuestions.push(newQ);
          createdQuestions.push(newQ);
          testIdsToUpdate.add(q.test_id);
        });

        saveQuestionsToDB(currentQuestions);

        // Update corresponding tests with the new question IDs
        const updatedTests = tests.map((t) => {
          if (testIdsToUpdate.has(t.id)) {
            const addedQIds = createdQuestions.filter((q) => q.test_id === t.id).map((q) => q.id);
            const currentQIds = t.questions || [];
            // Merge unique IDs
            const merged = Array.from(new Set([...currentQIds, ...addedQIds]));
            return {
              ...t,
              questions: merged,
              total_questions: merged.length,
              // Update total marks dynamically: correct_marks * questions count
              total_marks: merged.length * (t.correct_marks || 4)
            };
          }
          return t;
        });
        saveTestsToDB(updatedTests);

        return {
          data: {
            success: true,
            data: createdQuestions,
            message: `Successfully created ${createdQuestions.length} questions`
          },
          status: 201,
          statusText: 'Created',
          headers: {},
          config
        };
      }

      // 12. Fetch Bulk Questions
      if (url.includes('/questions/fetchBulk') && method === 'post') {
        const { question_ids } = data;
        const allQuestions = getQuestionsFromDB();
        const filtered = allQuestions.filter((q) => question_ids.includes(q.id));
        return {
          data: { success: true, data: filtered },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // Delete test (Custom Action for Dashboard CRUD)
      if (url.startsWith('/tests/') && method === 'delete') {
        const testId = url.split('/tests/')[1];
        let tests = getTestsFromDB();
        tests = tests.filter((t) => t.id !== testId);
        saveTestsToDB(tests);
        return {
          data: { success: true, message: 'Test deleted successfully' },
          status: 200,
          statusText: 'OK',
          headers: {},
          config
        };
      }

      // If route not found
      throw {
        response: {
          status: 404,
          data: { success: false, message: `API Route not mocked: ${method.toUpperCase()} ${url}` }
        }
      };
    } catch (err: any) {
      if (err.response) {
        return Promise.reject(err);
      }
      return Promise.reject({
        response: {
          status: 500,
          data: { success: false, message: err.message || 'Internal mock adapter error' }
        }
      });
    }
  };
}

export default api;
