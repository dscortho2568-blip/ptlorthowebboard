export interface QuestionRecord {
  idquest: string;
  question: string;
  notedate: string;
  fullname: string;
}

export interface AnswerRecord {
  idans: string;
  idquest: string;
  ans: string;
  notedate: string;
  ansname: string;
}

export type ThreadFilter = 'all' | 'answered' | 'unanswered';
