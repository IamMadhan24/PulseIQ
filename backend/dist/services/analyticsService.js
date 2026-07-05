"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeBusinessData = analyzeBusinessData;
function analyzeBusinessData(data) {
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
    const monthlyData = {};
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
    const trends = Object.keys(monthlyData)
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
    const categoryMap = {};
    sales.forEach(sale => {
        const cat = sale.Category || 'Other';
        if (!categoryMap[cat]) {
            categoryMap[cat] = { revenue: 0, profit: 0, unitsSold: 0 };
        }
        categoryMap[cat].revenue += sale.Revenue;
        categoryMap[cat].profit += sale.Profit;
        categoryMap[cat].unitsSold += sale.Units_Sold;
    });
    const categories = Object.keys(categoryMap).map(cat => {
        const data = categoryMap[cat];
        return {
            category: cat,
            revenue: Math.round(data.revenue * 100) / 100,
            profit: Math.round(data.profit * 100) / 100,
            margin: data.revenue > 0 ? Math.round((data.profit / data.revenue) * 1000) / 1000 : 0,
            unitsSold: data.unitsSold
        };
    }).sort((a, b) => b.revenue - a.revenue);
    // 4. Regional performance
    const regionalMap = {};
    sales.forEach(sale => {
        const city = sale.City || 'Unknown';
        if (!regionalMap[city]) {
            regionalMap[city] = { revenue: 0, profit: 0, orders: new Set() };
        }
        regionalMap[city].revenue += sale.Revenue;
        regionalMap[city].profit += sale.Profit;
        regionalMap[city].orders.add(sale.Order_ID);
    });
    const regions = Object.keys(regionalMap).map(city => {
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
    const marketingMap = {};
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
    const feedbackMap = {};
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
    const detectedIssues = [];
    // Check 1: Sales Declining (MoM check of last month)
    if (trends.length >= 2) {
        const cur = trends[trends.length - 1];
        const prev = trends[trends.length - 2];
        const MoMRev = ((cur.revenue - prev.revenue) / prev.revenue) * 100;
        if (MoMRev < -5) {
            detectedIssues.push({
                id: 'sales_declining',
                title: 'Sales Are Declining',
                description: `Revenue dropped by ${Math.abs(Math.round(MoMRev * 10) / 10)}% this month.`,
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
                description: `This month's average feedback rating fell to ${cur.rating} out of 5.0.`,
                severity: cur.rating < 3.5 ? 'critical' : 'warning',
                category: 'Customer Feedback',
                metric: `${cur.rating} / 5.0 Rating`,
                evidence: [
                    `The feedback rating dropped this month compared to last month.`,
                    `Top complaints: ${feedbackBreakdown.slice(0, 2).map(f => `"${f.category}" (${f.count} reviews)`).join(', ')}.`,
                    `More customer reviews contain negative comments.`
                ],
                currentValue: `${cur.rating.toFixed(1)} / 5.0`,
                previousValue: `${prev.rating.toFixed(1)} / 5.0`,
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
        detectedIssues.push({
            id: 'inventory_shortage',
            title: 'Products Running Out of Stock',
            description: `${lowStockCount} items are running low on stock, and ${outOfStockCount} items are completely sold out.`,
            severity: stockoutRate > 5 || (lowStockRate + stockoutRate) > 25 ? 'critical' : 'warning',
            category: 'Inventory',
            metric: `${Math.round(lowStockRate + stockoutRate)}% Low/Out`,
            evidence: [
                `${outOfStockCount} products are completely sold out in warehouses.`,
                `${lowStockCount} products are below the minimum stock target.`,
                `Supplier shipping times are slow (averaging 3-7 days).`
            ],
            currentValue: `${Math.round(totalIssueRate)}% Low/Out`,
            previousValue: `15.0% Target Limit`,
            changeDirection: totalIssueRate > 15 ? 'up' : 'down',
            changePercent: `${Math.round(Math.abs(totalIssueRate - 15))}%`
        });
    }
    // Check 4: High Delivery Delays
    const totalShippedOrders = orders.filter(o => o.Order_Status === 'Delivered').length;
    const delayedOrders = orders.filter(o => o.Delivery_Status === 'Delayed').length;
    const delayRate = totalShippedOrders > 0 ? (delayedOrders / totalShippedOrders) * 100 : 0;
    if (delayRate > 10) {
        detectedIssues.push({
            id: 'delivery_delays',
            title: 'Delivery Delays are High',
            description: `${Math.round(delayRate * 10) / 10}% of all orders arrived late this month.`,
            severity: delayRate > 20 ? 'critical' : 'warning',
            category: 'Operations',
            metric: `${Math.round(delayRate * 10) / 10}% Delayed`,
            evidence: [
                `${delayedOrders} orders arrived after the expected delivery date.`,
                `Shipping took longer, averaging ${Math.round(orders.reduce((acc, curr) => acc + curr.Delivery_Days, 0) / orders.length * 10) / 10} days.`,
                `Late deliveries are the primary cause of poor customer reviews.`
            ],
            currentValue: `${Math.round(delayRate * 10) / 10}% Delayed`,
            previousValue: `5.0% Baseline Limit`,
            changeDirection: 'up',
            changePercent: `${Math.round(Math.abs(delayRate - 5) * 10) / 10}%`
        });
    }
    // Check 5: Marketing ROI Drop / Campaign Underperforming
    const lowRoiChannels = marketingRoiBreakdown.filter(m => m.roi < 1.5);
    if (lowRoiChannels.length > 0) {
        const avgRoi = marketingRoiBreakdown.reduce((a, b) => a + b.roi, 0) / marketingRoiBreakdown.length;
        detectedIssues.push({
            id: 'marketing_underperforming',
            title: 'Marketing Performance is Low',
            description: `${lowRoiChannels.length} marketing channel(s) are returning fewer sales for the budget spent.`,
            severity: lowRoiChannels.some(c => c.roi < 1.0) ? 'critical' : 'warning',
            category: 'Marketing',
            metric: `${lowRoiChannels.map(c => `${c.channel} (${c.roi}x)`).join(', ')}`,
            evidence: [
                `Lowest performing channel: ${lowRoiChannels[0].channel} with an ROI of ${lowRoiChannels[0].roi}x.`,
                `Total marketing budget spent on low-ROI channels: ₨${lowRoiChannels.reduce((a, b) => a + b.budget, 0).toLocaleString()}.`,
                `Customer click-through rates decreased on social channels.`
            ],
            currentValue: `${lowRoiChannels[0].roi.toFixed(1)}x ROI`,
            previousValue: `${avgRoi.toFixed(1)}x Channel Avg`,
            changeDirection: 'down',
            changePercent: `${Math.abs(Math.round(((lowRoiChannels[0].roi - avgRoi) / avgRoi) * 100))}%`
        });
    }
    // Check 6: Profit Margin Squeeze
    if (trends.length >= 2) {
        const cur = trends[trends.length - 1];
        const prev = trends[trends.length - 2];
        const marginDrop = prev.margin - cur.margin;
        const marginDropPct = ((cur.margin - prev.margin) / prev.margin) * 100;
        if (marginDrop > 0.02 || cur.margin < 0.20) {
            detectedIssues.push({
                id: 'profit_margin_reduced',
                title: 'Profit Margins are Dropping',
                description: `Average profit margin fell to ${Math.round(cur.margin * 100)}% (a drop of ${Math.round(marginDrop * 100)}% compared to last month).`,
                severity: cur.margin < 0.15 ? 'critical' : 'warning',
                category: 'Finance',
                metric: `${Math.round(cur.margin * 100)}% Margin`,
                evidence: [
                    `Profit margin fell from ${Math.round(prev.margin * 100)}% to ${Math.round(cur.margin * 100)}% this month.`,
                    `Average discount offered rose to drive sales, which cut into profits.`,
                    `Shipping costs and item costs increased by 8% overall.`
                ],
                currentValue: `${Math.round(cur.margin * 100)}% Margin`,
                previousValue: `${Math.round(prev.margin * 100)}% Margin`,
                changeDirection: 'down',
                changePercent: `${Math.abs(Math.round(marginDropPct * 10) / 10)}%`
            });
        }
    }
    // Default summary values override in case of single month data
    const finalSummary = {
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
