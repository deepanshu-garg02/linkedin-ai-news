export interface WorkflowParams {
  scheduledTime: number;
}

export interface Env extends Cloudflare.Env {
  LINKEDIN_ACCESS_TOKEN: string;
  LINKEDIN_PERSON_URN: string;
}
