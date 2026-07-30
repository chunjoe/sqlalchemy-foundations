export type CodeLanguage = "python" | "sql" | "bash" | "text";

export interface CodeTab {
  id: string;
  label: string;
  language: CodeLanguage;
  code: string;
  caption?: string;
}

export interface FlowStep {
  title: string;
  detail: string;
  code?: string;
  tone?: "neutral" | "core" | "orm" | "commit";
}

export interface LessonDefinition {
  term: string;
  description: string;
}

export interface LessonImage {
  src: string;
  alt: string;
  caption?: string;
  captionItems?: Array<{
    label: string;
    text: string;
    tone: "sql" | "orm";
  }>;
  width: number;
  height: number;
  layout?: "standard" | "landscape" | "wide";
}

export interface MatrixRow {
  action: string;
  sql: string;
  transaction: string;
  note: string;
  status: "none" | "sent" | "committed" | "maybe";
}

export interface ReviewQuestion {
  id: string;
  question: string;
  summary: string;
  paragraphs: string[];
  code?: {
    language: CodeLanguage;
    code: string;
    label?: string;
  };
  reference: OfficialReference;
}

export type LessonBlock =
  | {
      type: "concept";
      title: string;
      paragraphs: string[];
      bullets?: string[];
      highlightTerms?: string[];
      supplement?: {
        title: string;
        body: string;
        code: {
          language: CodeLanguage;
          code: string;
          label?: string;
          caption?: string;
        };
        definitions?: LessonDefinition[];
      };
      image?: LessonImage;
    }
  | {
      type: "callout";
      title: string;
      body: string;
      tone: "info" | "warning" | "success" | "review";
      highlightTerms?: string[];
      action?: {
        label: string;
        href: string;
        ariaLabel?: string;
      };
      showInToc?: boolean;
    }
  | {
      type: "flow";
      title: string;
      intro?: string;
      steps: FlowStep[];
    }
  | {
      type: "code";
      title: string;
      intro?: string;
      overview?: {
        title: string;
        paragraphs: string[];
        bullets?: string[];
        highlightTerms?: string[];
      };
      tabs: CodeTab[];
      initialTab?: string;
      definitions?: LessonDefinition[];
      image?: LessonImage;
    }
  | {
      type: "matrix";
      title: string;
      intro?: string;
      rows: MatrixRow[];
    }
  | {
      type: "review-questions";
      title: string;
      intro?: string;
      items: ReviewQuestion[];
    };

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  question: string;
  options: QuizOption[];
  correctOption: string;
  explanation: string;
}

export interface OfficialReference {
  label: string;
  href: string;
}

export interface SqlLogLine {
  kind: "time" | "sql" | "parameter" | "success" | "transaction" | "comment";
  text: string;
}

export interface CourseChapter {
  id: number;
  slug: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  overviewNote?: string;
  objectives: string[];
  blocks: LessonBlock[];
  quiz: QuizQuestion;
  references: OfficialReference[];
  sqlLog: SqlLogLine[];
}

export interface ProgressState {
  completedChapterSlugs: string[];
  quizAnswers: Record<string, string>;
  updatedAt: string;
}
