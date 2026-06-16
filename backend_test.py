#!/usr/bin/env python3
"""
Comprehensive backend API tests for MicrolinkVPN
Tests all endpoints with proper authentication flow
"""
import requests
import time
import sys
from datetime import datetime

# Backend URL from frontend/.env
BASE_URL = "https://link-upgrade-2.preview.emergentagent.com/api"

# Test results tracking
test_results = {
    "passed": [],
    "failed": [],
    "warnings": []
}

def log_test(name, passed, message=""):
    """Log test result"""
    if passed:
        test_results["passed"].append(name)
        print(f"✅ {name}")
        if message:
            print(f"   {message}")
    else:
        test_results["failed"].append(name)
        print(f"❌ {name}")
        if message:
            print(f"   {message}")

def log_warning(name, message):
    """Log warning"""
    test_results["warnings"].append(f"{name}: {message}")
    print(f"⚠️  {name}: {message}")

# ===== Test 1: Health Check =====
def test_health_check():
    """Test GET /api/ - health check"""
    print("\n=== Testing Health Check ===")
    try:
        response = requests.get(f"{BASE_URL}/", timeout=10)
        data = response.json()
        
        if response.status_code == 200:
            if "service" in data and "status" in data:
                log_test("Health check", True, f"Response: {data}")
                return True
            else:
                log_test("Health check", False, f"Missing required fields. Got: {data}")
                return False
        else:
            log_test("Health check", False, f"Status {response.status_code}: {data}")
            return False
    except Exception as e:
        log_test("Health check", False, f"Exception: {str(e)}")
        return False

# ===== Test 2: Plans Listing =====
def test_plans():
    """Test GET /api/plans - returns 7 seeded plans"""
    print("\n=== Testing Plans Listing ===")
    try:
        response = requests.get(f"{BASE_URL}/plans", timeout=10)
        
        if response.status_code != 200:
            log_test("Plans listing", False, f"Status {response.status_code}: {response.text}")
            return None
        
        plans = response.json()
        
        # Check if it's an array
        if not isinstance(plans, list):
            log_test("Plans listing", False, f"Expected array, got: {type(plans)}")
            return None
        
        # Check count
        if len(plans) != 7:
            log_test("Plans count", False, f"Expected 7 plans, got {len(plans)}")
        else:
            log_test("Plans count", True, f"Got 7 plans")
        
        # Verify structure of first plan
        if len(plans) > 0:
            plan = plans[0]
            required_fields = ['id', 'slug', 'name', 'price', 'period', 'description', 
                             'features', 'category', 'duration_days']
            missing = [f for f in required_fields if f not in plan]
            if missing:
                log_test("Plan structure", False, f"Missing fields: {missing}")
            else:
                log_test("Plan structure", True, "All required fields present")
        
        # Count categories
        categories = {}
        for plan in plans:
            cat = plan.get('category', 'unknown')
            categories[cat] = categories.get(cat, 0) + 1
        
        # Verify category distribution
        expected = {'prepaid': 3, 'recharge': 3, 'membership': 1}
        if categories == expected:
            log_test("Plan categories", True, f"Distribution correct: {categories}")
        else:
            log_test("Plan categories", False, f"Expected {expected}, got {categories}")
        
        # Verify features is array
        for i, plan in enumerate(plans):
            if not isinstance(plan.get('features'), list):
                log_test(f"Plan {i} features", False, "Features should be array")
                break
        else:
            log_test("Plan features", True, "All plans have features as array")
        
        return plans
        
    except Exception as e:
        log_test("Plans listing", False, f"Exception: {str(e)}")
        return None

