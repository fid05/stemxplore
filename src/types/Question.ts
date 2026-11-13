export interface Question {
    question: string;
    answer: string;
    options: string[];
}

export interface Quiz {
    questions: Question[];
}