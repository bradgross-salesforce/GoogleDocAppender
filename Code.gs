/**
 * Doc Appender — Google Apps Script Editor Add-on
 *
 * Appends the current document's full content (with formatting) into a
 * user-selected destination document from a managed list. Destinations are
 * stored per-user via UserProperties so the same list is available in every
 * Google Doc the user opens.
 */

var DESTINATIONS_KEY = 'destinations';

/**
 * Adds the "Doc Appender" menu to the document when it is opened.
 *
 * @param {Object} e - The event object provided by Apps Script.
 */
function onOpen(e) {
  DocumentApp.getUi()
    .createMenu('Doc Appender')
    .addItem('Append to Destination', 'showAppendPicker')
    .addSeparator()
    .addItem('Manage Destinations', 'showSettingsModal')
    .addToUi();
}

/**
 * Opens the Manage Destinations modal (Settings.html).
 */
function showSettingsModal() {
  var htmlOutput = HtmlService
    .createHtmlOutputFromFile('Settings')
    .setWidth(620)
    .setHeight(520)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  DocumentApp.getUi().showModalDialog(htmlOutput, 'Manage Destinations');
}

/**
 * Routes the append action based on the number of saved destinations.
 * - Zero destinations: opens the Settings modal.
 * - One destination: appends directly without a picker.
 * - Multiple destinations: opens the AppendPicker modal.
 */
function showAppendPicker() {
  var destinations = getDestinations();

  if (destinations.length === 0) {
    showSettingsModal();
    return;
  }

  if (destinations.length === 1) {
    appendToDestination(destinations[0].docId, destinations[0].nickname);
    return;
  }

  var htmlOutput = HtmlService
    .createHtmlOutputFromFile('AppendPicker')
    .setWidth(480)
    .setHeight(400)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  DocumentApp.getUi().showModalDialog(htmlOutput, 'Append to Destination');
}

/**
 * Fetches the document ID and name from a raw Google Doc URL or bare document ID.
 *
 * @param {string} rawUrl - A Google Doc share/edit URL or a bare document ID.
 * @return {{docId: string, docName: string}} Resolved document metadata.
 * @throws {Error} If the URL cannot be parsed or the document cannot be opened.
 */
function fetchDocumentInfo(rawUrl) {
  var docId = extractDocId(rawUrl.trim());
  if (!docId) {
    throw new Error('Could not parse a document ID from: ' + rawUrl);
  }

  try {
    var doc = DocumentApp.openById(docId);
    return { docId: docId, docName: doc.getName() };
  } catch (err) {
    throw new Error('Could not open document. Check the URL and make sure you have access. (' + err.message + ')');
  }
}

/**
 * Returns the saved destinations array for the current user.
 *
 * @return {Array<{docId: string, docName: string, nickname: string}>} Saved destinations.
 */
function getDestinations() {
  var raw = PropertiesService.getUserProperties().getProperty(DESTINATIONS_KEY);
  if (!raw) {
    return [];
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

/**
 * Persists the full destinations array to UserProperties for the current user.
 *
 * @param {Array<{docId: string, docName: string, nickname: string}>} destinationsArray - The updated list.
 */
function saveDestinations(destinationsArray) {
  PropertiesService.getUserProperties().setProperty(
    DESTINATIONS_KEY,
    JSON.stringify(destinationsArray)
  );
}

/**
 * Returns the raw JSON string of the destinations array for export/sharing.
 *
 * @return {string} JSON representation of the destinations array.
 */
function exportDestinationsJson() {
  return PropertiesService.getUserProperties().getProperty(DESTINATIONS_KEY) || '[]';
}

/**
 * Appends the current document's content to the specified destination document.
 * Inserts a separator and attribution block before the copied content.
 *
 * @param {string} docId - The destination document ID.
 * @param {string} nickname - The destination nickname shown in the success toast.
 */
function appendToDestination(docId, nickname) {
  var sourceDoc = DocumentApp.getActiveDocument();
  var destinationDoc;

  try {
    destinationDoc = DocumentApp.openById(docId);
  } catch (err) {
    throw new Error('Could not open destination document "' + nickname + '". Check that you still have access. (' + err.message + ')');
  }

  var sourceBody = sourceDoc.getBody();
  var destinationBody = destinationDoc.getBody();

  appendSeparator(destinationBody);
  appendAttribution(destinationBody, nickname);
  copySourceContent(sourceBody, destinationBody);

  destinationDoc.saveAndClose();
  DocumentApp.getUi().alert('Appended to: ' + nickname);
}

// ─── Private helpers ──────────────────────────────────────────────────────────

/**
 * Extracts a Google Doc document ID from a URL or returns the input if it
 * already looks like a bare document ID.
 *
 * @param {string} input - A URL or document ID string.
 * @return {string|null} The document ID, or null if extraction fails.
 */
function extractDocId(input) {
  var urlMatch = input.match(/\/d\/([a-zA-Z0-9_-]{25,})/);
  if (urlMatch) {
    return urlMatch[1];
  }
  if (/^[a-zA-Z0-9_-]{25,}$/.test(input)) {
    return input;
  }
  return null;
}

/**
 * Appends a horizontal rule paragraph as a visual separator.
 *
 * @param {GoogleAppsScript.Document.Body} body - The destination document body.
 */
function appendSeparator(body) {
  var separator = body.appendParagraph('');
  separator.appendHorizontalRule();
}

/**
 * Appends a styled attribution paragraph showing who appended and when.
 *
 * @param {GoogleAppsScript.Document.Body} body - The destination document body.
 * @param {string} sourceNickname - The source document nickname (unused in text but available for extension).
 */
function appendAttribution(body, sourceNickname) {
  var userEmail = Session.getActiveUser().getEmail();
  var timestamp = new Date().toUTCString();
  var attributionText = 'Appended by: ' + userEmail + ' \u2014 ' + timestamp;

  var attributionParagraph = body.appendParagraph(attributionText);
  var textElement = attributionParagraph.editAsText();
  textElement.setForegroundColor('#888888');
  textElement.setItalic(true);
  textElement.setFontSize(10);
}

/**
 * Copies each element from the source document body to the destination body,
 * preserving formatting via element.copy().
 *
 * @param {GoogleAppsScript.Document.Body} sourceBody - The body to copy from.
 * @param {GoogleAppsScript.Document.Body} destinationBody - The body to copy into.
 */
function copySourceContent(sourceBody, destinationBody) {
  var elementCount = sourceBody.getNumChildren();

  for (var i = 0; i < elementCount; i++) {
    var element = sourceBody.getChild(i);
    var elementType = element.getType();

    if (elementType === DocumentApp.ElementType.PARAGRAPH) {
      destinationBody.appendParagraph(element.asParagraph().copy());
    } else if (elementType === DocumentApp.ElementType.TABLE) {
      destinationBody.appendTable(element.asTable().copy());
    } else if (elementType === DocumentApp.ElementType.LIST_ITEM) {
      destinationBody.appendListItem(element.asListItem().copy());
    }
  }
}
