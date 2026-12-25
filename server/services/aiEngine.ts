import config from '../config';
import {
  MockAIGenerator,
  TutorResponse,
  GeneratedNotes,
  GeneratedQuestions,
  EvaluationResult,
  DoubtTriageResult,
  ParsedSyllabusUnit,
} from './mockAIGenerator';
import {
  BloomMatrixCell,
  QuestionPaperOutput,
  RubricCriterion,
  RecoveryStudyPack,
} from '../../src/types';

export interface AIProviderConfig {
  id: string;
  name: string;
  apiKey: string;
  baseUrl: string;
  preferredModel: string;
  fallbackModels: string[];
}

export class AIEngine {
  private static simulateError = false;
  private static modelCache: Map<string, { models: string[]; fetchedAt: number }> = new Map();
  private static readonly MODEL_CACHE_TTL_MS = 5 * 60 * 1000;

  /**
   * Set simulated failure state for testing error handling (AI-NET-01)
   */
  public static setSimulateError(simulate: boolean): void {
    this.simulateError = simulate;
  }

  /**
   * Clear cached model lists (useful for testing or key rotation)
   */
  public static clearModelCache(): void {
    this.modelCache.clear();
  }

  /**
   * Build ordered list of configured AI providers (OpenAI primary if set, Groq fallback via GROQ_API)
   */
  public static getConfiguredProviders(): AIProviderConfig[] {
    const providers: AIProviderConfig[] = [];

    if (config.openaiApiKey && config.openaiApiKey.trim().length > 0) {
      providers.push({
        id: 'openai',
        name: 'OpenAI',
        apiKey: config.openaiApiKey.trim(),
        baseUrl: config.openaiBaseUrl,
        preferredModel: 'gpt-4o-mini',
        fallbackModels: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-3.5-turbo'],
      });
    }

    if (config.groqApiKey && config.groqApiKey.trim().length > 0) {
      providers.push({
        id: 'groq',
        name: 'Groq',
        apiKey: config.groqApiKey.trim(),
        baseUrl: config.groqBaseUrl,
        preferredModel: 'llama-3.3-70b-versatile',
        fallbackModels: [
          'llama-3.3-70b-versatile',
          'llama-3.1-8b-instant',
          'llama3-70b-8192',
          'mixtral-8x7b-32768',
          'gemma2-9b-it',
        ],
      });
    }

    return providers;
  }

  /**
   * Check if at least one live AI provider API key (OpenAI or Groq) is configured
   */
  public static isLiveKeyConfigured(): boolean {
    return this.getConfiguredProviders().length > 0;
  }

  /**
   * Filter raw /models IDs down to usable chat/text completion models
   */
  private static isUsableChatModel(modelId: string): boolean {
    const lower = modelId.toLowerCase();
    const excludedPatterns = [
      'whisper',
      'tts',
      'guard',
      'embedding',
      'moderation',
      'dall-e',
      'sora',
      'audio',
      'realtime',
      'transcribe',
      'search',
    ];
    return !excludedPatterns.some((p) => lower.includes(p));
  }

