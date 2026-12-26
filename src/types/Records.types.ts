/**
 * Record shapes follow the legacy Django models described in Backend.md.
 * Fields marked "assumed" are not confirmed by an implemented endpoint.
 */

export interface WastePickup {
  id: number;
  name: string;
  phone: string;
  sector: string;
  waste_type: string;
  address: string;
  /** Assumed ISO date (YYYY-MM-DD). */
  pickup_day: string;
  /** Assumed HH:mm. */
  pickup_time: string;
  /** Read-only, set by the server. */
  pickup_amount: string | number;
  /** Read-only ISO currency code from the API (UGX until pricing is approved). */
  currency: string;
  created_at: string;
}

export interface MissedPickup {
  id: number;
  phone: string;
  waste_pickup: number | null;
  reported_at: string;
  /** Stored value; rendered labels come from status_display (backend casing is inconsistent). */
  status: string;
  status_display: string;
  comments: string;
}

export type SubscriptionState = 'active' | 'ended';

export interface Subscription {
  id: number;
  phone: string;
  plan: string;
  /** Nullable on the server. */
  sector: string | null;
  start_date: string;
  end_date: string | null;
  active: SubscriptionState;
  amount: string | number;
  currency: string;
}

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface DustbinApplication {
  id: number;
  name: string;
  phone: string;
  location: string;
  business_type: string;
  waste_type_generation: string;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface Feedback {
  id: number;
  phone: string;
  message: string;
  created_at: string;
}

export type MessageType = 'scheduled' | 'missed' | 'subscription' | 'dustbinapplication';

export interface PortalMessage {
  id: number;
  /** Normally a MessageType; the server may add others. */
  message_type: string;
  /** Id in the resource that message_type points to. That record may have been deleted. */
  related_id: number;
  phone: string | null;
  /** Display text only: wording varies and old messages can be wrong. Never parse it. */
  content: string;
  created_at: string;
  is_read: boolean;
}

export interface Dustbin {
  id: number;
  name: string;
  location: string;
  /** Decimal strings from the API. */
  latitude: string | null;
  longitude: string | null;
  /** Decimal string from the API (0–100), or null when no reading exists. */
  fill_level: string | null;
  uncollected_waste: string | null;
  load_type: string;
  last_updated: string | null;
}

export type BinReportedStatus = 'EMPTY' | 'HALF' | 'FULL';

export interface BinStatusLog {
  id: number;
  /** Empty string when the sensor sent no device id. */
  device_id: string;
  location: string;
  /** Raw sensor distance; unit is not defined by the backend. */
  distance: number;
  status: BinReportedStatus;
  timestamp: string;
}

export interface AnalyticsOverview {
  /** All-time count; no date filter applies. */
  scheduled_pickups: number;
  /** Missed pickups with status pending. */
  open_missed_pickups: number;
  /** Subscriptions with active = "active". */
  active_subscriptions: number;
  as_of: string;
  waste_pickups_date_scope: string;
}

export interface AnalyticsSeries {
  start_date: string;
  end_date: string;
  pickups_by_sector: { sector: string | null; count: number }[];
  missed_pickups_by_status: { status: string; count: number }[];
  subscriptions_by_type: { plan: string; count: number }[];
  pickups_date_scope: string;
}
