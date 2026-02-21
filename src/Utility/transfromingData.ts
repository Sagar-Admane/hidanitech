import { Candidate } from "../Schema Level Type/Typed"

export function transformData(response: any): Candidate {
  return {
    skills: response?.skills ?? [],

    experience: (response?.experience ?? []).map((exp: any) => ({
      title: exp?.title ?? "",
      company: exp?.company ?? "",
      startDate: exp?.startDate ?? "",
      endDate: exp?.endDate ?? "",
      description: exp.description || ""
    })),

    education: (response?.education ?? []).map((edu: any) => ({
      degree: edu?.degree ?? "",
      field: edu?.field ?? ""
    }))
  }
}