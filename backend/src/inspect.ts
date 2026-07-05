import * as XLSX from 'xlsx';
import * as path from 'path';

function inspect() {
  const filePath = path.join(__dirname, '../data/PulseIQ_Retail_Dataset.xlsx');
  console.log('Reading from:', filePath);
  
  const workbook = XLSX.readFile(filePath);
  console.log('Sheet names:', workbook.SheetNames);
  
  workbook.SheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);
    console.log(`\nSheet: "${sheetName}"`);
    console.log(`Total rows: ${data.length}`);
    if (data.length > 0) {
      console.log('Columns:', Object.keys(data[0] as object));
      console.log('First Row sample:', data[0]);
    } else {
      console.log('Empty sheet');
    }
  });
}

inspect();
