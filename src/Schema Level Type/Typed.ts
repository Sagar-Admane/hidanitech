export type Candidate = {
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