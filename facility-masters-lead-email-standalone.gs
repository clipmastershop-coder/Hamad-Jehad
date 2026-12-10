/**
 * Facility Masters – instant lead email
 * Standalone script for the sender account: script.google.com > New project. Run setup() once.
 * The sender account needs view access to the lead sheet.
 * Checks the sheet every minute and emails each new lead once.
 */

const RECIPIENTS = 'Kontakt@facility-masters.de, jobboostj@gmail.com, Jehadh1994@gmail.com, M.e.g.t_2010@hotmail.com';
const TZ = 'Europe/Berlin';

// WhatsApp via CallMeBot: put the APIKEY from the bot here. Empty = WhatsApp off.
const WA_PHONE = '+46734939869';
const WA_APIKEY = '';
const SHEET_IDS = [
  '1j4B4jPsTpewHI3DoYc0vC6LwHwpgRLdS5dkhQaPp4m4', // old sheet (MASTERS)
  '1wdPiLQOt9aI-W-Q7yT8pOmRy6jhsSvFZEchqBkSUT6s'  // new sheet (facilityyyy)
];

// setup(): marks every lead already in the sheet as handled (never emailed),
// removes any old trigger of this project, and starts the 1-minute check.
function setup() {
  const props = PropertiesService.getScriptProperties();
  const sent = getSent_();
  SHEET_IDS.forEach(sheetId => {
    const rows = SpreadsheetApp.openById(sheetId).getSheets()[0]
      .getDataRange().getDisplayValues();
    const iId = rows[0].map(x => String(x).trim()).indexOf('id');
    for (let n = 1; n < rows.length; n++) {
      const id = String(rows[n][iId] || '').trim();
      if (id) sent.add(id);
    }
  });
  props.setProperty('sent_ids', JSON.stringify([...sent]));
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'checkNewLeads')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('checkNewLeads').timeBased().everyMinutes(1).create();
}

function getSent_() {
  const raw = PropertiesService.getScriptProperties().getProperty('sent_ids');
  return new Set(raw ? JSON.parse(raw) : []);
}

function checkNewLeads() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const props = PropertiesService.getScriptProperties();
    const sent = getSent_();
    SHEET_IDS.forEach(sheetId => checkSheet_(sheetId, sent, props));
  } finally {
    lock.releaseLock();
  }
}

function checkSheet_(sheetId, sent, props) {
    const rows = SpreadsheetApp.openById(sheetId).getSheets()[0]
      .getDataRange().getDisplayValues();
    if (rows.length < 2) return;
    const h = rows[0].map(s => String(s).trim());
    const col = name => h.indexOf(name);
    const findCol = words => h.findIndex(x => words.some(w => x.toLowerCase().includes(w)));

    const iId = col('id'), iTime = col('created_time');
    const iName = col('vollständiger_name'), iMail = col('e-mail-adresse');
    const iPhone = col('telefonnummer'), iZip = col('postleitzahl');
    const iSvc = findCol(['welche_arbeiten']);
    const iMsg = findCol(['nachricht', 'message', 'details', 'beschreib']);

    const get = (r, i) => (i >= 0 && r[i] != null ? String(r[i]).trim() : '');

    for (let n = 1; n < rows.length; n++) {
      const r = rows[n];
      const id = get(r, iId);
      if (!id || sent.has(id)) continue;
      if (r.join(' ').toLowerCase().includes('test lead')) continue;

      const name = get(r, iName);
      const phone = get(r, iPhone).replace(/^p:/, '');
      const email = get(r, iMail);
      const service = get(r, iSvc).replace(/_/g, ' ');
      const zip = get(r, iZip).replace(/^z:/, '');
      const details = get(r, iMsg);
      let received = '';
      const t = get(r, iTime);
      if (t) {
        const d = new Date(t);
        received = isNaN(d) ? t : Utilities.formatDate(d, TZ, 'yyyy-MM-dd, HH:mm');
      }

      const lines = [
        ['Name', name], ['Phone', phone], ['Email', email], ['Service', service],
        ['Location / ZIP', zip], ['Details', details], ['Received', received]
      ].filter(([, v]) => v).map(([k, v]) => '- ' + k + ': ' + v);

      const subject = 'New Lead – Facility Masters | ' + service + ' | ' + name;
      const body =
        'Hello Facility Masters team,\n\n' +
        'A new lead has just come in from our Meta campaign.\n\n' +
        lines.join('\n') + '\n\n' +
        'Please contact the customer as soon as possible. A fast response, ideally within one hour, greatly improves the chance of winning the job.\n\n' +
        'Best regards,\nMiza Media';

      GmailApp.sendEmail(RECIPIENTS, subject, body, { name: 'MIZA MEDIA' });
      sendWhatsApp_('New Lead – Facility Masters\n\n' + lines.join('\n'));
      sent.add(id);
      props.setProperty('sent_ids', JSON.stringify([...sent]));
    }
}

function sendWhatsApp_(text) {
  if (!WA_APIKEY) return;
  try {
    const url = 'https://api.callmebot.com/whatsapp.php'
      + '?phone=' + encodeURIComponent(WA_PHONE)
      + '&text=' + encodeURIComponent(text)
      + '&apikey=' + encodeURIComponent(WA_APIKEY);
    UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  } catch (e) {
    console.log('WhatsApp failed: ' + e);
  }
}
