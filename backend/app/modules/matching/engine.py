import math
from uuid import UUID

from app.modules.trips.models import TravelRequest

MAX_CAB_PASSENGERS = 4
MAX_CAB_LUGGAGE = 4
MAX_AREA_DISTANCE_KM = 12.0


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance in kilometers between two coordinates."""
    r = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = (
        math.sin(dphi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    )
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def score_travel_request_pair(
    source: TravelRequest,
    candidate: TravelRequest,
    compatibility_map: dict[tuple[UUID, UUID], int],
) -> tuple[int, list[str]] | None:
    """
    Evaluate whether two active travel requests can share a cab.
    Returns (score_0_to_100, human_readable_reasons) or None if incompatible.
    """
    if candidate.id == source.id or candidate.user_id == source.user_id:
        return None
    if candidate.status != "active" or candidate.airport_id != source.airport_id:
        return None

    # Capacity check for a standard 4-seater Uber/Ola/cab
    combined_passengers = source.passenger_count + candidate.passenger_count
    combined_luggage = source.luggage_count + candidate.luggage_count
    if combined_passengers > MAX_CAB_PASSENGERS or combined_luggage > MAX_CAB_LUGGAGE:
        return None

    # Arrival time window check
    diff_seconds = abs(
        (source.arrival_datetime_utc - candidate.arrival_datetime_utc).total_seconds()
    )
    diff_minutes = int(round(diff_seconds / 60.0))
    effective_wait = min(source.max_wait_minutes, candidate.max_wait_minutes)
    if diff_minutes > effective_wait:
        return None

    # Distance guard using coordinates so far-apart areas in big cities don't match
    dist_km: float | None = None
    if (
        source.locality.latitude is not None
        and source.locality.longitude is not None
        and candidate.locality.latitude is not None
        and candidate.locality.longitude is not None
    ):
        dist_km = haversine_km(
            source.locality.latitude,
            source.locality.longitude,
            candidate.locality.latitude,
            candidate.locality.longitude,
        )
        if dist_km > MAX_AREA_DISTANCE_KM:
            return None

    # Destination compatibility check
    reasons: list[str] = []
    if source.locality_id == candidate.locality_id:
        s_dest = 100.0
        reasons.append(f"Same destination: {candidate.locality.name}")
    elif source.locality.cluster_id == candidate.locality.cluster_id:
        s_dest = 85.0
        reasons.append(f"Same zone: {candidate.locality.cluster.name}")
    else:
        pair_score = compatibility_map.get(
            (source.locality.cluster_id, candidate.locality.cluster_id)
        )
        if pair_score is None:
            return None
        s_dest = float(pair_score)
        reasons.append(f"Nearby zone: {candidate.locality.cluster.name}")

    if dist_km is not None and source.locality_id != candidate.locality_id:
        reasons.append(f"~{dist_km:.1f} km apart")

    # Time proximity score (linear decay inside effective wait window)
    if diff_minutes == 0:
        s_time = 100.0
        reasons.append("Same arrival time")
    else:
        s_time = max(0.0, 100.0 * (1.0 - (diff_minutes / max(effective_wait, 1))))
        reasons.append(f"{diff_minutes} min apart")

    # Capacity fit score
    s_cap = 100.0 if combined_passengers in (2, 3, 4) else 70.0
    reasons.append(f"Fits {combined_passengers}/{MAX_CAB_PASSENGERS} seats")

    total_score = round(0.50 * s_dest + 0.35 * s_time + 0.15 * s_cap)
    return total_score, reasons
