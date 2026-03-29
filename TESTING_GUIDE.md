# Travel Companion - Testing Guide

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB running (or access to MongoDB Atlas)
- Ports 8000 (backend) and 3000 (frontend) available

### Step 1: Start the Backend
```bash
cd /Users/kavyakumarthakur/Desktop/travel_companion-main
npm run dev
```
✅ Backend will start on `http://localhost:8000`

### Step 2: Start the Frontend (in a new terminal)
```bash
cd /Users/kavyakumarthakur/Desktop/travel_companion-main
npm start
```
✅ Frontend will start on `http://localhost:3000`

---

## 📋 Testing Checklist

### 1. Authentication Tests

#### Test: User Registration
1. Navigate to `http://localhost:3000/register`
2. Fill form:
   - Username: `testuser123`
   - Email: `test@example.com`
   - Password: `TestPass123`
3. Click "Register"
4. ✅ Expected: Success notification or redirect to login
5. ✅ Verify: User can then login with these credentials

#### Test: User Login
1. Navigate to `http://localhost:3000`
2. Fill form:
   - Username: `testuser123`
   - Password: `TestPass123`
3. Click "Login"
4. ✅ Expected: Redirect to home page
5. ✅ Verify: User info visible in navbar/profile

---

### 2. Trip Creation Tests

#### Test: Create a New Trip
1. After login, click "Create Trip" button
2. Fill form with:
   - Trip Title: "Paris Weekend Getaway"
   - City: "Paris"
   - Country: "France"
   - Start Date: Select future date (e.g., 2026-06-15)
   - End Date: Select date after start (e.g., 2026-06-18)
   - Description: "3-day exploration of Paris museums and cafes"
3. Click "Create Trip"
4. ✅ Expected: Redirect to trip details page
5. ✅ Verify: Trip title and info displayed correctly
6. ✅ Verify: Trip appears in Trip Planner

#### Test: Create Trip with Validation
1. Try to create trip without filling required fields
2. ✅ Expected: Error message explaining which fields are missing
3. Try with invalid date range (end before start)
4. ✅ Expected: Form validation prevents submission

---

### 3. Trip Discovery & Browsing Tests

#### Test: View Trip Planner
1. Login and navigate to "Trip Planner" or click "Create Trip" then back
2. ✅ Expected: See grid of all available trips
3. ✅ Verify: Each trip shows:
   - Title
   - Destination (city, country)
   - Date range
   - Member count / max capacity
   - Trip status (open/full)

#### Test: Filter Trips
1. On Trip Planner, use the search box
2. Type "Paris" or destination name
3. ✅ Expected: List filters in real-time
4. ✅ Verify: Only matching trips shown
5. Clear filter and verify all trips return

#### Test: Sort Statistics
1. On Trip Planner, check statistics
2. ✅ Expected: Shows number of open trips, full trips, total trips
3. Create another trip and refresh
4. ✅ Expected: Numbers update correctly

---

### 4. Trip Details & Actions Tests

#### Test: View Trip Details
1. Click on any trip card in Trip Planner
2. ✅ Expected: Full trip page loads with:
   - Trip title and destination
   - Full date range
   - Trip status and member count
   - Complete description
   - Itinerary section
3. ✅ Verify: All information displays correctly

#### Test: Join a Trip
1. View a trip you're NOT a member of (status: open)
2. Click "Join Trip" button
3. ✅ Expected: Button changes to "Leave Trip"
4. ✅ Verify: Member count increases by 1
5. ✅ Verify: You appear in trip members list

#### Test: Leave a Trip
1. View a trip you're a member of (not the creator)
2. Click "Leave Trip" button
3. ✅ Expected: Button changes to "Join Trip"
4. ✅ Verify: Member count decreases
5. ✅ Verify: You no longer in members list

#### Test: Trip Full Status
1. View a trip with full capacity
2. ✅ Expected: See "Trip Full" button (disabled)
3. ✅ Expected: Can't join (button disabled)
4. Wait for someone to leave (or join with another account)
5. ✅ Expected: Status changes to "open"

#### Test: Edit Itinerary (as trip owner)
1. View your own trip (you created it)
2. Click "Edit Itinerary" button
3. ✅ Expected: Redirected to Itinerary page with edit mode
4. (See Itinerary tests below)

---

### 5. Itinerary Management Tests

#### Test: View Itinerary
1. Navigate to any trip
2. Scroll to "Itinerary" section
3. ✅ Expected: See list of daily activities
4. ✅ Expected: Each item shows "Day X: Activity description"

#### Test: Add Activity to Itinerary
1. On Trip Planner, click a trip you created
2. Scroll to Itinerary section
3. In the edit form, type: "Visit Eiffel Tower and take photos"
4. Click "Add" button
5. ✅ Expected: New activity appears in list
6. ✅ Expected: Activity shows correct day number

#### Test: Remove Activity
1. On Itinerary page, click "Edit Activities" button
2. ✅ Expected: "Remove" buttons appear on each activity
3. Click "Remove" on one activity
4. ✅ Expected: Activity is deleted from list
5. ✅ Expected: Persists after page refresh

