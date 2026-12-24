function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);

    const data = JSON.parse(e.postData.contents);

    // Optional shared-secret verification
    const expectedKey = PropertiesService
      .getScriptProperties()
      .getProperty("API_SECRET");

    if (expectedKey && data.apiKey !== expectedKey) {
      throw new Error("Unauthorized request");
    }

    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();

    if (!name || !/^[0-9+\-\s()]{8,18}$/.test(phone)) {
      throw new Error("Invalid name or mobile number");
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet()
      .getSheetByName("Sheet1");

    if (!sheet) {
      throw new Error("Sheet1 not found");
    }

    sheet.appendRow([
      new Date(),
      name,
      phone,
      String(data.email || ""),
      String(data.configuration || ""),
      String(data.budget || ""),
      "Hero Homes",
      "Website"
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        message: "Enquiry received"
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
