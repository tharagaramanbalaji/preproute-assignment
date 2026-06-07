export interface Subject {
  id: string;
  name: string;
}

export interface Topic {
  id: string;
  name: string;
  subject_id: string;
}

export interface SubTopic {
  id: string;
  name: string;
  topic_id: string;
}

export interface Question {
  id: string;
  type: 'mcq';
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  correct_option: 'option1' | 'option2' | 'option3' | 'option4';
  explanation?: string;
  difficulty?: 'easy' | 'medium' | 'difficult';
  topic_id?: string;
  sub_topic_id?: string;
  test_id: string;
  media_url?: string;
}

export interface Test {
  id: string;
  name: string;
  type: 'chapterwise' | 'pyq' | 'mock';
  subject: string; // subject id or name
  topics: string[]; // topic ids
  sub_topics: string[]; // subtopic ids
  correct_marks: number;
  wrong_marks: number;
  unattempt_marks: number;
  difficulty: 'easy' | 'medium' | 'difficult';
  total_time: number; // in minutes
  total_marks: number;
  total_questions: number;
  status: 'draft' | 'live' | null;
  questions?: string[]; // question ids
  created_at: string;
}

export const MOCK_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'Mathematics' },
  { id: 'sub-2', name: 'Physics' },
  { id: 'sub-3', name: 'Chemistry' },
  { id: 'sub-4', name: 'Biology' },
  { id: 'sub-5', name: 'English' }
];

export const MOCK_TOPICS: Topic[] = [
  // Math topics
  { id: 'top-11', name: 'Algebra', subject_id: 'sub-1' },
  { id: 'top-12', name: 'Geometry', subject_id: 'sub-1' },
  { id: 'top-13', name: 'Trigonometry', subject_id: 'sub-1' },
  { id: 'top-14', name: 'Calculus', subject_id: 'sub-1' },

  // Physics topics
  { id: 'top-21', name: 'Mechanics', subject_id: 'sub-2' },
  { id: 'top-22', name: 'Thermodynamics', subject_id: 'sub-2' },
  { id: 'top-23', name: 'Optics', subject_id: 'sub-2' },

  // Chemistry topics
  { id: 'top-31', name: 'Organic Chemistry', subject_id: 'sub-3' },
  { id: 'top-32', name: 'Inorganic Chemistry', subject_id: 'sub-3' }
];

export const MOCK_SUB_TOPICS: SubTopic[] = [
  // Algebra subtopics
  { id: 'subtop-111', name: 'Linear Equations', topic_id: 'top-11' },
  { id: 'subtop-112', name: 'Quadratic Equations', topic_id: 'top-11' },
  { id: 'subtop-113', name: 'Matrices & Determinants', topic_id: 'top-11' },

  // Geometry subtopics
  { id: 'subtop-121', name: 'Triangles', topic_id: 'top-12' },
  { id: 'subtop-122', name: 'Circles', topic_id: 'top-12' },

  // Mechanics subtopics
  { id: 'subtop-211', name: 'Kinematics', topic_id: 'top-21' },
  { id: 'subtop-212', name: 'Newton\'s Laws of Motion', topic_id: 'top-21' }
];

export const INITIAL_TESTS: Test[] = [
  {
    id: 'test-1',
    name: 'Algebra Chapter Test 1',
    type: 'chapterwise',
    subject: 'sub-1', // Math
    topics: ['top-11'],
    sub_topics: ['subtop-111', 'subtop-112'],
    correct_marks: 4,
    wrong_marks: -1,
    unattempt_marks: 0,
    difficulty: 'medium',
    total_time: 60,
    total_marks: 40,
    total_questions: 10,
    status: 'live',
    questions: ['q-1', 'q-2'],
    created_at: '2026-06-01T10:00:00Z'
  },
  {
    id: 'test-2',
    name: 'Newtonian Physics Mock',
    type: 'mock',
    subject: 'sub-2', // Physics
    topics: ['top-21'],
    sub_topics: ['subtop-211', 'subtop-212'],
    correct_marks: 5,
    wrong_marks: -2,
    unattempt_marks: 0,
    difficulty: 'difficult',
    total_time: 45,
    total_marks: 50,
    total_questions: 10,
    status: 'draft',
    questions: ['q-3'],
    created_at: '2026-06-05T14:30:00Z'
  }
];

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'q-1',
    type: 'mcq',
    question: 'Solve for x: 2x + 5 = 15',
    option1: '3',
    option2: '5',
    option3: '7',
    option4: '10',
    correct_option: 'option2',
    explanation: 'Subtract 5 from both sides: 2x = 10, then divide by 2: x = 5.',
    difficulty: 'easy',
    topic_id: 'top-11',
    sub_topic_id: 'subtop-111',
    test_id: 'test-1'
  },
  {
    id: 'q-2',
    type: 'mcq',
    question: 'Find the roots of the equation x^2 - 5x + 6 = 0.',
    option1: '2, 3',
    option2: '-2, -3',
    option3: '1, 6',
    option4: '-1, -6',
    correct_option: 'option1',
    explanation: 'Factoring gives (x - 2)(x - 3) = 0, so roots are x = 2 and x = 3.',
    difficulty: 'medium',
    topic_id: 'top-11',
    sub_topic_id: 'subtop-112',
    test_id: 'test-1'
  },
  {
    id: 'q-3',
    type: 'mcq',
    question: 'A car accelerates from rest at a constant rate of 2 m/s^2. How far does it travel in 5 seconds?',
    option1: '10 meters',
    option2: '20 meters',
    option3: '25 meters',
    option4: '50 meters',
    correct_option: 'option3',
    explanation: 'Using s = ut + 0.5at^2, s = 0 + 0.5 * 2 * 25 = 25 meters.',
    difficulty: 'medium',
    topic_id: 'top-21',
    sub_topic_id: 'subtop-211',
    test_id: 'test-2'
  }
];
