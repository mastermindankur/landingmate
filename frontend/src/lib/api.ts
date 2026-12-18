export interface HealthStatus {
  status: string;
  database: string;
  environment: string;
  version: string;
}

export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string | null;
  display_name: string;
  whatsapp_number: string | null;
  share_whatsapp_with_group: boolean;
  role: string;
  default_luggage_count: number;
  created_at: string;
}

export interface AuthResponse {
  message: string;
  user: UserProfile;
}

export interface Airport {
  id: string;
  iata_code: string;
  name: string;
  city: string;
  country_code: string;
  timezone: string;
  currency_code: string;
  latitude: number | null;
  longitude: number | null;
}

export interface DestinationZone {
  id: string;
  airport_id: string;
  name: string;
  slug: string;
}

export interface Locality {
  id: string;
  airport_id: string;
  cluster_id: string;
  cluster_name: string;
  name: string;
  is_popular: boolean;
  latitude: number | null;
  longitude: number | null;
}

export interface Airline {
  id: string;
  iata_code: string;
  name: string;
}

export interface FlightLookupResult {
  found: boolean;
  airline_code: string;
  flight_number: string;
  arrival_date: string;
  scheduled_arrival_time: string | null;
  origin_iata: string | null;
  source: string;
  message: string;
}

export interface TravelRequestItem {
  id: string;
  airport_id: string;
  airport_iata: string;
  airport_city: string;
  locality_id: string;
  locality_name: string;
  cluster_name: string;
  airline_code: string | null;
  flight_number: string | null;
  arrival_date: string;
  arrival_time: string;
  arrival_datetime_utc: string;
  passenger_count: number;
  luggage_count: number;
  max_wait_minutes: number;
  status: string;
  match_count: number;
  created_at: string;
}

export interface MatchedPassenger {
  travel_request_id: string;
  display_name: string;
  locality_name: string;
  cluster_name: string;
  arrival_date: string;
  arrival_time: string;
  passenger_count: number;
  luggage_count: number;
  max_wait_minutes: number;
  compatibility_score: number;
  match_reasons: string[];
  whatsapp_url: string | null;
}

export interface RideGroupSummary {
  id: string;
  airport_iata: string;
  primary_locality_name: string;
  cluster_name: string;
  host_display_name: string;
  departure_datetime_utc: string;
  max_passengers: number;
  current_passengers: number;
  max_luggage: number;
  current_luggage: number;
  status: string;
}

export interface GroupMemberItem {
  user_id: string;
  display_name: string;
  role: string;
  passenger_count: number;
  luggage_count: number;
  is_ready: boolean;
  whatsapp_url: string | null;
}

export interface RideGroupDetail {
  id: string;
  airport_iata: string;
  primary_locality_name: string;
  cluster_name: string;
  departure_datetime_utc: string;
  max_passengers: number;
  current_passengers: number;
  max_luggage: number;
  current_luggage: number;
  pickup_point: string | null;
  estimated_total_fare: number | null;
  currency_code: string;
  cab_arranged: boolean;
  status: string;
  is_member: boolean;
  is_host: boolean;
  my_join_request_status: string | null;
  members: GroupMemberItem[];
}

export interface JoinRequestItem {
  id: string;
  group_id: string;
  requester_display_name: string;
  passenger_count: number;
  luggage_count: number;
  message: string | null;
  status: string;
  created_at: string;
}

export interface MatchListResponse {
  request: TravelRequestItem;
  matches: MatchedPassenger[];
  open_groups: RideGroupSummary[];
}

export interface AdminStats {
  total_users: number;
  signed_up_today_ist: number;
  active_travel_requests: number;
  matched_travel_requests: number;
  total_airports: number;
  total_localities: number;
}

export interface AdminUserItem {
  id: string;
  email: string;
  display_name: string;
  first_name: string;
  role: string;
  is_active: boolean;
  is_suspended: boolean;
  created_at: string;
}

export interface AdminTravelRequestItem {
  id: string;
  user_display_name: string;
  user_email: string;
  airport_iata: string;
  locality_name: string;
  arrival_date: string;
  arrival_time: string;
  passenger_count: number;
  luggage_count: number;
  max_wait_minutes: number;
  status: string;
  created_at: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      typeof data?.detail === "string"
        ? data.detail
        : "Something went wrong. Please try again.";
    throw new Error(detail);
  }
  return data as T;
}

export async function fetchHealthStatus(): Promise<HealthStatus | null> {
  try {
    return await apiRequest<HealthStatus>("/health", { cache: "no-store" });
  } catch {
    return null;
  }
}

