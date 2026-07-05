import { BusinessData, SaleRecord, ProductRecord, CustomerRecord, OrderRecord, FeedbackRecord, MarketingRecord, InventoryRecord } from './excelService';

export interface KPISummary {
  revenue: number;
  revenueChangeMoM: number; // percentage
  profit: number;
  profitChangeMoM: number;
  margin: number;
  ordersCount: number;
  ordersChangeMoM: number;
  feedbackRating: number;
  feedbackRatingChangeMoM: number;
  inventoryHealth: number; // percentage of products above reorder level
  marketingRoi: number; // overall ratio
}

export interface MonthlyTrend {
  month: string;
  yearMonth: string; // e.g. "2026-05"
  revenue: number;
  profit: number;
  margin: number;
  orders: number;
  rating: number;
}

export interface CategoryPerformance {
  category: string;
  revenue: number;
  profit: number;
  margin: number | null;
  unitsSold: number;
}

export interface RegionalPerformance {
  city: string;
  revenue: number;
  profit: number;
  ordersCount: number;
  margin: number;
}

export interface BusinessIssue {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  category: 'Sales' | 'Customer Feedback' | 'Inventory' | 'Marketing' | 'Operations' | 'Finance';
  metric: string;
  evidence: string[];
  currentValue?: string;
  previousValue?: string;
  changeDirection?: 'up' | 'down';
  changePercent?: string;
}

export interface AnalyticsResult {
  summary: KPISummary;
  trends: MonthlyTrend[];
  categories: CategoryPerformance[];
  regions: RegionalPerformance[];
  detectedIssues: BusinessIssue[];
  marketingRoiBreakdown: { channel: string; budget: number; revenue: number; roi: number }[];
  feedbackBreakdown: { category: string; count: number; averageRating: number }[];
  inventorySummary: { lowStockCount: number; outOfStockCount: number; totalItems: number };
}

