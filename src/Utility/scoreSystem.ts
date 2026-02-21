import { Candidate } from "../Schema Level Type/Typed";
import { jaccardSimilarity, normalize, tokenize } from "./normalizeFunction";

function scoreSkills(resumeSkills: string[], appSkills: string[]) {
    const normalizedResume = resumeSkills.map(normalize);
    const normalizedApp = appSkills.map(normalize);

    const similarity = jaccardSimilarity(normalizedResume, normalizedApp);

    return similarity * 30;
}

function titleSimilarity(a: string, b: string){
    return jaccardSimilarity(tokenize(a), tokenize(b));
}

function scoreDescription(a: string, b : string){
    return jaccardSimilarity(tokenize(a), tokenize(b));
}

function scoreExperience(resumeExp: any[], appExp: any[]) {
  let totalScore = 0;

  for (const rJob of resumeExp) {
    let bestMatch = 0;

    for (const aJob of appExp) {
      const titleScore = titleSimilarity(rJob.title, aJob.title);
      const descScore = scoreDescription(rJob.description, aJob.description);

      const combined = (0.4 * titleScore) + (0.6 * descScore);

      if (combined > bestMatch) {
        bestMatch = combined;
      }
    }

    totalScore += bestMatch;
  }

  const avgScore = resumeExp.length === 0 ? 0 : totalScore / resumeExp.length;

  return avgScore * 40; 
}


function scoreEducation(resEdu: any[], appEdu: any[]) {
  let totalScore = 0;

  for (const r of resEdu) {
    let bestMatch = 0;

    for (const a of appEdu) {
      const degreeScore = jaccardSimilarity(
        tokenize(r.degree),
        tokenize(a.degree)
      );

      const fieldScore = jaccardSimilarity(
        tokenize(r.field),
        tokenize(a.field)
      );

      const combined = (0.5 * degreeScore) + (0.5 * fieldScore);

      if (combined > bestMatch) {
        bestMatch = combined;
      }
    }

    totalScore += bestMatch;
  }

  const avg = resEdu.length === 0 ? 0 : totalScore / resEdu.length;

  return avg * 20;
}

export function compareCandidates(
  resume: Candidate,
  application: Candidate
) {
  const skillsScore = scoreSkills(resume.skills, application.skills);
  const experienceScore = scoreExperience(resume.experience, application.experience);
  const educationScore = scoreEducation(resume.education, application.education);

  const finalScore = skillsScore + experienceScore + educationScore;

  return {
    breakdown: {
      skills: skillsScore,
      experience: experienceScore,
      education: educationScore
    },
    finalScore: Number(finalScore.toFixed(2))
  };
}