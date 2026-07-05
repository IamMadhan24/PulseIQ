import * as XLSX from 'xlsx';

export interface SaleRecord {
  Sale_ID: string;
  Date: Date;
  Month: string;
  Quarter: string;
  City: string;
  Store_ID: string;
  Product_ID: string;
  Product_Name: string;
  Category: string;
  Units_Sold: number;
  Unit_Price: number;
  Discount_Percentage: number;
  Revenue: number;
  Profit: number;
  Customer_ID: string;
  Marketing_Campaign_ID: string;
  Order_ID: string;
}

export interface ProductRecord {
  Product_ID: string;
  Product_Name: string;
  Category: string;
  Brand: string;
  Supplier: string;
  Cost_Price: number;
  Selling_Price: number;
  Launch_Date?: Date;
  Status: string;
  Current_Stock: number;
}

export interface CustomerRecord {
  Customer_ID: string;
  Name: string;
  Gender: string;
  Age: number;
  City: string;
  Customer_Type: string;
  Registration_Date?: Date;
  Loyalty_Level: string;
  Average_Order_Value: number;
  Lifetime_Value: number;
}

export interface OrderRecord {
  Order_ID: string;
  Customer_ID: string;
  Order_Date: Date;
  Delivery_Date?: Date;
  Delivery_Days: number;
  Delivery_Status: string;
  Payment_Method: string;
  Order_Status: string;
  Cancellation_Reason: string;
  Return_Status: string;
}

export interface FeedbackRecord {
  Feedback_ID: string;
  Order_ID: string;
  Customer_ID: string;
  Date: Date;
  Rating: number;
  Complaint_Category: string;
  Sentiment: string;
  Feedback_Text: string;
}

export interface MarketingRecord {
  Campaign_ID: string;
  Campaign_Name: string;
  Platform: string;
  Start_Date?: Date;
  End_Date?: Date;
  Budget: number;
  Impressions: number;
  Clicks: number;
  Conversions: number;
  Revenue_Generated: number;
  ROI: number;
}

export interface InventoryRecord {
  Inventory_ID: string;
  Product_ID: string;
  Warehouse: string;
  Current_Stock: number;
  Reorder_Level: number;
  Stock_Status: string;
  Supplier: string;
  Lead_Time_Days: number;
  Restock_Date?: Date;
}

export interface BusinessData {
  sales: SaleRecord[];
  products: ProductRecord[];
  customers: CustomerRecord[];
  orders: OrderRecord[];
  feedback: FeedbackRecord[];
  marketing: MarketingRecord[];
  inventory: InventoryRecord[];
}

// Convert Excel Serial Date to JS Date
export function excelDateToJSDate(serial: any): Date {
  if (!serial) return new Date();
  if (serial instanceof Date) return serial;
  
  const num = Number(serial);
  if (isNaN(num)) {
    const parsed = Date.parse(serial);
    return isNaN(parsed) ? new Date() : new Date(parsed);
  }
  
  // Excel base date is Dec 30, 1899 (due to leap year bug in 1900)
  return new Date((num - 25569) * 86400 * 1000);
}

// Find sheet case-insensitively and space/underscore insensitively
function getSheetName(workbook: XLSX.WorkBook, possibleNames: string[]): string | undefined {
  const sheetNames = workbook.SheetNames;
  for (const name of possibleNames) {
    const matched = sheetNames.find(
      s => s.toLowerCase().replace(/[\s_-]/g, '') === name.toLowerCase().replace(/[\s_-]/g, '')
    );
    if (matched) return matched;
  }
  return undefined;
}

