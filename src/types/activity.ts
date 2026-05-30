import { ActivityAction } from '@/constants/activity';

export interface ActivityLogPayload {
  action: ActivityAction;
  user_id?: string | null;
  session_id: string;
  resource_type?: string | null;
  resource_id?: string | null;
  page_url?: string | null;
  referrer_url?: string | null;
  device_type?: string | null;
  browser?: string | null;
  os?: string | null;
  ip_address?: string | null;
  metadata?: Record<string, unknown>;
}
