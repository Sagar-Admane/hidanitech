import { Ollama } from "ollama";
import env from "dotenv";

env.config({
  path: ".env",
});

const ollama = new Ollama({
  host: "https://ollama.com",
  headers: { Authorization: "Bearer " + process.env.apiKey },
});

export async function getDetailedTextForm(text: String) {
  const response = await ollama.chat({
    model: "gpt-oss:120b",
    messages: [
      {
        role: "user",
        content: `Extract the following fields from this resume text:
- name
- email
- phone
- education
- work_experience (array)
- skills (array)

The type of the reponse should be : 
{
  skills: string[]
  experience: {
    title: string
    company: string
    startDate: string
    endDate: string
    description: string
  }[]
  education: {
    degree: string
    field: string
  }[]
}

Return ONLY valid JSON. : ${text}`,
      },
    ],
  });

  return response.message.content;
}

export async function compare(resumeData: any, applicationData: any) {
  const response = await ollama.chat({
    model: "gpt-oss:120b",
    messages: [
      {
        role: "user",
        content: `
You are a resume comparison engine.

Return JSON strictly in this format:
{
  personalScore: number,
  educationScore: number,
  experienceScore: number,
  skillsScore: number,
  finalScore: number,
  reasoning: string
}

Use weighted scoring:
Personal: 10%
Education: 20%
Experience: 40%
Skills: 30%

Resume: ${JSON.stringify(resumeData)}
Application: ${JSON.stringify(applicationData)}
`,
      },
    ],
  });

  return response.message.content;
}