export function parseWorkbook(input: string | Buffer): BusinessData {
  const workbook = typeof input === 'string' ? XLSX.readFile(input) : XLSX.read(input, { type: 'buffer' });
  
  // 1. Sales
  const salesSheetName = getSheetName(workbook, ['Sales', 'Sale']);
  const rawSales = salesSheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[salesSheetName]) : [];
  const sales: SaleRecord[] = rawSales.map(row => ({
    Sale_ID: String(row.Sale_ID || ''),
    Date: excelDateToJSDate(row.Date),
    Month: String(row.Month || ''),
    Quarter: String(row.Quarter || ''),
    City: String(row.City || ''),
    Store_ID: String(row.Store_ID || ''),
    Product_ID: String(row.Product_ID || ''),
    Product_Name: String(row.Product_Name || ''),
    Category: String(row.Category || ''),
    Units_Sold: Number(row.Units_Sold || 0),
    Unit_Price: Number(row.Unit_Price || 0),
    Discount_Percentage: Number(row.Discount_Percentage || 0),
    Revenue: Number(row.Revenue || 0),
    Profit: Number(row.Profit || 0),
    Customer_ID: String(row.Customer_ID || ''),
    Marketing_Campaign_ID: String(row.Marketing_Campaign_ID || ''),
    Order_ID: String(row.Order_ID || '')
  }));

  // 2. Products
  const productsSheetName = getSheetName(workbook, ['Products', 'Product']);
  const rawProducts = productsSheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[productsSheetName]) : [];
  const products: ProductRecord[] = rawProducts.map(row => ({
    Product_ID: String(row.Product_ID || ''),
    Product_Name: String(row.Product_Name || ''),
    Category: String(row.Category || ''),
    Brand: String(row.Brand || ''),
    Supplier: String(row.Supplier || ''),
    Cost_Price: Number(row.Cost_Price || 0),
    Selling_Price: Number(row.Selling_Price || 0),
    Launch_Date: row.Launch_Date ? excelDateToJSDate(row.Launch_Date) : undefined,
    Status: String(row.Status || 'Active'),
    Current_Stock: Number(row.Current_Stock || 0)
  }));

  // 3. Customers
  const customersSheetName = getSheetName(workbook, ['Customers', 'Customer']);
  const rawCustomers = customersSheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[customersSheetName]) : [];
  const customers: CustomerRecord[] = rawCustomers.map(row => ({
    Customer_ID: String(row.Customer_ID || ''),
    Name: String(row.Name || ''),
    Gender: String(row.Gender || ''),
    Age: Number(row.Age || 30),
    City: String(row.City || ''),
    Customer_Type: String(row.Customer_Type || 'New'),
    Registration_Date: row.Registration_Date ? excelDateToJSDate(row.Registration_Date) : undefined,
    Loyalty_Level: String(row.Loyalty_Level || 'Regular'),
    Average_Order_Value: Number(row.Average_Order_Value || 0),
    Lifetime_Value: Number(row.Lifetime_Value || 0)
  }));

  // 4. Orders
  const ordersSheetName = getSheetName(workbook, ['Orders', 'Order']);
  const rawOrders = ordersSheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[ordersSheetName]) : [];
  const orders: OrderRecord[] = rawOrders.map(row => ({
    Order_ID: String(row.Order_ID || ''),
    Customer_ID: String(row.Customer_ID || ''),
    Order_Date: excelDateToJSDate(row.Order_Date),
    Delivery_Date: row.Delivery_Date ? excelDateToJSDate(row.Delivery_Date) : undefined,
    Delivery_Days: Number(row.Delivery_Days || 0),
    Delivery_Status: String(row.Delivery_Status || 'On-Time'),
    Payment_Method: String(row.Payment_Method || 'Cash'),
    Order_Status: String(row.Order_Status || 'Pending'),
    Cancellation_Reason: String(row.Cancellation_Reason || 'Not Applicable'),
    Return_Status: String(row.Return_Status || 'Not Returned')
  }));

  // 5. Customer Feedback
  const feedbackSheetName = getSheetName(workbook, ['CustomerFeedback', 'Customer_Feedback', 'Feedback']);
  const rawFeedback = feedbackSheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[feedbackSheetName]) : [];
  const feedback: FeedbackRecord[] = rawFeedback.map(row => ({
    Feedback_ID: String(row.Feedback_ID || ''),
    Order_ID: String(row.Order_ID || ''),
    Customer_ID: String(row.Customer_ID || ''),
    Date: excelDateToJSDate(row.Date),
    Rating: Number(row.Rating || 5),
    Complaint_Category: String(row.Complaint_Category || 'None'),
    Sentiment: String(row.Sentiment || 'Neutral'),
    Feedback_Text: String(row.Feedback_Text || '')
  }));

  // 6. Marketing
  const marketingSheetName = getSheetName(workbook, ['MarketingCampaigns', 'Marketing_Campaigns', 'Marketing', 'Campaigns']);
  const rawMarketing = marketingSheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[marketingSheetName]) : [];
  const marketing: MarketingRecord[] = rawMarketing.map(row => ({
    Campaign_ID: String(row.Campaign_ID || ''),
    Campaign_Name: String(row.Campaign_Name || ''),
    Platform: String(row.Platform || ''),
    Start_Date: row.Start_Date ? excelDateToJSDate(row.Start_Date) : undefined,
    End_Date: row.End_Date ? excelDateToJSDate(row.End_Date) : undefined,
    Budget: Number(row.Budget || 0),
    Impressions: Number(row.Impressions || 0),
    Clicks: Number(row.Clicks || 0),
    Conversions: Number(row.Conversions || 0),
    Revenue_Generated: Number(row.Revenue_Generated || 0),
    ROI: Number(row.ROI || 0)
  }));

  // 7. Inventory
  const inventorySheetName = getSheetName(workbook, ['Inventory', 'Stock']);
  const rawInventory = inventorySheetName ? XLSX.utils.sheet_to_json<any>(workbook.Sheets[inventorySheetName]) : [];
  const inventory: InventoryRecord[] = rawInventory.map(row => ({
    Inventory_ID: String(row.Inventory_ID || ''),
    Product_ID: String(row.Product_ID || ''),
    Warehouse: String(row.Warehouse || ''),
    Current_Stock: Number(row.Current_Stock || 0),
    Reorder_Level: Number(row.Reorder_Level || 0),
    Stock_Status: String(row.Stock_Status || 'Normal'),
    Supplier: String(row.Supplier || ''),
    Lead_Time_Days: Number(row.Lead_Time_Days || 0),
    Restock_Date: row.Restock_Date ? excelDateToJSDate(row.Restock_Date) : undefined
  }));

  return {
    sales,
    products,
    customers,
    orders,
    feedback,
    marketing,
    inventory
  };
}