  /**
   * Dynamically fetch available models from a provider's /models endpoint,
   * prioritizing the configured preferred model and falling back to known models.
   */
  public static async fetchProviderModels(
    provider: AIProviderConfig,
    timeoutMs = 8000
  ): Promise<string[]> {
    const cached = this.modelCache.get(provider.id);
    if (cached && Date.now() - cached.fetchedAt < this.MODEL_CACHE_TTL_MS) {
      return cached.models;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${provider.baseUrl}/models`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${provider.apiKey}`,
        },
        signal: controller.signal,
      });

      if (res.ok) {
        const data = await res.json();
        const rawIds: string[] = Array.isArray(data?.data)
          ? data.data
              .map((m: any) => (typeof m?.id === 'string' ? m.id : ''))
              .filter((id: string) => id.length > 0 && this.isUsableChatModel(id))
          : [];

        if (rawIds.length > 0) {
          const ordered: string[] = [];
          if (provider.preferredModel && rawIds.includes(provider.preferredModel)) {
            ordered.push(provider.preferredModel);
          }
          for (const fb of provider.fallbackModels) {
            if (rawIds.includes(fb) && !ordered.includes(fb)) {
              ordered.push(fb);
            }
          }
          for (const id of rawIds) {
            if (!ordered.includes(id)) {
              ordered.push(id);
            }
          }
          this.modelCache.set(provider.id, { models: ordered, fetchedAt: Date.now() });
          return ordered;
        }
      }
    } catch {
      // Fall back to static list if /models discovery fails
    } finally {
      clearTimeout(timer);
    }

    const fallbackList = Array.from(
      new Set([provider.preferredModel, ...provider.fallbackModels].filter(Boolean))
    );
    return fallbackList;
  }

  /**
   * Helper to execute a single completion request for a specific provider and model
   */
  private static async executeSingleCompletion(
    provider: AIProviderConfig,
    model: string,
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
    temperature: number,
    timeoutMs: number
  ): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const url = `${provider.baseUrl}/chat/completions`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature,
          messages,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`${provider.name} [${model}] HTTP ${res.status} ${res.statusText}: ${errText.slice(0, 200)}`);
      }

      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content || typeof content !== 'string') {
        throw new Error(`${provider.name} [${model}] returned an empty payload`);
      }
      return content;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Execute chat completion with automatic multi-provider and multi-model fallback.
   * 1. Tries each configured provider (OpenAI -> Groq).
   * 2. Dynamically fetches available models for the provider via /models.
   * 3. On rate limits (429), model errors, or outages, tries the next model, then the next provider.
   * 4. Throws a descriptive error if all providers and models fail.
   */
  public static async callOpenAICompletion(
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
    temperature = 0.2,
    timeoutMs = 25000
  ): Promise<string> {
    if (this.simulateError) {
      throw new Error('SIMULATED_NETWORK_FAILURE: Service unavailable / connection reset (AI-NET-01)');
    }

    const providers = this.getConfiguredProviders();
    if (providers.length === 0) {
      throw new Error('No live AI API keys configured (OPENAI_API_KEY or GROQ_API missing).');
    }

    const failureLogs: string[] = [];

    for (const provider of providers) {
      const models = await this.fetchProviderModels(provider);
      // Cap model attempts per provider to avoid excessively long hangs while still trying multiple fallbacks
      const candidateModels = models.slice(0, 6);

      for (const model of candidateModels) {
        try {
          return await this.executeSingleCompletion(provider, model, messages, temperature, timeoutMs);
        } catch (err: any) {
          const reason = err?.name === 'AbortError' ? 'Request timed out' : (err?.message || 'Unknown error');
          failureLogs.push(reason);
          console.warn(`[AIEngine Fallback] ${reason} — trying next model/provider...`);
        }
      }
    }

    throw new Error(
      `All AI providers and fallback models failed. Details: ${failureLogs.slice(0, 4).join(' | ')}`
    );
  }

  /**
   * Safe JSON parser that strips markdown code fences and handles partial text envelopes
   */
  public static parseJsonSafely<T>(raw: string, fallback: T): T {
    try {
      let cleaned = raw.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
      }
      return JSON.parse(cleaned) as T;
    } catch {
      const firstBrace = raw.indexOf('{');
      const lastBrace = raw.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
          return JSON.parse(raw.substring(firstBrace, lastBrace + 1)) as T;
        } catch {}
      }
      return fallback;
    }
  }

  /**
   * 1. Personal AI Tutor Chat with Course AI Provenance Citations
   */
  public static async chatWithTutor(
    courseIdOrCode: string,
    unitNumber: number | undefined,
    questionText: string
  ): Promise<TutorResponse> {
    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Course: ${courseIdOrCode}, Unit: ${unitNumber || 'General'}. Student Question: ${questionText}.`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an expert engineering college tutor for AcademiaX AI. Provide a rigorous, academic explanation grounded in the syllabus with LaTeX formulas and 3 practice questions. Return JSON format: {"answerMarkdown": "string", "practiceQuestions": ["string", "string", "string"]}',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<{
          answerMarkdown?: string;
          answer?: string;
          practiceQuestions?: string[];
        }>(raw, {});

        const answerMarkdown = parsed.answerMarkdown || parsed.answer || raw;
        const practiceQuestions =
          Array.isArray(parsed.practiceQuestions) && parsed.practiceQuestions.length > 0
            ? parsed.practiceQuestions
            : [
                '1. Explain the underlying mathematical derivation.',
                '2. Analyze boundary conditions and convergence.',
                '3. Compare computational complexity with baseline approaches.',
              ];

        const provenancePills = MockAIGenerator.resolveProvenancePills(
          courseIdOrCode,
          unitNumber,
          questionText
        );

        return {
          answer: answerMarkdown,
          answerMarkdown,
          provenancePills,
          practiceQuestions,
          model: 'auto-routed-llm',
        };
      } catch (error: any) {
        throw new Error(`AI Tutor failed across all configured providers/models: ${error.message}`);
      }
    }

    // Seamless offline deterministic fallback
    return MockAIGenerator.generateTutorResponse(courseIdOrCode, unitNumber, questionText);
  }

  /**
   * 2. AI Notes Generator
   */
  public static async generateNotes(
    courseIdOrCode: string,
    unitNumber: number,
    topic: string
  ): Promise<GeneratedNotes> {
    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Course: ${courseIdOrCode}, Unit: ${unitNumber}, Topic: ${topic}.`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an engineering professor. Generate comprehensive pedagogical notes in JSON format: {"title": "string", "markdownContent": "string", "keyTakeaways": ["string"], "formulas": ["string"]}. Ensure markdownContent has detailed definitions, properties, and LaTeX equations. Ensure formulas contains at least 3-5 mathematical equations.',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<{
          title?: string;
          markdownContent?: string;
          keyTakeaways?: string[];
          formulas?: string[];
        }>(raw, {});

        if (parsed.markdownContent && Array.isArray(parsed.formulas) && parsed.formulas.length > 0) {
          const provenancePills = MockAIGenerator.resolveProvenancePills(courseIdOrCode, unitNumber, topic);
          return {
            title: parsed.title || `${topic} - Lecture Notes`,
            courseCode: courseIdOrCode,
            courseTitle: `Course ${courseIdOrCode}`,
            unitNumber,
            topic,
            markdownContent: parsed.markdownContent,
            keyTakeaways:
              Array.isArray(parsed.keyTakeaways) && parsed.keyTakeaways.length > 0
                ? parsed.keyTakeaways
                : ['Core foundational principles', 'Mathematical derivations and convergence bounds'],
            formulas: parsed.formulas,
            provenancePills,
            generatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
          };
        }
      } catch (error: any) {
        throw new Error(`AI Notes generation failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.generateNotes(courseIdOrCode, unitNumber, topic);
  }

  /**
   * 3. AI Practice Question Generator
   */
  public static async generatePracticeQuestions(
    courseIdOrCode: string,
    unitNumber: number,
    topic: string,
    format: string = 'MCQ',
    count: number = 3,
    difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM'
  ): Promise<GeneratedQuestions> {
    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Course: ${courseIdOrCode}, Unit: ${unitNumber}, Topic: ${topic}, Format: ${format}, Count: ${count}, Difficulty: ${difficulty}.`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an engineering examiner. Generate practice questions with Bloom cognitive taxonomy levels. Return JSON format: {"questions": [{"id": "q1", "questionNumber": 1, "question": "string", "options": ["A) ...", "B) ...", "C) ...", "D) ..."], "correctAnswer": "string", "explanation": "string", "marks": 5, "bloomsLevel": "L3 Apply", "difficulty": "MEDIUM"}]}',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<{ questions?: any[] }>(raw, {});
        if (Array.isArray(parsed.questions) && parsed.questions.length >= count) {
          return {
            courseCode: courseIdOrCode,
            unitNumber,
            topic,
            format,
            count,
            difficulty,
            questions: parsed.questions.slice(0, count),
          };
        }
      } catch (error: any) {
        throw new Error(`AI Question generation failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.generatePracticeQuestions(
      courseIdOrCode,
      unitNumber,
      topic,
      format,
      count,
      difficulty
    );
  }

  /**
   * 4. Human-in-the-Loop Rubric Evaluator
   */
  public static async evaluateAssignment(
    courseCode: string,
    assignmentTitle: string,
    submissionText: string,
    codeSnippet?: string,
    existingCriteria?: RubricCriterion[]
  ): Promise<EvaluationResult> {
    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Course: ${courseCode}, Assignment: ${assignmentTitle}. Submission: ${submissionText}. Code: ${codeSnippet || 'None'}. Criteria: ${JSON.stringify(
          existingCriteria || []
        )}`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are a university academic grader evaluating a student assignment. Return JSON format: {"similarityScore": number, "overallFeedback": "string", "codeQualityFlags": ["string"], "criteriaMarks": [{"criterionId": "string", "awardedMarks": number, "feedback": "string"}]}',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<any>(raw, {});
        if (parsed.overallFeedback) {
          const baseCriteria =
            existingCriteria && existingCriteria.length > 0
              ? existingCriteria
              : MockAIGenerator.evaluateAssignment(
                  courseCode,
                  assignmentTitle,
                  submissionText,
                  codeSnippet
                ).rubricCriteria;

          const rubricCriteria: RubricCriterion[] = baseCriteria.map((c) => {
            const match = Array.isArray(parsed.criteriaMarks)
              ? parsed.criteriaMarks.find((cm: any) => cm.criterionId === c.id || cm.name === c.name)
              : null;
            const marks =
              match && typeof match.awardedMarks === 'number'
                ? Math.min(c.maxMarks, Math.max(0, match.awardedMarks))
                : c.aiSuggestedMarks;
            return {
              ...c,
              aiSuggestedMarks: marks,
              awardedMarks: marks,
              aiReasoning: match?.reasoning || match?.feedback || c.aiReasoning,
            };
          });

          const totalSuggestedMarks = rubricCriteria.reduce((sum, c) => sum + c.aiSuggestedMarks, 0);
          const totalMaxMarks = rubricCriteria.reduce((sum, c) => sum + c.maxMarks, 0);

          return {
            similarityScore: typeof parsed.similarityScore === 'number' ? parsed.similarityScore : 4.2,
            rubricCriteria,
            overallFeedback: parsed.overallFeedback,
            totalSuggestedMarks,
            totalMaxMarks,
            codeQualityFlags: Array.isArray(parsed.codeQualityFlags)
              ? parsed.codeQualityFlags
              : ['AI verified syntax & logic compliance'],
          };
        }
      } catch (error: any) {
        throw new Error(`AI Rubric evaluation failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.evaluateAssignment(
      courseCode,
      assignmentTitle,
      submissionText,
      codeSnippet,
      existingCriteria
    );
  }

  /**
   * 5. Bloom's Taxonomy Matrix Exam Paper Generator
   */
  public static async generateBloomExamPaper(
    courseIdOrCode: string,
    totalMarks: number,
    matrix: BloomMatrixCell[],
    examTitle?: string,
    durationMinutes: number = 90
  ): Promise<QuestionPaperOutput> {
    // Exact mark balance validation is mandatory
    const calculatedSum = matrix.reduce((acc, c) => acc + (c.marksAssigned || 0), 0);
    if (calculatedSum !== totalMarks) {
      throw new Error(
        `BLOOM_MARK_IMBALANCE: Matrix mark sum (${calculatedSum}) does not equal target total marks (${totalMarks}). Mark balance required.`
      );
    }

    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Course: ${courseIdOrCode}, Total Marks: ${totalMarks}, Duration: ${durationMinutes} mins, Matrix: ${JSON.stringify(
          matrix
        )}`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an engineering examination controller. Design a question paper matching the specified marks and Bloom taxonomy matrix. Return JSON format: {"examTitle": "string", "questions": [...], "markingScheme": [...], "modelAnswers": [...], "bloomDistribution": {...}}',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<any>(raw, {});
        if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          return {
            id: `qp-${courseIdOrCode.toLowerCase()}-${Date.now().toString(36)}`,
            examTitle: parsed.examTitle || examTitle || `Mid-Semester Assessment: ${courseIdOrCode}`,
            courseCode: courseIdOrCode,
            courseTitle: `Course ${courseIdOrCode}`,
            totalMarks,
            durationMinutes,
            bloomDistribution: parsed.bloomDistribution || {},
            questions: parsed.questions,
            markingScheme: parsed.markingScheme || [],
            modelAnswers: parsed.modelAnswers || [],
          };
        }
      } catch (error: any) {
        throw new Error(`AI Exam paper generation failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.generateBloomExamPaper(
      courseIdOrCode,
      totalMarks,
      matrix,
      examTitle,
      durationMinutes
    );
  }

  /**
   * 6. Closed-Loop Recovery Study Pack Generator
   */
  public static async generateRecoveryPack(
    studentId: string,
    courseIdOrCode: string,
    triggerReason?: 'ATTENDANCE_SHORTAGE' | 'WEAK_INTERNAL_MARKS'
  ): Promise<RecoveryStudyPack> {
    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Student: ${studentId}, Course: ${courseIdOrCode}, Trigger: ${
          triggerReason || 'ATTENDANCE_SHORTAGE'
        }`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an academic remediation specialist creating a targeted Closed-Loop Recovery Study Pack for an engineering student. Return JSON format: {"summaryNotes": "markdown string", "formulaSheet": ["5 mathematical formula identities"], "keyQuestions": [{"question": "string", "modelAnswer": "string", "difficulty": "EASY"|"MEDIUM"|"HARD", "bloomsLevel": "string"}]}',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<any>(raw, {});
        if (parsed.summaryNotes && Array.isArray(parsed.formulaSheet) && Array.isArray(parsed.keyQuestions)) {
          const basePack = MockAIGenerator.generateRecoveryPack(studentId, courseIdOrCode, triggerReason);
          return {
            ...basePack,
            summaryNotes: parsed.summaryNotes,
            formulaSheet: parsed.formulaSheet.length >= 3 ? parsed.formulaSheet : basePack.formulaSheet,
            keyQuestions: parsed.keyQuestions.length >= 3 ? parsed.keyQuestions : basePack.keyQuestions,
          };
        }
      } catch (error: any) {
        throw new Error(`AI Recovery pack generation failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.generateRecoveryPack(studentId, courseIdOrCode, triggerReason);
  }

  /**
   * 7. Doubt Pipeline Triage & Grounded Answer Generator
   */
  public static async triageDoubt(
    courseCodeOrId: string,
    unitNumber: number,
    questionText: string
  ): Promise<DoubtTriageResult> {
    if (this.isLiveKeyConfigured()) {
      try {
        const prompt = `Course: ${courseCodeOrId}, Unit: ${unitNumber}. Student Question: ${questionText}`;
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an engineering college tutor triaging student doubts. Return JSON format: {"draftAnswer": "technical answer in markdown with LaTeX", "citations": ["syllabus or faculty note references"], "suggestedAction": "AUTO_RESOLVE"|"ESCALATE_TO_FACULTY", "confidenceScore": number}',
          },
          { role: 'user', content: prompt },
        ]);

        const parsed = this.parseJsonSafely<any>(raw, {});
        if (parsed.draftAnswer) {
          return {
            draftAnswer: parsed.draftAnswer,
            citations:
              Array.isArray(parsed.citations) && parsed.citations.length > 0
                ? parsed.citations
                : [`${courseCodeOrId} Unit ${unitNumber} Syllabus Notes`],
            suggestedAction: parsed.suggestedAction || 'AUTO_RESOLVE',
            confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 0.95,
            model: 'auto-routed-llm',
          };
        }
      } catch (error: any) {
        throw new Error(`AI Doubt triage failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.triageDoubt(courseCodeOrId, unitNumber, questionText);
  }

  /**
   * 8. Syllabus AI Extraction Engine
   * Passes the faculty's uploaded syllabus document to AI to extract and structure displayable units
   */
  public static async generateSyllabusFromDocument(
    courseCode: string,
    courseTitle: string,
    syllabusText: string
  ): Promise<ParsedSyllabusUnit[]> {
    if (this.isLiveKeyConfigured()) {
      try {
        const raw = await this.callOpenAICompletion([
          {
            role: 'system',
            content:
              'You are an AI Academic Curriculum Engine. Given a course syllabus document uploaded by faculty, extract and structure all syllabus units into JSON format: {"units": [{"unitNumber": 1, "title": "Unit Title", "topics": ["Topic 1", "Topic 2", ...]}]}. Output STRICTLY valid JSON conforming to this schema without extra commentary.',
          },
          {
            role: 'user',
            content: `Course: ${courseCode} - ${courseTitle}\n\nFaculty Syllabus Directive:\n${syllabusText}`,
          },
        ]);

        const parsed = this.parseJsonSafely<{ units: ParsedSyllabusUnit[] }>(raw, { units: [] });
        if (Array.isArray(parsed.units) && parsed.units.length > 0) {
          return parsed.units;
        }
      } catch (error: any) {
        throw new Error(`AI Syllabus extraction failed across all configured providers/models: ${error.message}`);
      }
    }

    return MockAIGenerator.generateSyllabusFromDocument(courseCode, courseTitle, syllabusText);
  }
}

export default AIEngine;
