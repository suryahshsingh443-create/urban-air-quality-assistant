// Vercel Serverless Function — proxies Ask AERIS to Google Gemini securely using GEMINI_API_KEY.
// Keeps the API key strictly server-side and returns a clean fallback signal when unconfigured.

declare const process: { env?: Record<string, string | undefined> };

interface IncomingBody {
  question?: string;
  air?: {
    city?: string;
    region?: string;
    country?: string;
    aqi?: number;
    pm25?: number;
    pm10?: number;
    no2?: number;
    o3?: number;
    dominantPollutant?: string;
    windKmh?: number;
    tempC?: number;
    dataMode?: string;
  };
  prefs?: {
    role?: string;
    commuteMethod?: string;
    householdType?: string;
    sensitivities?: string[];
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process?.env?.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ fallback: true, reason: 'GEMINI_API_KEY not configured' });
  }

  let body: IncomingBody = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }

  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';
  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  const air = body.air || {};
  const prefs = body.prefs || {};

  const systemPrompt = [
    'You are AERIS, a calm, human-centered urban air-quality and everyday lifestyle assistant.',
    'Follow these strict rules:',
    '1. Ground every answer in the provided location and air-quality context. Never invent live numbers or sensors.',
    '2. Never diagnose medical conditions or prescribe treatment. Recommend consulting a healthcare professional for concerning or persistent breathing symptoms.',
    '3. Never make exaggerated claims about air purifiers or claim houseplants alone clean severe particulate smog.',
    '4. Be practical, empathetic, concise (2-4 short paragraphs or bullets), and transparent about uncertainty.',
    '5. Respond ONLY as valid JSON matching:',
    '{',
    '  "text": "clear practical answer in plain English (may use **bold** for emphasis)",',
    '  "reasoning": "one concise sentence explaining why AERIS gave this recommendation",',
    '  "uncertaintyNote": "one concise sentence noting limitations or localized variance",',
    '  "suggestedAction": {',
    '    "label": "short button label like Add evening check to Routine",',
    '    "activity": "short routine item title",',
    '    "time": "e.g. 5:30 PM",',
    '    "suggestion": "one-sentence actionable step",',
    '    "whyItMatters": "one-sentence reason",',
    '    "alternativeAction": "one-sentence fallback",',
    '    "exposureImpact": "Low | Moderate | Higher potential benefit"',
    '  }',
    '}',
    'Omit "suggestedAction" only if no routine step makes sense.',
  ].join('\n');

  const userContext = JSON.stringify({
    question,
    airContext: {
      city: air.city || 'Unknown city',
      aqi: air.aqi,
      pm25: air.pm25,
      pm10: air.pm10,
      no2: air.no2,
      o3: air.o3,
      dominantPollutant: air.dominantPollutant,
      windKmh: air.windKmh,
      tempC: air.tempC,
      dataMode: air.dataMode || 'live',
    },
    userProfile: {
      role: prefs.role,
      commuteMethod: prefs.commuteMethod,
      householdType: prefs.householdType,
      sensitivities: prefs.sensitivities,
    },
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 11000);

  try {
    const geminiUrl =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userContext }] }],
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 650,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!geminiRes.ok) {
      return res.status(200).json({ fallback: true, reason: `Gemini status ${geminiRes.status}` });
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return res.status(200).json({ fallback: true, reason: 'Empty Gemini response' });
    }

    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed.text !== 'string' || !parsed.text.trim()) {
      return res.status(200).json({ fallback: true, reason: 'Malformed Gemini JSON' });
    }

    const allowedImpacts = new Set(['Low', 'Moderate', 'Higher potential benefit']);
    let suggestedAction = undefined;
    if (
      parsed.suggestedAction &&
      typeof parsed.suggestedAction.label === 'string' &&
      typeof parsed.suggestedAction.activity === 'string' &&
      typeof parsed.suggestedAction.suggestion === 'string'
    ) {
      suggestedAction = {
        label: parsed.suggestedAction.label.slice(0, 60),
        activity: parsed.suggestedAction.activity.slice(0, 80),
        time:
          typeof parsed.suggestedAction.time === 'string'
            ? parsed.suggestedAction.time.slice(0, 20)
            : '5:00 PM',
        suggestion: parsed.suggestedAction.suggestion.slice(0, 240),
        whyItMatters:
          typeof parsed.suggestedAction.whyItMatters === 'string'
            ? parsed.suggestedAction.whyItMatters.slice(0, 200)
            : 'Helps lower unnecessary daily particle exposure.',
        alternativeAction:
          typeof parsed.suggestedAction.alternativeAction === 'string'
            ? parsed.suggestedAction.alternativeAction.slice(0, 200)
            : 'Adjust timing if local conditions shift.',
        exposureImpact: allowedImpacts.has(parsed.suggestedAction.exposureImpact)
          ? parsed.suggestedAction.exposureImpact
          : 'Moderate',
      };
    }

    return res.status(200).json({
      text: parsed.text.trim(),
      reasoning:
        typeof parsed.reasoning === 'string' && parsed.reasoning.trim()
          ? parsed.reasoning.trim()
          : `Guidance tailored to ${air.city || 'your city'} (AQI ${air.aqi ?? 'current'}).`,
      uncertaintyNote:
        typeof parsed.uncertaintyNote === 'string' && parsed.uncertaintyNote.trim()
          ? parsed.uncertaintyNote.trim()
          : 'Citywide air readings do not capture street-level smoke or indoor cooking spikes.',
      suggestedAction,
      poweredBy: 'gemini',
    });
  } catch {
    return res.status(200).json({ fallback: true, reason: 'Gemini request failed' });
  } finally {
    clearTimeout(timeoutId);
  }
}