#### Test: Multiple Activities
1. Add 3-4 activities to Itinerary
2. ✅ Expected: All display with sequential day numbers
3. Remove middle activity
4. ✅ Expected: Remaining activities keep their day numbers
5. ✅ Expected: Changes persist

---

### 6. Destination Exploration Tests

#### Test: Browse Destinations
1. Navigate to "Explore Destinations"
2. ✅ Expected: See all available destinations in grid
3. ✅ Each card shows: name, country, description

#### Test: Search Destinations
1. On Explore page, type "Nepal" in search
2. Press Enter or click Search
3. ✅ Expected: List filters to show only Nepal destinations
4. Search for "Goa"
5. ✅ Expected: Shows Goa and related trips

#### Test: View Destination-Related Trips
1. On Explore page after search
2. Scroll to "Related Trips" section
3. ✅ Expected: See trips for that destination
4. Click trip card
5. ✅ Expected: Redirected to trip details

#### Test: No Results Handling
1. Search for non-existent destination: "Atlantis"
2. ✅ Expected: Message "No destinations found"
3. Try again with empty search
4. ✅ Expected: All destinations show

---

### 7. Dashboard Tests

#### Test: View Dashboard
1. After login, click "Dashboard"
2. ✅ Expected: See three stat cards:
   - Number of trips
   - Number of destinations
   - Number of expenses
3. ✅ Some content in stat cards should be > 0

#### Test: Dashboard Lists
1. On Dashboard
2. ✅ Expected: "Recent Trips" section with trip list
3. ✅ Expected: "Popular Destinations" section
4. ✅ Expected: "Expenses Overview" section (if expenses exist)
5. Create a new trip
6. Return to Dashboard
7. ✅ Expected: Counts update, trip appears in recent list

---

### 8. Profile Tests

#### Test: View Profile
1. After login, click profile icon or navigate to /profile
2. ✅ Expected: See your user information
3. ✅ Expected: See "Member Since" date

#### Test: Upload Profile Photo
1. On Profile page, click on photo area or "Edit" button
2. Select an image file from your computer
3. ✅ Expected: Preview appears
4. Click "Save" or confirm
5. ✅ Expected: Photo uploads and displays
6. ✅ Expected: Persists after page refresh

---

### 9. Search & Filter Tests

#### Test: Trip Search from Home
1. On Home page, enter destination in search box
2. Click Search or hit Enter
3. ✅ Expected: Search is performed
4. Redirects or filters appropriately

#### Test: Real-time Filtering
1. On Trip Planner, start typing in search box
2. ✅ Expected: Results filter immediately as you type
3. Delete characters
4. ✅ Expected: List expands/contracts

#### Test: Search Persistence
1. Search for a destination on Explore page
2. Share URL with someone (or reload)
3. ✅ Expected: Search is preserved in URL parameters
4. Page shows same results

---

### 10. API Response Verification Tests

#### Test: Destinations API
Terminal command:
```bash
curl http://localhost:8000/api/destinations/ | jq .
```
✅ Expected: Array of destination objects with id, name, country, description

#### Test: Trips API
Terminal command:
```bash
curl http://localhost:8000/api/trips/trips/ | jq .
```
✅ Expected: Array of trip objects with all fields properly formatted

#### Test: Trip Details API
Terminal command (replace ID):
```bash
curl http://localhost:8000/api/trips/TRIP_ID/ | jq .
```
✅ Expected: Single trip object with complete information

---

## 🎯 Performance Testing

### Test: Page Load Times
- Home page: Should load in < 2 seconds
- Dashboard: Should load in < 3 seconds
- Trip Planner: Should load in < 2 seconds
- Trip Details: Should load in < 1 second

### Test: Multiple Trips
1. Backend should handle loading pages with 100+ trips efficiently
2. Search and filtering should remain responsive

---

## 🐛 Bug Report Template

If you find issues, document them as:

```
**Bug**: [Short description]
**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior**: [What should happen]
**Actual Behavior**: [What actually happens]
**Browser**: [Chrome/Safari/Firefox]
**Screenshots**: [Attach if applicable]
```

---

## ✅ Sign-Off Checklist

After completing all tests, verify:

- [ ] All pages load without errors
- [ ] All forms submit successfully
- [ ] All API endpoints respond correctly
- [ ] Trip creation works end-to-end
- [ ] Trip discovery and filtering works
- [ ] Itinerary management works
- [ ] User profile works
- [ ] Dashboard shows correct data
- [ ] Search functionality works
- [ ] No console errors or warnings

---

## 🔗 Quick Links

- **Frontend**: `http://localhost:3000`
- **Backend**: `http://localhost:8000`
- **Health Check**: `http://localhost:8000/health`
- **API Base**: `http://localhost:8000/api/`

---

**Test Date**: _______________
**Tester Name**: _______________
**Status**: ✅ All Tests Passed / ⚠️ Issues Found