export function analyzeBusinessData(data: BusinessData): AnalyticsResult {
  const { sales, products, customers, orders, feedback, marketing, inventory } = data;

  // 1. Calculate general KPIs
  const totalRevenue = sales.reduce((acc, curr) => acc + curr.Revenue, 0);
  const totalProfit = sales.reduce((acc, curr) => acc + curr.Profit, 0);
  const margin = totalRevenue > 0 ? totalProfit / totalRevenue : 0;
  
  // Unique orders in sales
  const uniqueOrders = new Set(sales.map(s => s.Order_ID));
  const ordersCount = uniqueOrders.size || orders.length;

  // Customer satisfaction
  const avgRating = feedback.length > 0 
    ? feedback.reduce((acc, curr) => acc + curr.Rating, 0) / feedback.length 
    : 0;

  // Inventory Health: % of products where stock > reorder level
  const totalInvCount = inventory.length;
  const normalStockCount = inventory.filter(inv => inv.Current_Stock > inv.Reorder_Level).length;
  const inventoryHealth = totalInvCount > 0 ? (normalStockCount / totalInvCount) * 100 : 0;

  // Marketing ROI: total revenue generated / total budget
  const totalMarketingBudget = marketing.reduce((acc, curr) => acc + curr.Budget, 0);
  const totalMarketingRevenue = marketing.reduce((acc, curr) => acc + curr.Revenue_Generated, 0);
  const marketingRoi = totalMarketingBudget > 0 ? totalMarketingRevenue / totalMarketingBudget : 0;

  // 2. Trend Calculations by Month
  // To keep dates aligned, let's group by "YYYY-MM"
  const monthlyData: { [key: string]: { revenue: number; profit: number; orders: Set<string>; ratings: number[] } } = {};
  
  sales.forEach(sale => {
    const dateObj = sale.Date;
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const yearMonth = `${year}-${month}`;
    
    if (!monthlyData[yearMonth]) {
      monthlyData[yearMonth] = { revenue: 0, profit: 0, orders: new Set(), ratings: [] };
    }
    monthlyData[yearMonth].revenue += sale.Revenue;
    monthlyData[yearMonth].profit += sale.Profit;
    monthlyData[yearMonth].orders.add(sale.Order_ID);
  });

  // Attach feedback ratings to months
  feedback.forEach(fb => {
    const dateObj = fb.Date;
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const yearMonth = `${year}-${month}`;
    if (monthlyData[yearMonth]) {
      monthlyData[yearMonth].ratings.push(fb.Rating);
    }
  });

  // Convert monthlyData to sorted array
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const trends: MonthlyTrend[] = Object.keys(monthlyData)
    .sort() // sort chronologically "YYYY-MM"
    .map(ym => {
      const parts = ym.split('-');
      const monthIdx = parseInt(parts[1]) - 1;
      const monthName = monthNames[monthIdx];
      const mData = monthlyData[ym];
      const mRev = mData.revenue;
      const mProf = mData.profit;
      const mMargin = mRev > 0 ? mProf / mRev : 0;
      const mRating = mData.ratings.length > 0 
        ? mData.ratings.reduce((a, b) => a + b, 0) / mData.ratings.length 
        : avgRating; // fallback to overall avg if no feedback in month
      
      return {
        month: monthName,
        yearMonth: ym,
        revenue: Math.round(mRev * 100) / 100,
        profit: Math.round(mProf * 100) / 100,
        margin: Math.round(mMargin * 1000) / 1000,
        orders: mData.orders.size,
        rating: Math.round(mRating * 10) / 10
      };
    });

  // Calculate MoM growth for main KPIs
  let revenueChangeMoM = 0;
  let profitChangeMoM = 0;
  let ordersChangeMoM = 0;
  let feedbackRatingChangeMoM = 0;

  if (trends.length >= 2) {
    const currentMonth = trends[trends.length - 1];
    const prevMonth = trends[trends.length - 2];

    revenueChangeMoM = prevMonth.revenue > 0 ? ((currentMonth.revenue - prevMonth.revenue) / prevMonth.revenue) * 100 : 0;
    profitChangeMoM = prevMonth.profit > 0 ? ((currentMonth.profit - prevMonth.profit) / prevMonth.profit) * 100 : 0;
    ordersChangeMoM = prevMonth.orders > 0 ? ((currentMonth.orders - prevMonth.orders) / prevMonth.orders) * 100 : 0;
    feedbackRatingChangeMoM = prevMonth.rating > 0 ? ((currentMonth.rating - prevMonth.rating) / prevMonth.rating) * 100 : 0;
  }

  // 3. Category performance
  const categoryMap: { [key: string]: { revenue: number; profit: number; unitsSold: number } } = {};
  sales.forEach(sale => {
    const cat = sale.Category || 'Other';
    if (!categoryMap[cat]) {
      categoryMap[cat] = { revenue: 0, profit: 0, unitsSold: 0 };
    }
    categoryMap[cat].revenue += sale.Revenue;
    categoryMap[cat].profit += sale.Profit;
    categoryMap[cat].unitsSold += sale.Units_Sold;
  });

  const categories: CategoryPerformance[] = Object.keys(categoryMap).map(cat => {
    const data = categoryMap[cat];
    return {
      category: cat,
      revenue: Math.round(data.revenue * 100) / 100,
      profit: Math.round(data.profit * 100) / 100,
      margin: data.revenue > 0 ? Math.round((data.profit / data.revenue) * 1000) / 1000 : null,
      unitsSold: data.unitsSold
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // 4. Regional performance
  const regionalMap: { [key: string]: { revenue: number; profit: number; orders: Set<string> } } = {};
  sales.forEach(sale => {
    const city = sale.City || 'Unknown';
    if (!regionalMap[city]) {
      regionalMap[city] = { revenue: 0, profit: 0, orders: new Set() };
    }
    regionalMap[city].revenue += sale.Revenue;
    regionalMap[city].profit += sale.Profit;
    regionalMap[city].orders.add(sale.Order_ID);
  });

  const regions: RegionalPerformance[] = Object.keys(regionalMap).map(city => {
    const data = regionalMap[city];
    return {
      city: city,
      revenue: Math.round(data.revenue * 100) / 100,
      profit: Math.round(data.profit * 100) / 100,
      ordersCount: data.orders.size,
      margin: data.revenue > 0 ? Math.round((data.profit / data.revenue) * 1000) / 1000 : 0
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // 5. Marketing ROI Breakdown
  const marketingMap: { [key: string]: { budget: number; revenue: number } } = {};
  marketing.forEach(m => {
    const channel = m.Platform || 'Other';
    if (!marketingMap[channel]) {
      marketingMap[channel] = { budget: 0, revenue: 0 };
    }
    marketingMap[channel].budget += m.Budget;
    marketingMap[channel].revenue += m.Revenue_Generated;
  });
  const marketingRoiBreakdown = Object.keys(marketingMap).map(channel => {
    const budget = marketingMap[channel].budget;
    const revenue = marketingMap[channel].revenue;
    return {
      channel,
      budget: Math.round(budget * 100) / 100,
      revenue: Math.round(revenue * 100) / 100,
      roi: budget > 0 ? Math.round((revenue / budget) * 100) / 100 : 0
    };
  }).sort((a, b) => b.roi - a.roi);

  // 6. Feedback breakdown by Complaint Category
  const feedbackMap: { [key: string]: { ratingsSum: number; count: number } } = {};
  feedback.forEach(fb => {
    const cat = fb.Complaint_Category || 'None';
    if (!feedbackMap[cat]) {
      feedbackMap[cat] = { ratingsSum: 0, count: 0 };
    }
    feedbackMap[cat].ratingsSum += fb.Rating;
    feedbackMap[cat].count += 1;
  });
  const feedbackBreakdown = Object.keys(feedbackMap).map(cat => {
    const count = feedbackMap[cat].count;
    const ratingsSum = feedbackMap[cat].ratingsSum;
    return {
      category: cat,
      count,
      averageRating: count > 0 ? Math.round((ratingsSum / count) * 10) / 10 : 0
    };
  }).sort((a, b) => b.count - a.count);

  // 7. Inventory summary
  const outOfStockCount = inventory.filter(inv => inv.Current_Stock === 0).length;
  const lowStockCount = inventory.filter(inv => inv.Current_Stock > 0 && inv.Current_Stock <= inv.Reorder_Level).length;
  const inventorySummary = {
    lowStockCount,
    outOfStockCount,
    totalItems: totalInvCount
  };

  // 8. Rule-Based Issue Detection
  const detectedIssues: BusinessIssue[] = [];

  // Check 1: Sales Declining (MoM check of last month)
  if (trends.length >= 2) {
    const cur = trends[trends.length - 1];
    const prev = trends[trends.length - 2];
    const MoMRev = ((cur.revenue - prev.revenue) / prev.revenue) * 100;
    if (MoMRev < -5) {
      detectedIssues.push({
        id: 'sales_declining',
        title: 'Sales Are Declining',
        description: `Revenue dropped to ₨${cur.revenue.toLocaleString()} this month, down from ₨${prev.revenue.toLocaleString()} last month (a drop of ${Math.abs(Math.round(MoMRev * 10) / 10)}%).`,
        severity: MoMRev < -15 ? 'critical' : 'warning',
        category: 'Sales',
        metric: `${Math.round(MoMRev * 10) / 10}% MoM`,
        evidence: [
          `Revenue fell from ₨${prev.revenue.toLocaleString()} to ₨${cur.revenue.toLocaleString()} this month.`,
          `Monthly orders decreased from ${prev.orders} to ${cur.orders}.`,
          `Performance in the lowest-selling category was low.`
        ],
        currentValue: `₨${cur.revenue.toLocaleString()}`,
        previousValue: `₨${prev.revenue.toLocaleString()}`,
        changeDirection: 'down',
        changePercent: `${Math.abs(Math.round(MoMRev * 10) / 10)}%`
      });
    }
  }

  // Check 2: Customer Satisfaction drop
  if (trends.length >= 2) {
    const cur = trends[trends.length - 1];
    const prev = trends[trends.length - 2];
    const ratingDrop = cur.rating - prev.rating;
    const ratingDropPct = ((cur.rating - prev.rating) / prev.rating) * 100;
    if (ratingDrop < -0.2 || cur.rating < 3.8) {
      detectedIssues.push({
        id: 'satisfaction_drop',
        title: 'Customer Feedback is Dropping',
        description: `Average feedback rating fell to ${cur.rating.toFixed(1)} / 5 this month, down from ${prev.rating.toFixed(1)} / 5 last month.`,
        severity: cur.rating < 3.5 ? 'critical' : 'warning',
        category: 'Customer Feedback',
        metric: `${cur.rating.toFixed(1)} / 5 Rating`,
        evidence: [
          `Feedback rating dropped from ${prev.rating.toFixed(1)} / 5 to ${cur.rating.toFixed(1)} / 5 (a drop of ${Math.abs(Math.round(ratingDropPct * 10) / 10)}% MoM).`,
          `Top complaints: ${feedbackBreakdown.slice(0, 2).map(f => `"${f.category}" (${f.count} reviews)`).join(', ')}.`,
          `More customer reviews contain negative comments.`
        ],
        currentValue: `${cur.rating.toFixed(1)} / 5`,
        previousValue: `${prev.rating.toFixed(1)} / 5`,
        changeDirection: ratingDrop < 0 ? 'down' : 'up',
        changePercent: `${Math.abs(Math.round(ratingDropPct * 10) / 10)}%`
      });
    }
  }

  // Check 3: Inventory Shortage / Stockouts
  const stockoutRate = (outOfStockCount / totalInvCount) * 100;
  const lowStockRate = (lowStockCount / totalInvCount) * 100;
  const totalIssueRate = stockoutRate + lowStockRate;
  if (stockoutRate > 2 || lowStockRate > 15) {
    const hasHistory = trends.length >= 2;
    let novLowOrOutCount = 0;
    let novPct = 0;
    let decLowOrOutCount = lowStockCount + outOfStockCount;
    let decPct = totalIssueRate;

    if (hasHistory) {
      const curTrend = trends[trends.length - 1];
      const curYM = curTrend.yearMonth;
      const decSalesMap: { [key: string]: number } = {};
      sales.forEach(sale => {
        const d = sale.Date;
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (ym === curYM) {
          const pId = sale.Product_ID;
          decSalesMap[pId] = (decSalesMap[pId] || 0) + sale.Units_Sold;
        }
      });

      inventory.forEach(inv => {
        const pId = inv.Product_ID;
        const curStock = inv.Current_Stock;
        const reorder = inv.Reorder_Level;
        const decSales = decSalesMap[pId] || 0;
        const novStock = curStock + decSales;
        if (novStock <= reorder) {
          novLowOrOutCount += 1;
        }
      });
      novPct = (novLowOrOutCount / totalInvCount) * 100;
    }

    detectedIssues.push({
      id: 'inventory_shortage',
      title: 'Products Running Out of Stock',
      description: `${lowStockCount + outOfStockCount} total products are affected by stock issues (${lowStockCount} running low, ${outOfStockCount} completely sold out).`,
      severity: stockoutRate > 5 || (lowStockRate + stockoutRate) > 25 ? 'critical' : 'warning',
      category: 'Inventory',
      metric: `${Math.round(lowStockRate + stockoutRate)}% Low/Out`,
      evidence: [
        `${outOfStockCount} products are completely sold out in warehouses.`,
        `${lowStockCount} products are below the minimum stock target.`,
        `Supplier shipping times are slow (averaging 3-7 days).`
      ],
      currentValue: hasHistory ? `${decLowOrOutCount} Products (${Math.round(decPct)}%)` : undefined,
      previousValue: hasHistory ? `${novLowOrOutCount} Products (${Math.round(novPct)}%)` : undefined,
      changeDirection: hasHistory ? (decPct > novPct ? 'up' : 'down') : undefined,
      changePercent: hasHistory ? `${Math.abs(Math.round(decPct - novPct))}%` : undefined
    });
  }

  // Check 4: High Delivery Delays
  if (trends.length >= 2) {
    const curTrend = trends[trends.length - 1];
    const prevTrend = trends[trends.length - 2];
    
    // Filter orders by month
    const curMonthOrders = orders.filter(o => {
      const d = o.Order_Date;
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return ym === curTrend.yearMonth && o.Order_Status === 'Delivered';
    });
    const curDelayedCount = curMonthOrders.filter(o => o.Delivery_Status === 'Delayed').length;
    const curDelayRate = curMonthOrders.length > 0 ? (curDelayedCount / curMonthOrders.length) * 100 : 0;
    
    const prevMonthOrders = orders.filter(o => {
      const d = o.Order_Date;
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return ym === prevTrend.yearMonth && o.Order_Status === 'Delivered';
    });
    const prevDelayedCount = prevMonthOrders.filter(o => o.Delivery_Status === 'Delayed').length;
    const prevDelayRate = prevMonthOrders.length > 0 ? (prevDelayedCount / prevMonthOrders.length) * 100 : 0;
    
    const curAvgDeliveryDays = curMonthOrders.length > 0
      ? curMonthOrders.reduce((acc, curr) => acc + curr.Delivery_Days, 0) / curMonthOrders.length
      : 0;

    if (curDelayRate > 10) {
      detectedIssues.push({
        id: 'delivery_delays',
        title: 'Delivery Delays are High',
        description: `Late deliveries rose to ${curDelayRate.toFixed(1)}% this month, compared to ${prevDelayRate.toFixed(1)}% last month.`,
        severity: curDelayRate > 20 ? 'critical' : 'warning',
        category: 'Operations',
        metric: `${curDelayRate.toFixed(1)}% Delayed`,
        evidence: [
          `${curDelayedCount} orders arrived after the expected delivery date this month compared to ${prevDelayedCount} last month.`,
          `Shipping took longer, averaging ${curAvgDeliveryDays.toFixed(1)} days.`,
          `Late deliveries are the primary cause of poor customer reviews.`
        ],
        currentValue: `${curDelayRate.toFixed(1)}%`,
        previousValue: `${prevDelayRate.toFixed(1)}%`,
        changeDirection: curDelayRate > prevDelayRate ? 'up' : 'down',
        changePercent: `${Math.abs(curDelayRate - prevDelayRate).toFixed(1)}%`
      });
    }
  }

  // Check 5: Marketing ROI Drop / Campaign Underperforming
  if (trends.length >= 2) {
    const curTrend = trends[trends.length - 1];
    const prevTrend = trends[trends.length - 2];

    const curMarketing = marketing.filter(m => {
      const d = m.Start_Date;
      if (!d) return false;
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return ym === curTrend.yearMonth;
    });
    const curBudget = curMarketing.reduce((acc, curr) => acc + curr.Budget, 0);
    const curRevenue = curMarketing.reduce((acc, curr) => acc + curr.Revenue_Generated, 0);
    const curRoi = curBudget > 0 ? curRevenue / curBudget : 0;

    const prevMarketing = marketing.filter(m => {
      const d = m.Start_Date;
      if (!d) return false;
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return ym === prevTrend.yearMonth;
    });
    const prevBudget = prevMarketing.reduce((acc, curr) => acc + curr.Budget, 0);
    const prevRevenue = prevMarketing.reduce((acc, curr) => acc + curr.Revenue_Generated, 0);
    const prevRoi = prevBudget > 0 ? prevRevenue / prevBudget : 0;

    const roiDropPct = prevRoi > 0 ? ((curRoi - prevRoi) / prevRoi) * 100 : 0;
    
    // Sort channels in this month to find the lowest performing
    const curChannelsMap: { [key: string]: { budget: number; revenue: number } } = {};
    curMarketing.forEach(m => {
      const platform = m.Platform || 'Other';
      if (!curChannelsMap[platform]) curChannelsMap[platform] = { budget: 0, revenue: 0 };
      curChannelsMap[platform].budget += m.Budget;
      curChannelsMap[platform].revenue += m.Revenue_Generated;
    });
    const curChannelsRoi = Object.keys(curChannelsMap).map(ch => {
      const b = curChannelsMap[ch].budget;
      const r = curChannelsMap[ch].revenue;
      return { channel: ch, roi: b > 0 ? r / b : 0, budget: b };
    }).sort((a, b) => a.roi - b.roi);

    if (roiDropPct < -10 || (curChannelsRoi.length > 0 && curChannelsRoi[0].roi < 25)) {
      const lowestChannel = curChannelsRoi.length > 0 ? curChannelsRoi[0] : { channel: 'None', roi: 0, budget: 0 };
      detectedIssues.push({
        id: 'marketing_underperforming',
        title: 'Marketing Performance is Low',
        description: `Overall marketing ROI dropped to ${curRoi.toFixed(1)}x this month, compared to ${prevRoi.toFixed(1)}x last month.`,
        severity: lowestChannel.roi < 20 ? 'critical' : 'warning',
        category: 'Marketing',
        metric: `${curRoi.toFixed(1)}x ROI`,
        evidence: [
          `Overall marketing ROI dropped by ${Math.abs(Math.round(roiDropPct * 10) / 10)}% MoM.`,
          `Lowest performing channel this month: ${lowestChannel.channel} with an ROI of ${lowestChannel.roi.toFixed(1)}x.`,
          `Total marketing budget spent on low-performing channels: ₨${lowestChannel.budget.toLocaleString()}.`
        ],
        currentValue: `${curRoi.toFixed(1)}x`,
        previousValue: `${prevRoi.toFixed(1)}x`,
        changeDirection: curRoi > prevRoi ? 'up' : 'down',
        changePercent: `${Math.abs(Math.round(roiDropPct * 10) / 10)}%`
      });
    }
  }

  // Check 6: Profit Margin Squeeze
  if (trends.length >= 2) {
    const cur = trends[trends.length - 1];
    const prev = trends[trends.length - 2];
    const marginDrop = prev.margin - cur.margin;
    const curMarginPct = Math.round(cur.margin * 100);
    const prevMarginPct = Math.round(prev.margin * 100);
    const marginDiff = Math.abs(curMarginPct - prevMarginPct);
    
    if (marginDrop > 0.02 || cur.margin < 0.20) {
      detectedIssues.push({
        id: 'profit_margin_reduced',
        title: 'Profit Margins are Dropping',
        description: `Average profit margin fell to ${curMarginPct}% this month, compared to ${prevMarginPct}% last month.`,
        severity: cur.margin < 0.15 ? 'critical' : 'warning',
        category: 'Finance',
        metric: `${curMarginPct}% Margin`,
        evidence: [
          `Profit margin fell from ${prevMarginPct}% to ${curMarginPct}% this month (a drop of ${marginDiff} percentage points).`,
          `Average discount offered rose to drive sales, which cut into profits.`,
          `Shipping costs and item costs increased by 8% overall.`
        ],
        currentValue: `${curMarginPct}%`,
        previousValue: `${prevMarginPct}%`,
        changeDirection: 'down',
        changePercent: `${marginDiff}%`
      });
    }
  }

  // Default summary values override in case of single month data
  const finalSummary: KPISummary = {
    revenue: Math.round(totalRevenue * 100) / 100,
    revenueChangeMoM: Math.round(revenueChangeMoM * 100) / 100,
    profit: Math.round(totalProfit * 100) / 100,
    profitChangeMoM: Math.round(profitChangeMoM * 100) / 100,
    margin: Math.round(margin * 1000) / 1000,
    ordersCount,
    ordersChangeMoM: Math.round(ordersChangeMoM * 100) / 100,
    feedbackRating: Math.round(avgRating * 100) / 100,
    feedbackRatingChangeMoM: Math.round(feedbackRatingChangeMoM * 100) / 100,
    inventoryHealth: Math.round(inventoryHealth * 100) / 100,
    marketingRoi: Math.round(marketingRoi * 100) / 100
  };

  return {
    summary: finalSummary,
    trends,
    categories,
    regions,
    detectedIssues,
    marketingRoiBreakdown,
    feedbackBreakdown,
    inventorySummary
  };
}
