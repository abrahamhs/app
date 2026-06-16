#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: "Reconstruir microlinkvpn.com con look moderno + backend (autenticación JWT, panel de usuario, gestión de credenciales VPN, compra simulada de planes)"

backend:
  - task: "Auth: register, login, me, profile update, change password"
    implemented: true
    working: true
    file: "backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "JWT-based auth with bcrypt password hashing. Endpoints: POST /api/auth/register, POST /api/auth/login, GET /api/auth/me, PUT /api/auth/profile, POST /api/auth/change-password"
        - working: true
          agent: "testing"
          comment: "✅ ALL AUTH TESTS PASSED (13/13). Register: creates user with token, validates email uniqueness (400), enforces password length >= 6 (422). Login: authenticates correctly, rejects wrong password (401). GET /auth/me: returns user with Bearer token, rejects without token (401). PUT /auth/profile: updates name successfully. POST /auth/change-password: validates old password (400 on wrong), enforces new password length >= 6 (422), allows login with new password. All endpoints working correctly."

  - task: "Plans: list seeded plans"
    implemented: true
    working: true
    file: "backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "7 plans auto-seeded on startup (3 prepaid, 3 recharge, 1 membership). GET /api/plans"
        - working: true
          agent: "testing"
          comment: "✅ ALL PLANS TESTS PASSED (4/4). GET /api/plans returns exactly 7 plans with correct distribution: 3 prepaid, 3 recharge, 1 membership. All required fields present (id, slug, name, price, period, description, features, category, duration_days, data_limit_mb). Features are arrays. Plan structure validated."

  - task: "Subscriptions: purchase, list mine, get active"
    implemented: true
    working: true
    file: "backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Purchase generates VPN credentials (mlv-xxx user + 14 char pwd), creates subscription with expiry based on plan duration_days. GET /api/subscriptions, /api/subscriptions/active"
        - working: true
          agent: "testing"
          comment: "✅ ALL SUBSCRIPTION TESTS PASSED (14/14). POST /api/subscriptions/purchase: requires authentication (401 without token), validates plan_id (404 for invalid), generates unique VPN credentials per purchase (username starts with 'mlv-', password is 14 chars), returns active subscription with days_left > 0, status='active', expires_at in future. GET /api/subscriptions: returns array sorted by started_at desc. GET /api/subscriptions/active: returns most recently expiring active subscription. All endpoints working correctly."

frontend:
  - task: "Landing page modernized clone of microlinkvpn.com"
    implemented: true
    working: true
    file: "frontend/src/components/*"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: true
          agent: "main"
          comment: "Verified visually via screenshot tool"

  - task: "Auth modal + dashboard + pricing integration with backend"
    implemented: true
    working: "NA"
    file: "frontend/src/pages/Dashboard.jsx, frontend/src/context/AuthContext.jsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
        - working: "NA"
          agent: "main"
          comment: "Not testing frontend until user confirms"

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 2
  run_ui: false

test_plan:
  current_focus: []
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
    - agent: "main"
      message: "Backend ready with JWT auth, plans seeded at startup, subscription with VPN credential generation. Please test all endpoints including auth flows, plan listing, and full purchase flow. Use Bearer token in Authorization header for protected routes."
    - agent: "testing"
      message: "✅ BACKEND TESTING COMPLETE - ALL TESTS PASSED (31/31). Tested health check, plans listing (7 plans with correct categories), complete auth flow (register, login, me, profile update, password change with all validations), and subscriptions (purchase with VPN credential generation, list, get active). All endpoints working correctly with proper authentication, validation, and error handling. Backend logs show no errors. Backend is production-ready."
