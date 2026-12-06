import type { Env } from "./types";

export { DailyNewsWorkflow } from "./workflow";

export default {
  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    const instance = await env.DAILY_AI_NEWS.create({
      params: { scheduledTime: controller.scheduledTime }
    });

    console.log("Started daily AI news workflow", {
      instanceId: instance.id,
      scheduledTime: controller.scheduledTime
    });
  }
};
