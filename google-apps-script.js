// ===================================================================================
//
//              GOOGLE APPS SCRIPT - STRIPE PLAN & PORTAL HANDLER
//
// ===================================================================================
//
//  INSTRUCTIONS FOR DEPLOYMENT:
//
// 1. Open your "stripepayments" Google Sheet:
//    https://docs.google.com/spreadsheets/d/13qKGVtkC1Iiqn3ZFtW_h3uLTku7lfueUx93NeOB7N9I/edit
//
// 2. In the menu, go to Extensions > Apps Script.
//
// 3. Delete any existing code in the editor and PASTE THIS ENTIRE SCRIPT.
//
// 4. Implement the 'handlePortalRequest' function below, which will require adding
//    the Stripe API library and securely storing your Stripe secret key in
//    Script Properties.
//
// 5. Click the "Save project" icon (the floppy disk).
//
// 6. CRITICAL: Click "Deploy" > "New deployment".
//
// 7. Click the gear icon > "Web app".
//
// 8. Use these settings:
//    - Description: "Stripe Plan and Portal Handler"
//    - Execute as: "Me" (your Google account)
//    - Who has access: "Anyone" (Required for your app to call the URL)
//
// 9. Click "Deploy". Authorize access if prompted.
//
// 10. IMPORTANT: Copy the NEW "Web app URL". The old one will not work.
//
// 11. Go back to your application code and update the URL in:
//     - `services/firestoreService.ts`
//     - `components/modals/ManageSubscriptionModal.tsx`
//
// ===================================================================================

const SHEET_ID = "13qKGVtkC1Iiqn3ZFtW_h3uLTku7lfueUx93NeOB7N9I";
const SHEET_NAME = "stripepayments";

/**
 * Creates a JSON response for the web app.
 * @param {object} data - The data object to stringify.
 * @returns {ContentService.TextOutput} A JSON object.
 */
function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Fetches the plan and expiration date for a given email from the Google Sheet.
 * @param {string} userEmail - The email to look up.
 * @returns {ContentService.TextOutput} A JSON object with the user's plan and expiration date.
 */
function handleCheckPlan(userEmail) {
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    const data = sheet.getRange("A:H").getValues(); // Extend to column H for notes
    
    // Find the row index where column B (email) matches, case-insensitively
    const userRowIndex = data.findIndex(row => row[1] && row[1].toLowerCase() === userEmail.toLowerCase());
    
    let plan = "free";
    let expires = null;

    if (userRowIndex !== -1) {
      const userRow = data[userRowIndex];
      // Get plan from column F, or default to "free"
      plan = userRow[5] || 'free';
      
      // Check for expiration date in column H (index 7)
      const note = userRow[7];
      if (note && note.toString().includes("Expires:")) {
        const expirationString = note.toString().split("Expires: ")[1].trim();
        const expirationDate = new Date(expirationString);
        // Check if the date is valid before assigning
        if (!isNaN(expirationDate.getTime())) {
          expires = expirationDate.toISOString();
        }
      }
    }
    
    return createJsonResponse({ plan: plan, expires: expires });
  } catch (error) {
    return createJsonResponse({ error: error.message });
  }
}

/**
 * Creates and returns a Stripe Customer Portal session URL.
 * NOTE: This is a placeholder. You need to implement the actual Stripe API call.
 * @param {string} userEmail - The email of the user.
 * @returns {ContentService.TextOutput} A JSON object with the portal URL.
 */
function handlePortalRequest(userEmail) {
  // 1. Find the customer ID from your Google Sheet (e.g., in column C)
  // 2. Use UrlFetchApp and the Stripe API to create a portal session:
  //    https://stripe.com/docs/api/customer_portals/create
  // 3. Securely store your Stripe API key in Script Properties.
  // This function is a placeholder and assumes the logic is implemented.
  
  // Example (replace with real implementation):
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  const data = sheet.getRange("A:C").getValues();
  const userRow = data.find(row => row[1] && row[1].toLowerCase() === userEmail.toLowerCase());
  const customerId = userRow ? userRow[2] : null;

  if (customerId) {
    // In a real app, you would make an API call to Stripe here.
    // This is a mock URL for demonstration.
    return createJsonResponse({ url: "https://billing.stripe.com/p/session/test_..." });
  } else {
    return createJsonResponse({ error: "Stripe customer not found." });
  }
}


/**
 * Handles GET requests to the web app.
 * @param {object} e - The event parameter containing request details.
 * @returns {ContentService.TextOutput} - A JSON response.
 */
function doGet(e) {
  const action = e.parameter.action;
  const userEmail = e.parameter.email;

  if (!action) {
    return createJsonResponse({ error: "Missing action parameter" });
  }
  if (!userEmail) {
    return createJsonResponse({ error: "Missing email parameter" });
  }

  try {
    if (action === 'check') {
      return handleCheckPlan(userEmail);
    } else if (action === 'portal') {
      return handlePortalRequest(userEmail);
    } else {
      return createJsonResponse({ error: "Invalid action" });
    }
  } catch (error) {
    return createJsonResponse({ error: error.message });
  }
}