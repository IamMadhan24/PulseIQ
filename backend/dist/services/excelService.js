"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.excelDateToJSDate = excelDateToJSDate;
exports.parseWorkbook = parseWorkbook;
const XLSX = __importStar(require("xlsx"));
// Convert Excel Serial Date to JS Date
function excelDateToJSDate(serial) {
    if (!serial)
        return new Date();
    if (serial instanceof Date)
        return serial;
    const num = Number(serial);
    if (isNaN(num)) {
        const parsed = Date.parse(serial);
        return isNaN(parsed) ? new Date() : new Date(parsed);
    }
    // Excel base date is Dec 30, 1899 (due to leap year bug in 1900)
    return new Date((num - 25569) * 86400 * 1000);
}
// Find sheet case-insensitively and space/underscore insensitively
function getSheetName(workbook, possibleNames) {
    const sheetNames = workbook.SheetNames;
    for (const name of possibleNames) {
        const matched = sheetNames.find(s => s.toLowerCase().replace(/[\s_-]/g, '') === name.toLowerCase().replace(/[\s_-]/g, ''));
        if (matched)
            return matched;
    }
    return undefined;
}
function parseWorkbook(input) {
    const workbook = typeof input === 'string' ? XLSX.readFile(input) : XLSX.read(input, { type: 'buffer' });
    // 1. Sales
    const salesSheetName = getSheetName(workbook, ['Sales', 'Sale']);
    const rawSales = salesSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[salesSheetName]) : [];
    const sales = rawSales.map(row => ({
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
    const rawProducts = productsSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[productsSheetName]) : [];
    const products = rawProducts.map(row => ({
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
    const rawCustomers = customersSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[customersSheetName]) : [];
    const customers = rawCustomers.map(row => ({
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
    const rawOrders = ordersSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[ordersSheetName]) : [];
    const orders = rawOrders.map(row => ({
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
    const rawFeedback = feedbackSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[feedbackSheetName]) : [];
    const feedback = rawFeedback.map(row => ({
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
    const rawMarketing = marketingSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[marketingSheetName]) : [];
    const marketing = rawMarketing.map(row => ({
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
    const rawInventory = inventorySheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[inventorySheetName]) : [];
    const inventory = rawInventory.map(row => ({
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
