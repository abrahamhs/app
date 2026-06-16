#!/usr/bin/env python3
import requests

BASE_URL = "https://link-upgrade-2.preview.emergentagent.com/api"

# Login as admin
response = requests.post(
    f"{BASE_URL}/auth/login",
    json={"email": "admin@microlinkvpn.com", "password": "admin123"},
    timeout=10
)
admin_token = response.json()["token"]

# Get all PINs
response = requests.get(
    f"{BASE_URL}/admin/pines",
    headers={"Authorization": f"Bearer {admin_token}"},
    timeout=10
)
pins = response.json()

print(f"Total PINs: {len(pins)}")
print("\nChecking sessions for each PIN:")

for pin in pins:
    pin_code = pin['code']
    response = requests.get(
        f"{BASE_URL}/pines/{pin_code}/sesiones",
        timeout=10
    )
    sessions = response.json()
    if len(sessions) > 0:
        print(f"  {pin_code}: {len(sessions)} sessions (sesion_activa: {pin.get('sesion_activa', False)})")

# Check active connections
response = requests.get(
    f"{BASE_URL}/conexiones",
    headers={"Authorization": f"Bearer {admin_token}"},
    timeout=10
)
connections = response.json()
print(f"\nActive connections: {len(connections)}")
if len(connections) > 0:
    for conn in connections:
        print(f"  PIN: {conn['pin_code']}, Server: {conn['server']}, Started: {conn['started_at']}")