# ===== Test 3: Auth Flow =====
def test_auth_flow():
    """Test complete authentication flow"""
    print("\n=== Testing Auth Flow ===")
    
    # Use unique email with timestamp
    timestamp = int(time.time())
    test_email = f"test+{timestamp}@example.com"
    test_password = "testpass123"
    test_name = "Test User"
    
    # 3.1: Register new user
    print("\n--- Register New User ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json={"email": test_email, "password": test_password, "name": test_name},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Register new user", False, f"Status {response.status_code}: {response.text}")
            return None
        
        data = response.json()
        
        # Verify response structure
        if "token" not in data or "user" not in data:
            log_test("Register response structure", False, f"Missing token or user. Got: {data}")
            return None
        
        user = data["user"]
        required_user_fields = ['id', 'email', 'name', 'created_at']
        missing = [f for f in required_user_fields if f not in user]
        if missing:
            log_test("Register user fields", False, f"Missing fields: {missing}")
            return None
        
        log_test("Register new user", True, f"User ID: {user['id']}")
        token = data["token"]
        
    except Exception as e:
        log_test("Register new user", False, f"Exception: {str(e)}")
        return None
    
    # 3.2: Re-register same email (should fail with 400)
    print("\n--- Re-register Same Email ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json={"email": test_email, "password": test_password, "name": test_name},
            timeout=10
        )
        
        if response.status_code == 400:
            log_test("Re-register same email", True, "Correctly rejected with 400")
        else:
            log_test("Re-register same email", False, f"Expected 400, got {response.status_code}")
    except Exception as e:
        log_test("Re-register same email", False, f"Exception: {str(e)}")
    
    # 3.3: Register with short password (should fail with 422)
    print("\n--- Register Short Password ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/register",
            json={"email": f"test+{timestamp+1}@example.com", "password": "123", "name": "Test"},
            timeout=10
        )
        
        if response.status_code == 422:
            log_test("Register short password", True, "Correctly rejected with 422")
        else:
            log_test("Register short password", False, f"Expected 422, got {response.status_code}")
    except Exception as e:
        log_test("Register short password", False, f"Exception: {str(e)}")
    
    # 3.4: Login with correct credentials
    print("\n--- Login Correct Credentials ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/login",
            json={"email": test_email, "password": test_password},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Login correct credentials", False, f"Status {response.status_code}: {response.text}")
            return None
        
        data = response.json()
        if "token" not in data:
            log_test("Login correct credentials", False, "No token in response")
            return None
        
        log_test("Login correct credentials", True, "Token received")
        token = data["token"]  # Update token
        
    except Exception as e:
        log_test("Login correct credentials", False, f"Exception: {str(e)}")
        return None
    
    # 3.5: Login with wrong password (should fail with 401)
    print("\n--- Login Wrong Password ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/login",
            json={"email": test_email, "password": "wrongpassword"},
            timeout=10
        )
        
        if response.status_code == 401:
            log_test("Login wrong password", True, "Correctly rejected with 401")
        else:
            log_test("Login wrong password", False, f"Expected 401, got {response.status_code}")
    except Exception as e:
        log_test("Login wrong password", False, f"Exception: {str(e)}")
    
    # 3.6: GET /auth/me with token
    print("\n--- Get Current User (with token) ---")
    try:
        response = requests.get(
            f"{BASE_URL}/auth/me",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Get current user", False, f"Status {response.status_code}: {response.text}")
        else:
            user = response.json()
            if user.get('email') == test_email:
                log_test("Get current user", True, f"User: {user.get('name')}")
            else:
                log_test("Get current user", False, f"Email mismatch: {user.get('email')}")
    except Exception as e:
        log_test("Get current user", False, f"Exception: {str(e)}")
    
    # 3.7: GET /auth/me without token (should fail)
    print("\n--- Get Current User (without token) ---")
    try:
        response = requests.get(f"{BASE_URL}/auth/me", timeout=10)
        
        if response.status_code in [401, 403]:
            log_test("Get current user (no token)", True, f"Correctly rejected with {response.status_code}")
        else:
            log_test("Get current user (no token)", False, f"Expected 401/403, got {response.status_code}")
    except Exception as e:
        log_test("Get current user (no token)", False, f"Exception: {str(e)}")
    
    # 3.8: Update profile
    print("\n--- Update Profile ---")
    try:
        new_name = "Updated Test User"
        response = requests.put(
            f"{BASE_URL}/auth/profile",
            headers={"Authorization": f"Bearer {token}"},
            json={"name": new_name},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Update profile", False, f"Status {response.status_code}: {response.text}")
        else:
            user = response.json()
            if user.get('name') == new_name:
                log_test("Update profile", True, f"Name updated to: {new_name}")
            else:
                log_test("Update profile", False, f"Name not updated. Got: {user.get('name')}")
    except Exception as e:
        log_test("Update profile", False, f"Exception: {str(e)}")
    
    # 3.9: Change password with wrong old password
    print("\n--- Change Password (wrong old) ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/change-password",
            headers={"Authorization": f"Bearer {token}"},
            json={"old_password": "wrongold", "new_password": "newpass123"},
            timeout=10
        )
        
        if response.status_code == 400:
            log_test("Change password (wrong old)", True, "Correctly rejected with 400")
        else:
            log_test("Change password (wrong old)", False, f"Expected 400, got {response.status_code}")
    except Exception as e:
        log_test("Change password (wrong old)", False, f"Exception: {str(e)}")
    
    # 3.10: Change password with correct old password
    print("\n--- Change Password (correct) ---")
    new_password = "newpass123456"
    try:
        response = requests.post(
            f"{BASE_URL}/auth/change-password",
            headers={"Authorization": f"Bearer {token}"},
            json={"old_password": test_password, "new_password": new_password},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Change password (correct)", False, f"Status {response.status_code}: {response.text}")
        else:
            log_test("Change password (correct)", True, "Password changed")
    except Exception as e:
        log_test("Change password (correct)", False, f"Exception: {str(e)}")
    
    # 3.11: Login with new password
    print("\n--- Login with New Password ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/login",
            json={"email": test_email, "password": new_password},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Login with new password", False, f"Status {response.status_code}: {response.text}")
        else:
            log_test("Login with new password", True, "Login successful with new password")
            token = response.json()["token"]  # Update token
    except Exception as e:
        log_test("Login with new password", False, f"Exception: {str(e)}")
    
    # 3.12: Change password with short new password (should fail with 422)
    print("\n--- Change Password (short new) ---")
    try:
        response = requests.post(
            f"{BASE_URL}/auth/change-password",
            headers={"Authorization": f"Bearer {token}"},
            json={"old_password": new_password, "new_password": "123"},
            timeout=10
        )
        
        if response.status_code == 422:
            log_test("Change password (short new)", True, "Correctly rejected with 422")
        else:
            log_test("Change password (short new)", False, f"Expected 422, got {response.status_code}")
    except Exception as e:
        log_test("Change password (short new)", False, f"Exception: {str(e)}")
    
    return {"email": test_email, "password": new_password, "token": token}

# ===== Test 4: Subscriptions =====
def test_subscriptions(auth_data, plans):
    """Test subscription purchase and listing"""
    if not auth_data or not plans:
        print("\n=== Skipping Subscriptions Tests (missing auth or plans) ===")
        return
    
    print("\n=== Testing Subscriptions ===")
    token = auth_data["token"]
    
    # 4.1: Purchase without auth (should fail)
    print("\n--- Purchase Without Auth ---")
    try:
        response = requests.post(
            f"{BASE_URL}/subscriptions/purchase",
            json={"plan_id": plans[0]["id"]},
            timeout=10
        )
        
        if response.status_code in [401, 403]:
            log_test("Purchase without auth", True, f"Correctly rejected with {response.status_code}")
        else:
            log_test("Purchase without auth", False, f"Expected 401/403, got {response.status_code}")
    except Exception as e:
        log_test("Purchase without auth", False, f"Exception: {str(e)}")
    
    # 4.2: Purchase with invalid plan_id (should fail with 404)
    print("\n--- Purchase Invalid Plan ---")
    try:
        response = requests.post(
            f"{BASE_URL}/subscriptions/purchase",
            headers={"Authorization": f"Bearer {token}"},
            json={"plan_id": "invalid-plan-id-12345"},
            timeout=10
        )
        
        if response.status_code == 404:
            log_test("Purchase invalid plan", True, "Correctly rejected with 404")
        else:
            log_test("Purchase invalid plan", False, f"Expected 404, got {response.status_code}")
    except Exception as e:
        log_test("Purchase invalid plan", False, f"Exception: {str(e)}")
    
    # 4.3: Purchase valid plan
    print("\n--- Purchase Valid Plan (First) ---")
    first_plan = plans[0]
    try:
        response = requests.post(
            f"{BASE_URL}/subscriptions/purchase",
            headers={"Authorization": f"Bearer {token}"},
            json={"plan_id": first_plan["id"]},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Purchase valid plan", False, f"Status {response.status_code}: {response.text}")
            return
        
        sub = response.json()
        
        # Verify subscription structure
        required_fields = ['id', 'user_id', 'plan_id', 'plan_name', 'plan_price', 
                          'vpn_username', 'vpn_password', 'status', 'started_at', 
                          'expires_at', 'days_left']
        missing = [f for f in required_fields if f not in sub]
        if missing:
            log_test("Subscription structure", False, f"Missing fields: {missing}")
        else:
            log_test("Subscription structure", True, "All required fields present")
        
        # Verify VPN username format
        vpn_user = sub.get('vpn_username', '')
        if vpn_user.startswith('mlv-'):
            log_test("VPN username format", True, f"Username: {vpn_user}")
        else:
            log_test("VPN username format", False, f"Should start with 'mlv-', got: {vpn_user}")
        
        # Verify VPN password length
        vpn_pass = sub.get('vpn_password', '')
        if len(vpn_pass) == 14:
            log_test("VPN password length", True, f"Length: {len(vpn_pass)}")
        else:
            log_test("VPN password length", False, f"Expected 14, got {len(vpn_pass)}")
        
        # Verify days_left > 0
        days_left = sub.get('days_left', 0)
        if days_left > 0:
            log_test("Subscription days_left", True, f"Days left: {days_left}")
        else:
            log_test("Subscription days_left", False, f"Expected > 0, got {days_left}")
        
        # Verify status is active
        if sub.get('status') == 'active':
            log_test("Subscription status", True, "Status: active")
        else:
            log_test("Subscription status", False, f"Expected 'active', got {sub.get('status')}")
        
        # Verify expires_at is in future
        try:
            expires_at = datetime.fromisoformat(sub['expires_at'].replace('Z', '+00:00'))
            now = datetime.now(expires_at.tzinfo)
            if expires_at > now:
                log_test("Subscription expires_at", True, f"Expires: {sub['expires_at']}")
            else:
                log_test("Subscription expires_at", False, "Expiry is not in future")
        except Exception as e:
            log_test("Subscription expires_at", False, f"Invalid date format: {str(e)}")
        
        first_sub = sub
        
    except Exception as e:
        log_test("Purchase valid plan", False, f"Exception: {str(e)}")
        return
    
    # 4.4: Purchase second plan (should have different credentials)
    print("\n--- Purchase Valid Plan (Second) ---")
    second_plan = plans[1] if len(plans) > 1 else plans[0]
    try:
        response = requests.post(
            f"{BASE_URL}/subscriptions/purchase",
            headers={"Authorization": f"Bearer {token}"},
            json={"plan_id": second_plan["id"]},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Purchase second plan", False, f"Status {response.status_code}: {response.text}")
        else:
            second_sub = response.json()
            log_test("Purchase second plan", True, f"Subscription ID: {second_sub['id']}")
            
            # Verify different VPN credentials
            if second_sub['vpn_username'] != first_sub['vpn_username']:
                log_test("Different VPN username", True, f"New: {second_sub['vpn_username']}")
            else:
                log_test("Different VPN username", False, "Credentials should be unique per purchase")
            
            if second_sub['vpn_password'] != first_sub['vpn_password']:
                log_test("Different VPN password", True, "Passwords are different")
            else:
                log_test("Different VPN password", False, "Passwords should be unique per purchase")
    except Exception as e:
        log_test("Purchase second plan", False, f"Exception: {str(e)}")
    
    # 4.5: List all subscriptions
    print("\n--- List All Subscriptions ---")
    try:
        response = requests.get(
            f"{BASE_URL}/subscriptions",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("List subscriptions", False, f"Status {response.status_code}: {response.text}")
        else:
            subs = response.json()
            if not isinstance(subs, list):
                log_test("List subscriptions", False, f"Expected array, got {type(subs)}")
            elif len(subs) >= 2:
                log_test("List subscriptions", True, f"Found {len(subs)} subscriptions")
                
                # Verify sorted by started_at desc (most recent first)
                if len(subs) >= 2:
                    first_date = datetime.fromisoformat(subs[0]['started_at'].replace('Z', '+00:00'))
                    second_date = datetime.fromisoformat(subs[1]['started_at'].replace('Z', '+00:00'))
                    if first_date >= second_date:
                        log_test("Subscriptions sorted", True, "Sorted by started_at desc")
                    else:
                        log_test("Subscriptions sorted", False, "Should be sorted by started_at desc")
            else:
                log_test("List subscriptions", False, f"Expected at least 2, got {len(subs)}")
    except Exception as e:
        log_test("List subscriptions", False, f"Exception: {str(e)}")
    
    # 4.6: Get active subscription
    print("\n--- Get Active Subscription ---")
    try:
        response = requests.get(
            f"{BASE_URL}/subscriptions/active",
            headers={"Authorization": f"Bearer {token}"},
            timeout=10
        )
        
        if response.status_code != 200:
            log_test("Get active subscription", False, f"Status {response.status_code}: {response.text}")
        else:
            active_sub = response.json()
            if active_sub is None:
                log_test("Get active subscription", False, "Expected active subscription, got null")
            elif isinstance(active_sub, dict):
                if active_sub.get('status') == 'active':
                    log_test("Get active subscription", True, f"Active sub: {active_sub['id']}")
                else:
                    log_test("Get active subscription", False, f"Status should be 'active', got {active_sub.get('status')}")
            else:
                log_test("Get active subscription", False, f"Unexpected response type: {type(active_sub)}")
    except Exception as e:
        log_test("Get active subscription", False, f"Exception: {str(e)}")

# ===== Main Test Runner =====
def main():
    print("=" * 60)
    print("MicrolinkVPN Backend API Tests")
    print("=" * 60)
    print(f"Backend URL: {BASE_URL}")
    print(f"Test started at: {datetime.now().isoformat()}")
    
    # Run all tests
    test_health_check()
    plans = test_plans()
    auth_data = test_auth_flow()
    test_subscriptions(auth_data, plans)
    
    # Print summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    print(f"✅ Passed: {len(test_results['passed'])}")
    print(f"❌ Failed: {len(test_results['failed'])}")
    print(f"⚠️  Warnings: {len(test_results['warnings'])}")
    
    if test_results['failed']:
        print("\nFailed Tests:")
        for test in test_results['failed']:
            print(f"  - {test}")
    
    if test_results['warnings']:
        print("\nWarnings:")
        for warning in test_results['warnings']:
            print(f"  - {warning}")
    
    print("\n" + "=" * 60)
    
    # Exit with appropriate code
    sys.exit(0 if len(test_results['failed']) == 0 else 1)

if __name__ == "__main__":
    main()
