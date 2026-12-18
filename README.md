### R1: Buy and Sell Crops
* **Easy Crop Listing:** Farmers can list their crops by typing or speaking in under 1 minute.
* **Smart Search:** Buyers can search crops by name and how far away the farm is.
* **Bidding & Offers:** Buyers make price offers, and farmers can accept or reject them.
* **Order Tracking:** Orders move step-by-step: Pending -> Accepted -> Picked Up -> Delivered -> Paid.
* **Test Payment:** Simple test payment with a digital receipt.

### R2: Fair Prices & Forecasts
* **Live Government Rates:** Fetch live Mandi prices from `data.gov.in` for the 5 nearest markets.
* **High Demand Areas:** Highlight markets that pay the highest prices.
* **Low Price Warning:** Warn farmers if a buyer offers a price below market rate.
* **7-Day Price Forecast:** Predict crop prices for the next 7 days and show the MAPE accuracy score.

### R3: Trust & Safety
* **Buyer Check:** Verify buyers using mobile OTP and GSTIN/Trade License upload.
* **Ratings:** Farmers and buyers rate each other. Flag any buyer below 3 stars.
* **Crop Photo Quality Check:** An image model that checks crop photos and grades them as Grade A or Grade B with at least 80% accuracy.
* **Dispute Form:** Users can report problems with photos for admin review.

### R4: Security & Roles
* **User Roles:** Separate accounts for Farmer, Buyer, and Admin. Block wrong access with HTTP 403 error.
* **Spam Protection:** Limit repeated fast requests with HTTP 429 error.
* **Password Safety:** Hash passwords using bcrypt and hide all secret keys in a `.env` file.
* **Audit Log:** Keep a database log of who did what, when, and from what IP address.

### R5: Languages & Voice
* **3 Languages:** Fully works in Telugu, Hindi, and English.
* **Voice Alerts:** Read important alerts out loud using Text-to-Speech.
* **Farmer Walkthrough:** A simple 5-step guide showing new farmers how to use the app.

---

## 2. Technical Quality Rules (NFRs)
* **Mobile Friendly:** Works smoothly on small mobile screens (360px wide).
* **Fast Search:** All searches and prices load in less than 2 seconds.
* **Automated Tests:** Code tested with pytest with at least 60% test coverage.
* **Easy Run:** Starts with a single command.

---


## 3. Team Responsibilities
* **Member 1 (Frontend):** Mobile UI, Telugu/Hindi/English toggle, voice listing, and voice reader.
* **Member 2 (Backend & Database):** Flask server, database tables, order steps, and audit logs.
* **Member 3 (Data & ML):** Government Mandi API, 7-day price prediction, and crop photo grading.
* **Member 4 (Security & Testing):** Passwords, rate limits, OTP verification, and automated tests.


---

<img width="475" height="1600" alt="WhatsApp Image 2026-12-18 at 9 51 34 PM" src="https://github.com/user-attachments/assets/42a12ef4-f4a6-45e7-9506-a6930a963f9f" />

                       

