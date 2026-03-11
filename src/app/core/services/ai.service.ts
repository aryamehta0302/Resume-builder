/**
 * AI Service
 * Handles communication with OpenAI/Gemini API for resume enhancement
 */
import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, delay, map, catchError, tap } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import {
  AiRequest,
  AiResponse,
  AiSuggestion,
  AtsScoreResult,
  AtsCategory,
  JobMatchResult,
  CoverLetterRequest,
} from '../models/ai.model';
import { Resume } from '../models/resume.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly isProcessing = signal(false);
  private readonly suggestions = signal<AiSuggestion[]>([]);

  readonly loading = this.isProcessing.asReadonly();
  readonly aiSuggestions = this.suggestions.asReadonly();

  constructor(private http: HttpClient) {}

  /** Generate a professional resume summary */
  generateSummary(resume: Resume): Observable<string> {
    const prompt = `Write a professional resume summary (3-4 sentences) for a ${resume.personalInfo.title || 'professional'} named ${resume.personalInfo.firstName} ${resume.personalInfo.lastName}. 
    Skills: ${resume.skills.map((s) => s.name).join(', ')}. 
    Experience: ${resume.experience.map((e) => `${e.position} at ${e.company}`).join('; ')}.
    Make it compelling, ATS-friendly, and highlight key strengths.`;

    return this.callAi(prompt);
  }

  /** Improve a bullet point to be more impactful */
  improveBulletPoint(bulletPoint: string, context: string): Observable<string> {
    const prompt = `Improve this resume bullet point to be more impactful and quantifiable. Use strong action verbs and include metrics where possible.
    
    Context: ${context}
    Original: "${bulletPoint}"
    
    Return only the improved bullet point, nothing else.`;

    return this.callAi(prompt);
  }

  /** Suggest relevant skills based on job title and experience */
  suggestSkills(jobTitle: string, existingSkills: string[]): Observable<string[]> {
    const prompt = `Suggest 10 relevant technical and soft skills for a ${jobTitle} position. 
    Already listed: ${existingSkills.join(', ')}.
    Return only skills NOT in the existing list, as a JSON array of strings.`;

    return this.callAi(prompt).pipe(
      map((response) => {
        try {
          return JSON.parse(response);
        } catch {
          return response.split(',').map((s: string) => s.trim().replace(/["\[\]]/g, ''));
        }
      }),
    );
  }

  /** Rewrite work experience professionally */
  rewriteExperience(description: string, position: string): Observable<string[]> {
    const prompt = `Rewrite these work experience bullet points for the position of ${position}. Make them professional, quantifiable, and ATS-optimized. Use strong action verbs.
    
    Original: "${description}"
    
    Return 4-5 improved bullet points as a JSON array of strings.`;

    return this.callAi(prompt).pipe(
      map((response) => {
        try {
          return JSON.parse(response);
        } catch {
          return response.split('\n').filter((line: string) => line.trim());
        }
      }),
    );
  }

  /** Analyze resume for ATS compatibility */
  analyzeAtsScore(resume: Resume, jobDescription?: string): Observable<AtsScoreResult> {
    this.isProcessing.set(true);

    // Simulate ATS analysis for demo
    const hasMetrics = resume.experience.some((e) =>
      e.bulletPoints.some((bp) => /\d+%|\d+ |\$\d+/.test(bp)),
    );
    const hasSkills = resume.skills.length >= 5;
    const hasSummary = (resume.personalInfo.summary?.length ?? 0) > 50;
    const hasEducation = resume.education.length > 0;
    const hasExperience = resume.experience.length > 0;

    const categories: AtsCategory[] = [
      {
        name: 'Content Quality',
        score: hasMetrics ? 22 : 14,
        maxScore: 25,
        feedback: hasMetrics
          ? 'Good use of quantifiable metrics'
          : 'Add more quantifiable achievements',
      },
      {
        name: 'Keywords',
        score: hasSkills ? 20 : 10,
        maxScore: 25,
        feedback: hasSkills ? 'Good keyword coverage' : 'Add more relevant skills and keywords',
      },
      {
        name: 'Formatting',
        score: 20,
        maxScore: 25,
        feedback: 'Clean, ATS-parseable format',
      },
      {
        name: 'Completeness',
        score:
          (hasSummary ? 6 : 0) +
          (hasEducation ? 6 : 0) +
          (hasExperience ? 6 : 0) +
          (hasSkills ? 7 : 0),
        maxScore: 25,
        feedback: hasSummary
          ? 'All key sections present'
          : 'Add a professional summary to improve score',
      },
    ];

    const overallScore = categories.reduce((sum, c) => sum + c.score, 0);

    const result: AtsScoreResult = {
      overallScore,
      categories,
      suggestions: [
        ...(!hasMetrics ? ['Add quantifiable metrics to your bullet points (e.g., "Increased revenue by 25%")'] : []),
        ...(!hasSkills ? ['Add at least 8-10 relevant skills'] : []),
        ...(!hasSummary ? ['Write a compelling professional summary'] : []),
        'Use industry-specific keywords from the job description',
        'Ensure consistent date formatting',
      ],
      missingKeywords: jobDescription
        ? ['project management', 'agile', 'stakeholder communication']
        : [],
      matchedKeywords: resume.skills.map((s) => s.name).slice(0, 5),
    };

    this.isProcessing.set(false);
    return of(result).pipe(delay(1200));
  }

  /** Calculate job match score */
  calculateJobMatch(resume: Resume, jobDescription: string): Observable<JobMatchResult> {
    this.isProcessing.set(true);

    const resumeSkills = resume.skills.map((s) => s.name.toLowerCase());
    const jobWords = jobDescription.toLowerCase().split(/\W+/);
    const matched = resumeSkills.filter((skill) =>
      jobWords.some((word) => skill.includes(word) || word.includes(skill)),
    );

    const result: JobMatchResult = {
      matchScore: Math.min(95, Math.round((matched.length / Math.max(resumeSkills.length, 1)) * 100) + 30),
      matchedSkills: matched,
      missingSkills: ['Leadership', 'Cloud Architecture', 'CI/CD'],
      suggestions: [
        'Add more keywords from the job description',
        'Tailor your experience section to match job requirements',
        'Include relevant certifications',
      ],
    };

    this.isProcessing.set(false);
    return of(result).pipe(delay(1000));
  }

  /** Generate cover letter */
  generateCoverLetter(request: CoverLetterRequest): Observable<string> {
    const prompt = `Write a ${request.tone} cover letter for ${request.companyName}.
    
    Resume highlights: ${request.resumeData}
    Job description: ${request.jobDescription}
    
    Make it compelling, specific to the company, and professional. 3-4 paragraphs.`;

    return this.callAi(prompt);
  }

  /** Core AI API call */
  private callAi(prompt: string): Observable<string> {
    this.isProcessing.set(true);

    // If no API key configured, return simulated response
    if (!environment.aiApiKey) {
      return this.simulateAiResponse(prompt).pipe(tap(() => this.isProcessing.set(false)));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${environment.aiApiKey}`,
    });

    const body = {
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert resume writer and career coach. Provide concise, professional, ATS-optimized content.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 500,
      temperature: 0.7,
    };

    return this.http.post<any>(`${environment.aiApiUrl}/chat/completions`, body, { headers }).pipe(
      map((res) => res.choices[0].message.content.trim()),
      tap(() => this.isProcessing.set(false)),
      catchError((err) => {
        this.isProcessing.set(false);
        console.error('AI API error:', err);
        return this.simulateAiResponse(prompt);
      }),
    );
  }

  /** Fallback simulated response for demos */
  private simulateAiResponse(prompt: string): Observable<string> {
    const lowerPrompt = prompt.toLowerCase();

    let response = '';

    if (lowerPrompt.includes('summary')) {
      response =
        'Results-driven software professional with 5+ years of experience delivering scalable solutions that drive business growth. Proven expertise in full-stack development, cloud architecture, and agile methodologies. Passionate about leveraging cutting-edge technologies to solve complex problems and mentor development teams. Track record of reducing system downtime by 40% and improving deployment efficiency by 60%.';
    } else if (lowerPrompt.includes('bullet point') || lowerPrompt.includes('improve')) {
      response =
        'Spearheaded the development of a microservices architecture serving 2M+ daily users, reducing system latency by 45% and improving uptime to 99.9%.';
    } else if (lowerPrompt.includes('skills')) {
      response = '["TypeScript", "React", "Node.js", "AWS", "Docker", "Kubernetes", "GraphQL", "PostgreSQL", "Redis", "Terraform"]';
    } else if (lowerPrompt.includes('cover letter')) {
      response = `Dear Hiring Manager,

I am writing to express my strong interest in the position at your company. With my background in software development and proven track record of delivering impactful solutions, I am confident in my ability to make meaningful contributions to your team.

Throughout my career, I have consistently demonstrated expertise in building scalable applications and leading cross-functional teams. My experience aligns closely with the requirements outlined in your job description, particularly in areas of full-stack development and cloud architecture.

I am excited about the opportunity to bring my skills and passion to your organization. I look forward to discussing how my experience and vision can contribute to your team's continued success.

Best regards`;
    } else {
      response =
        'Designed and implemented a high-performance data pipeline processing 10M+ records daily, achieving 99.7% accuracy and reducing processing time by 65%.';
    }

    return of(response).pipe(delay(1500));
  }
}
