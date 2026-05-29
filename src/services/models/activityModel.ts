import { ActivityLogPayload } from '@/types/activity';
import client from '@/services/request/client';

class ActivityModel {
  protected readonly url = '/activities';

  batched = async (
    payload: { activities: ActivityLogPayload[] },
  ): Promise<[unknown | undefined, unknown]> => {
    return client.post(`${this.url}/batch`, payload);
  }
}

export const activityModel = new ActivityModel();