export function registerUser(payload: {
  email: string;
  password: string;
  first_name: string;
  last_name?: string;
  display_name?: string;
  whatsapp_number: string;
  share_whatsapp_with_group?: boolean;
  accepted_terms: boolean;
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutUser(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}

export function fetchCurrentUser(): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me", { cache: "no-store" });
}

export function updateProfile(payload: {
  first_name?: string;
  last_name?: string | null;
  display_name?: string;
  whatsapp_number?: string | null;
  share_whatsapp_with_group?: boolean;
  default_luggage_count?: number;
}): Promise<UserProfile> {
  return apiRequest<UserProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteAccount(): Promise<{ message: string }> {
  return apiRequest<{ message: string }>("/users/me", {
    method: "DELETE",
  });
}

export function fetchAirports(): Promise<Airport[]> {
  return apiRequest<Airport[]>("/airports", { cache: "no-store" });
}

export function fetchAirportClusters(
  airportId: string
): Promise<DestinationZone[]> {
  return apiRequest<DestinationZone[]>(`/airports/${airportId}/clusters`, {
    cache: "no-store",
  });
}

export function fetchLocalities(
  airportId: string,
  query?: string
): Promise<Locality[]> {
  const qs = query?.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
  return apiRequest<Locality[]>(`/airports/${airportId}/localities${qs}`, {
    cache: "no-store",
  });
}

export function fetchAirlines(): Promise<Airline[]> {
  return apiRequest<Airline[]>("/airlines", { cache: "no-store" });
}

export function lookupFlightArrival(params: {
  airport_id: string;
  airline_code: string;
  flight_number: string;
  arrival_date: string;
}): Promise<FlightLookupResult> {
  const search = new URLSearchParams(params).toString();
  return apiRequest<FlightLookupResult>(`/flights/lookup?${search}`, {
    cache: "no-store",
  });
}

export function createTravelRequest(payload: {
  airport_id: string;
  locality_id: string;
  arrival_date: string;
  airline_code?: string;
  flight_number?: string;
  arrival_time?: string;
  passenger_count?: number;
  luggage_count?: number;
  max_wait_minutes?: number;
}): Promise<TravelRequestItem> {
  return apiRequest<TravelRequestItem>("/travel-requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMyTravelRequests(): Promise<TravelRequestItem[]> {
  return apiRequest<TravelRequestItem[]>("/travel-requests/mine", {
    cache: "no-store",
  });
}

export function cancelTravelRequest(
  id: string
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/travel-requests/${id}`, {
    method: "DELETE",
  });
}

export function markTravelRequestMatched(
  id: string
): Promise<TravelRequestItem> {
  return apiRequest<TravelRequestItem>(
    `/travel-requests/${id}/mark-matched`,
    { method: "POST" }
  );
}

export function reopenTravelRequest(id: string): Promise<TravelRequestItem> {
  return apiRequest<TravelRequestItem>(`/travel-requests/${id}/reopen`, {
    method: "POST",
  });
}

export function fetchMatches(
  travelRequestId: string
): Promise<MatchListResponse> {
  return apiRequest<MatchListResponse>(
    `/matches?travel_request_id=${encodeURIComponent(travelRequestId)}`,
    { cache: "no-store" }
  );
}

export function createRideGroup(payload: {
  travel_request_id: string;
  pickup_point?: string;
}): Promise<RideGroupDetail> {
  return apiRequest<RideGroupDetail>("/ride-groups", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMyRideGroups(): Promise<RideGroupDetail[]> {
  return apiRequest<RideGroupDetail[]>("/ride-groups/mine", {
    cache: "no-store",
  });
}

export function fetchRideGroup(groupId: string): Promise<RideGroupDetail> {
  return apiRequest<RideGroupDetail>(`/ride-groups/${groupId}`, {
    cache: "no-store",
  });
}

export function requestToJoinGroup(
  groupId: string,
  payload: { travel_request_id: string; message?: string }
): Promise<JoinRequestItem> {
  return apiRequest<JoinRequestItem>(`/ride-groups/${groupId}/join-requests`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchGroupJoinRequests(
  groupId: string
): Promise<JoinRequestItem[]> {
  return apiRequest<JoinRequestItem[]>(`/ride-groups/${groupId}/join-requests`, {
    cache: "no-store",
  });
}

export function respondToJoinRequest(
  requestId: string,
  action: "accept" | "reject"
): Promise<JoinRequestItem> {
  return apiRequest<JoinRequestItem>(`/join-requests/${requestId}/respond`, {
    method: "POST",
    body: JSON.stringify({ action }),
  });
}

export function leaveRideGroup(groupId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/ride-groups/${groupId}/leave`, {
    method: "POST",
  });
}

export function fetchAdminStats(): Promise<AdminStats> {
  return apiRequest<AdminStats>("/admin/stats", { cache: "no-store" });
}

export function fetchAdminUsers(): Promise<AdminUserItem[]> {
  return apiRequest<AdminUserItem[]>("/admin/users", { cache: "no-store" });
}

export function setAdminUserSuspension(
  userId: string,
  isSuspended: boolean
): Promise<AdminUserItem> {
  return apiRequest<AdminUserItem>(`/admin/users/${userId}/suspend`, {
    method: "PATCH",
    body: JSON.stringify({ is_suspended: isSuspended }),
  });
}

export function fetchAdminTravelRequests(): Promise<AdminTravelRequestItem[]> {
  return apiRequest<AdminTravelRequestItem[]>("/admin/travel-requests", {
    cache: "no-store",
  });
}
