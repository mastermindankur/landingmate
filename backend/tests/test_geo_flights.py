from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app
from app.modules.geo.seed import seed_hyd_data


def _make_seeded_client() -> TestClient:
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    with TestingSessionLocal() as db:
        seed_hyd_data(db)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_airports_localities_airlines_and_flight_lookup() -> None:
    """Verify HYD airport, destination localities, airlines, and flight arrival lookup."""
    client = _make_seeded_client()
    try:
        # 1. Airports includes BLR, BOM, DEL, HYD
        airports_resp = client.get("/api/v1/airports")
        assert airports_resp.status_code == 200
        airports = airports_resp.json()
        codes_present = {a["iata_code"] for a in airports}
        assert codes_present == {"BLR", "BOM", "DEL", "HYD"}
        hyd = next(a for a in airports if a["iata_code"] == "HYD")
        assert hyd["currency_code"] == "INR"

        # 2. Localities for HYD (popular first + search filter)
        locs_resp = client.get(f"/api/v1/airports/{hyd['id']}/localities")
        assert locs_resp.status_code == 200
        locs = locs_resp.json()
        assert len(locs) >= 15
        assert locs[0]["is_popular"] is True

        search_resp = client.get(
            f"/api/v1/airports/{hyd['id']}/localities?q=Gachibowli"
        )
        assert search_resp.status_code == 200
        assert search_resp.json()[0]["name"] == "Gachibowli"

        # 3. Airlines list
        airlines_resp = client.get("/api/v1/airlines")
        assert airlines_resp.status_code == 200
        codes = {a["iata_code"] for a in airlines_resp.json()}
        assert "6E" in codes
        assert "AI" in codes

        # 4. Known flight lookup (handles '6E-532' or '532')
        found_resp = client.get(
            "/api/v1/flights/lookup",
            params={
                "airport_id": hyd["id"],
                "airline_code": "6E",
                "flight_number": "6E-532",
                "arrival_date": "2026-12-15",
            },
        )
        assert found_resp.status_code == 200
        found = found_resp.json()
        assert found["found"] is True
        assert found["scheduled_arrival_time"].startswith("10:15")

        # 5. Unknown flight returns found=false cleanly for manual fallback
        missing_resp = client.get(
            "/api/v1/flights/lookup",
            params={
                "airport_id": hyd["id"],
                "airline_code": "6E",
                "flight_number": "9999",
                "arrival_date": "2026-12-15",
            },
        )
        assert missing_resp.status_code == 200
        assert missing_resp.json()["found"] is False
        # 6. Verify Delhi (DEL) zones and major hubs are all covered
        del_airport = next(a for a in airports if a["iata_code"] == "DEL")
        del_clusters = {
            c["name"]
            for c in client.get(f"/api/v1/airports/{del_airport['id']}/clusters").json()
        }
        assert {
            "South Delhi",
            "West Delhi",
            "Central & New Delhi",
            "North Delhi",
            "East Delhi",
            "Gurgaon (Gurugram)",
            "Noida & Greater Noida",
            "Ghaziabad & Faridabad (NCR)",
        }.issubset(del_clusters)

        del_locs = {
            l["name"]
            for l in client.get(f"/api/v1/airports/{del_airport['id']}/localities").json()
        }
        expected_del_hubs = {
            "Vasant Kunj",
            "Hauz Khas",
            "Saket",
            "Greater Kailash (GK)",
            "Nehru Place / Okhla",
            "Dwarka",
            "Janakpuri",
            "Rajouri Garden",
            "Connaught Place",
            "Karol Bagh / Rajendra Place",
            "Rohini",
            "Pitampura",
            "Mayur Vihar",
            "Preet Vihar",
            "Gurugram Cyber City",
            "DLF Phases (1-5)",
            "Golf Course Road",
            "Sohna Road",
            "Noida Sector 18",
            "Noida Sector 62",
            "Greater Noida / Pari Chowk",
            "Indirapuram",
            "Vaishali / Kaushambi",
            "Faridabad (NIT / Sec 15)",
        }
        assert expected_del_hubs.issubset(del_locs)

        # 7. Verify Mumbai (BOM) zones and major hubs are all covered
        bom_airport = next(a for a in airports if a["iata_code"] == "BOM")
        bom_clusters = {
            c["name"]
            for c in client.get(f"/api/v1/airports/{bom_airport['id']}/clusters").json()
        }
        assert {
            "South Mumbai (Island City)",
            "Central Mumbai",
            "BKC & Bandra-Santacruz",
            "Western Suburbs",
            "Eastern Suburbs & Powai",
            "Thane & Extended Central",
            "Navi Mumbai & Panvel",
        }.issubset(bom_clusters)

        bom_locs = {
            l["name"]
            for l in client.get(f"/api/v1/airports/{bom_airport['id']}/localities").json()
        }
        expected_bom_hubs = {
            "Colaba",
            "Nariman Point / Fort",
            "Lower Parel",
            "Worli",
            "Dadar",
            "BKC (Bandra Kurla Complex)",
            "Bandra West / East",
            "Andheri West / Lokhandwala",
            "Andheri East / SEEPZ",
            "Juhu / Vile Parle",
            "Goregaon",
            "Malad / Kandivali",
            "Borivali / Dahisar",
            "Powai",
            "Ghatkopar",
            "Chembur",
            "Thane West",
            "Vashi",
            "Kharghar",
            "Panvel / Ulwe",
        }
        assert expected_bom_hubs.issubset(bom_locs)

        # 8. Verify Hyderabad (HYD) zones and major hubs are all covered
        hyd_clusters = {
            c["name"]
            for c in client.get(f"/api/v1/airports/{hyd['id']}/clusters").json()
        }
        assert {
            "West IT Corridor (Cyberabad)",
            "Kukatpally & North-West",
            "Central Hyderabad",
            "North / Secunderabad",
            "South / Shamshabad & Attapur",
            "East Hyderabad",
        }.issubset(hyd_clusters)

        hyd_locs = {l["name"] for l in locs}
        expected_hyd_hubs = {
            "Gachibowli",
            "HITEC City",
            "Financial District",
            "Madhapur",
            "Kondapur",
            "Raidurg / Nanakramguda",
            "Narsingi",
            "Kokapet",
            "Manikonda",
            "Tellapur",
            "Kukatpally (KPHB)",
            "Miyapur",
            "Hafeezpet",
            "Nizampet",
            "Bachupally",
            "Jubilee Hills",
            "Banjara Hills",
            "Somajiguda",
            "Ameerpet",
            "Begumpet",
            "Secunderabad",
            "Kompally",
            "Attapur",
            "Mehdipatnam",
            "Shamshabad",
            "Uppal",
            "LB Nagar",
        }
        assert expected_hyd_hubs.issubset(hyd_locs)
    finally:
        app.dependency_overrides.clear()
