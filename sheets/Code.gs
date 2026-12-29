// Bind this script to a private Google Sheet. No guest data belongs in Git.
const columns = ['Nama', 'Bahasa', 'Kuota', 'Aktif', 'Kode', 'Link']
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Undangan').addItem('Siapkan daftar dan link', 'setupGuests').addItem('Siapkan kolom rekening', 'setupAccounts').addToUi()
}
function setupGuests() {
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = book.getSheetByName('Tamu') || book.insertSheet('Tamu')
    if (!sheet.getLastRow()) {
      sheet.appendRow(columns)
      sheet.setFrozenRows(1)
      sheet.getRange('A1:F1').setBackground('#641c28').setFontColor('white').setFontWeight('bold')
      sheet.setColumnWidth(1,260)
      sheet.setColumnWidth(6,450)
    }
    const rows = sheet.getDataRange().getValues()
    if (rows[0].slice(0,6).join('|') !== columns.join('|')) throw Error('Periksa header tab Tamu.')
    const props = PropertiesService.getScriptProperties()
    props.setProperty('BOOK_ID',book.getId())
    if (!props.getProperty('GUEST_SCRIPT_SECRET')) props.setProperty('GUEST_SCRIPT_SECRET',Utilities.getUuid()+Utilities.getUuid())
    const used = new Set()
    const result = rows.slice(1).map(([name,lang,quota,active,code],i) => {
      if (!name && !code) return ['','']
      const key = code || 'g_' + Utilities.getUuid().replace(/-/g,'')
      if (used.has(key) || !/^g_[a-f0-9]{32}$/.test(key)) throw Error('Kode ganda atau salah di baris '+(i+2))
      used.add(key)
      return [key, 'https://adwpwedding.netlify.app/undangan#'+key]
    })
    if (result.length) sheet.getRange(2,5,result.length,2).setValues(result)
    SpreadsheetApp.flush()
  } finally { lock.releaseLock() }
}
// Only assigns a dropdown. Does not edit names, tokens, links or existing choices.
function setupAccounts() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Tamu')
  if (!sheet || sheet.getRange('A1:F1').getValues()[0].join('|') !== columns.join('|')) throw Error('Periksa tab Tamu dan header A sampai F.')
  const header = sheet.getDataRange().getValues()[0]
  const ids = header.map((v,i)=>v==='Rekening'?i+1:0).filter(Boolean)
  if (ids.length>1) throw Error('Ada beberapa kolom Rekening.')
  const col = ids[0] || sheet.getLastColumn()+1
  if (col>sheet.getMaxColumns()) sheet.insertColumnAfter(sheet.getMaxColumns())
  if (sheet.getMaxRows()<2) sheet.insertRowAfter(1)
  if (!ids.length) sheet.getRange(1,col).setValue('Rekening').setBackground('#641c28').setFontColor('white')
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(['WULAN','ARDI'],true).setAllowInvalid(false).build()
  sheet.getRange(2,col,sheet.getMaxRows()-1,1).setDataValidation(rule)
  sheet.setColumnWidth(col,130)
}
function doPost(e) {
  const respond = obj => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
  try {
    const {secret,token} = JSON.parse(e.postData.contents)
    const props = PropertiesService.getScriptProperties()
    if (!secret || secret !== props.getProperty('GUEST_SCRIPT_SECRET') || !/^g_[a-f0-9]{32}$/.test(token)) return respond({error:'denied'})
    const sheet = SpreadsheetApp.openById(props.getProperty('BOOK_ID')).getSheetByName('Tamu')
    const rows = sheet.getDataRange().getValues()
    if (rows[0].slice(0,6).join('|') !== columns.join('|')) throw Error()
    const matches = rows.slice(1).filter(row => row[4] === token)
    if (matches.length !== 1 || String(matches[0][3]).toUpperCase() !== 'TRUE') return respond({error:'not_found'})
    const [name,lang,quota] = matches[0]
    return respond({name:String(name || '').trim(),lang:String(lang).trim().toLowerCase(),quota:Number(quota),
      account:rows[0].filter(x=>x==='Rekening').length===1
        ? String(matches[0][rows[0].indexOf('Rekening')]||'').trim().toUpperCase() : ''})
  } catch (_) {return respond({error:'unavailable'})}
}
