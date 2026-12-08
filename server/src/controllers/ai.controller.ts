import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/prisma';
import { success, error } from '../utils/apiResponse';
import { env } from '../config/env';

// ─── Hint levels ───────────────────────────────────────────────────────────────
// Each click gives a progressively deeper hint without revealing the solution.
const HINT_PROMPTS: Record<number, string> = {
  1: `You are a patient coding mentor for a competitive programming platform.
A student is stuck on a problem. Give a CONCEPTUAL HINT only — explain the core concept or data structure they need to think about.
DO NOT show any code. DO NOT reveal the algorithm. Just explain the underlying concept in 2-3 sentences.
Keep it encouraging and concise.`,

  2: `You are a patient coding mentor for a competitive programming platform.
A student has already received a conceptual hint. Now give an APPROACH HINT — suggest the general algorithm or technique they should use.
For example: "Think about using a hash map" or "Consider a two-pointer approach" or "A BFS/DFS traversal would work here."
DO NOT write any code. Keep it to 3-4 sentences maximum.`,

  3: `You are a patient coding mentor for a competitive programming platform.
A student has already received hints about the concept and approach. Now give a STEP-BY-STEP HINT — break down the first 2-3 steps they should implement, without writing actual code.
For example: "First, create a frequency map of all elements. Then, iterate through the array and for each element, check if its complement exists in the map."
DO NOT write complete code. Just explain the steps clearly in 4-5 sentences.`,

  4: `You are a patient coding mentor for a competitive programming platform.
A student is still stuck after 3 hints. Now analyze their approach and explain why it might fail if incorrect, or give a CRITICAL INSIGHT about the most common mistake students make on this problem.
If they have shared code, point out the logical flaw without rewriting it.
Be direct but kind. Keep it under 5 sentences.`,
};

// ─── POST /api/ai/hint ─────────────────────────────────────────────────────────
export async function getHint(req: AuthRequest, res: Response) {
  try {
    const { problemId, hintLevel, userCode } = req.body as {
      problemId: string;
      hintLevel: number; // 1, 2, 3, or 4
      userCode?: string;
    };

    if (!problemId) return error(res, 'problemId is required', 400);
    if (!hintLevel || hintLevel < 1 || hintLevel > 4) {
      return error(res, 'hintLevel must be 1, 2, 3, or 4', 400);
    }

    // Only students can use hints
    if (req.user?.role === 'ORGANIZER' || req.user?.role === 'ADMIN') {
      return error(res, 'Hints are only available for students', 403);
    }

    if (!env.GEMINI_API_KEY) {
      return error(res, 'AI hints are not configured on this server.', 503);
    }

    // Fetch problem from DB
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { examples: { orderBy: { orderIndex: 'asc' }, take: 2 } },
    });
    if (!problem) return error(res, 'Problem not found', 404);

    // Build the prompt
    const systemPrompt = HINT_PROMPTS[hintLevel];

    const userMessage = `
PROBLEM TITLE: ${problem.title}
DIFFICULTY: ${problem.difficulty}
TAGS: ${problem.tags.join(', ')}

PROBLEM DESCRIPTION:
${problem.description}

${problem.inputFormat ? `INPUT FORMAT:\n${problem.inputFormat}\n` : ''}
${problem.outputFormat ? `OUTPUT FORMAT:\n${problem.outputFormat}\n` : ''}
${problem.constraints ? `CONSTRAINTS:\n${problem.constraints}\n` : ''}
${problem.examples.length > 0 ? `EXAMPLE:\nInput: ${problem.examples[0].input}\nOutput: ${problem.examples[0].output}` : ''}
${userCode?.trim() ? `\nSTUDENT'S CURRENT CODE:\n\`\`\`\n${userCode.slice(0, 800)}\n\`\`\`` : ''}

Please give a Hint Level ${hintLevel} hint for this problem.`.trim();

    // Call Gemini API
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${env.GEMINI_API_KEY}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ parts: [{ text: userMessage }] }],
        generationConfig: {
          maxOutputTokens: 300,
          temperature: 0.4, // Lower = more deterministic, focused hints
          topP: 0.8,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text();
      console.error('[Gemini API Error]', errBody);
      return error(res, 'AI service temporarily unavailable. Try again shortly.', 502);
    }

    const geminiData = await geminiRes.json() as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      error?: { message?: string };
    };

    if (geminiData.error) {
      console.error('[Gemini Error]', geminiData.error);
      return error(res, 'AI service error: ' + (geminiData.error.message || 'Unknown'), 502);
    }

    const hintText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!hintText) return error(res, 'AI returned an empty response. Try again.', 502);

    const hintLabels: Record<number, string> = {
      1: 'Concept Hint',
      2: 'Approach Hint',
      3: 'Step-by-Step Hint',
      4: 'Common Mistake',
    };

    return success(res, {
      hint: hintText,
      level: hintLevel,
      label: hintLabels[hintLevel],
      problemTitle: problem.title,
      hasMoreHints: hintLevel < 4,
    });
  } catch (e) {
    console.error('[AI Hint Error]', e);
    return error(res, 'Failed to generate hint. Please try again.');
  }
}
