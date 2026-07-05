import { create } from 'zustand';

export interface KPISummary {
  revenue: number;
  revenueChangeMoM: number;
  profit: number;
  profitChangeMoM: number;
  margin: number;
  ordersCount: number;
  ordersChangeMoM: number;
  feedbackRating: number;
  feedbackRatingChangeMoM: number;
  inventoryHealth: number;
  marketingRoi: number;
}

export interface MonthlyTrend {
  month: string;
  yearMonth: string;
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

export interface RootCauseFactor {
  factor: 'Marketing' | 'Pricing' | 'Inventory' | 'Customer Feedback' | 'Regional Performance' | 'Product Performance';
  contributionScore: number;
  explanation: string;
  evidence: string[];
}

export interface Recommendation {
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  confidence: number;
  factor: 'Marketing' | 'Pricing' | 'Inventory' | 'Customer Feedback' | 'Regional Performance' | 'Product Performance';
  evidence: string[];
  explanation: string;
  businessImpact: string;
  immediateActions: string;
  mediumTermActions: string;
  longTermActions: string;
}

export interface InvestigationResult {
  issueId: string;
  analysisSummary: string;
  rootCauses: RootCauseFactor[];
  recommendations: Recommendation[];
}

const simulatedResponses: Record<string, any> = {
  sales_declining: {
    analysisSummary: "Sales declined this month due to low conversion in Marketing Campaigns and profit margin pressure on Product Performance.",
    rootCauses: [
      { factor: 'Marketing', contributionScore: 78, explanation: "ROI on social campaigns fell to 1.1x, reducing monthly inbound leads.", evidence: ["Low marketing ROI: 1.1x vs 2.1x channel average"] },
      { factor: 'Pricing', contributionScore: 55, explanation: "Average discounts rose to 18%, squeezing overall unit profit.", evidence: ["Average discount rose to 18%"] },
      { factor: 'Inventory', contributionScore: 35, explanation: "Low stock levels on top-selling SKUs prevented fulfilling 240 orders.", evidence: ["240 orders unfulfilled due to low stock"] },
      { factor: 'Customer Feedback', contributionScore: 40, explanation: "Customer complaints rose due to shipping delays, affecting reviews.", evidence: ["Rating dropped to 3.2 / 5.0 in the sales region"] }
    ],
    recommendations: [
      {
        title: "Optimize Marketing Spending & Social Ads",
        priority: "High",
        confidence: 90,
        factor: "Marketing",
        evidence: ["ROI: 1.1x"],
        explanation: "Reallocate ad spend away from low-performing channels to high-margin products.",
        businessImpact: "Increases average marketing ROI to 2.0x, bringing in higher quality sales leads.",
        immediateActions: "Pause underperforming Facebook and Instagram ad sets immediately.",
        mediumTermActions: "Build custom audiences using previous high-value buyers.",
        longTermActions: "Implement automated performance tracking to auto-pause low-ROI creatives."
      },
      {
        title: "Revise Discount Structure",
        priority: "Medium",
        confidence: 85,
        factor: "Pricing",
        evidence: ["Discount rate: 18%"],
        explanation: "Lower maximum promotional discounts to preserve profit margins.",
        businessImpact: "Restores margins on top-selling products back to 25%.",
        immediateActions: "Disable automatic sitewide discount codes.",
        mediumTermActions: "Limit maximum coupon discounts to 10% for new subscribers.",
        longTermActions: "Switch to bundle discounts instead of direct price cuts."
      }
    ]
  },
  satisfaction_drop: {
    analysisSummary: "Ratings fell because late shipments created customer friction, while popular inventory stockouts led to order cancellations.",
    rootCauses: [
      { factor: 'Customer Feedback', contributionScore: 88, explanation: "Late shipments drove average ratings down from 3.4 to 2.6 out of 5.0.", evidence: ["CSAT dropped to 2.6 / 5.0 rating"] },
      { factor: 'Inventory', contributionScore: 72, explanation: "Stockouts of top-selling products caused 15% of positive reviewers to cancel.", evidence: ["Stockout rate reached 8.0%"] },
      { factor: 'Pricing', contributionScore: 20, explanation: "No major pricing issues reported; pricing satisfaction remains stable.", evidence: ["Price satisfaction index is stable"] }
    ],
    recommendations: [
      {
        title: "Onboard Faster Shipping Partners",
        priority: "High",
        confidence: 95,
        factor: "Customer Feedback",
        evidence: ["2.6 rating this month"],
        explanation: "Replace the primary logistics partner with a courier service delivering within 2 days.",
        businessImpact: "Reduces late shipping complaints by 80% and increases ratings.",
        immediateActions: "Onboard Blue Dart / DHL as a secondary logistics option for top cities.",
        mediumTermActions: "Integrate automatic email/SMS delivery tracking updates.",
        longTermActions: "Set up regional storage depots closer to major client hubs."
      },
      {
        title: "Automate Reorder Alerts",
        priority: "Medium",
        confidence: 80,
        factor: "Inventory",
        evidence: ["Stockout rate: 8.0%"],
        explanation: "Deploy real-time inventory reorder limits to prevent stockouts of popular items.",
        businessImpact: "Maintains stockout rate below 1.5% and prevents sales losses.",
        immediateActions: "Set reorder limits for top 10 products based on monthly sales.",
        mediumTermActions: "Establish raw material reserve contracts with primary suppliers.",
        longTermActions: "Automate supply orders by linking inventory system to supplier API."
      }
    ]
  },
  inventory_shortage: {
    analysisSummary: "Inventory levels are critical because of delayed supplier restocks and lack of predictive demand planning.",
    rootCauses: [
      { factor: 'Inventory', contributionScore: 95, explanation: "Reorder levels were set too low, causing 12 main SKUs to completely sell out.", evidence: ["12 products fully out of stock"] },
      { factor: 'Pricing', contributionScore: 30, explanation: "Competitors kept items in stock, attracting clients away from our listing.", evidence: ["Competitor stock availability was high"] },
      { factor: 'Customer Feedback', contributionScore: 60, explanation: "Clients complained about lack of inventory choice and slow restocks.", evidence: ["Product variety complaints: +45%"] }
    ],
    recommendations: [
      {
        title: "Increase Safety Stock Volumes",
        priority: "High",
        confidence: 88,
        factor: "Inventory",
        evidence: ["12 products out of stock"],
        explanation: "Increase inventory safety limits by 20% on all high-demand products.",
        businessImpact: "Eliminates restock gaps during supplier transport delays.",
        immediateActions: "Double reorder point stock limits for top-selling product categories.",
        mediumTermActions: "Negotiate express shipping terms with the primary factory supplier.",
        longTermActions: "Implement dynamic safety stock calculations linked to seasonal sales volume."
      }
    ]
  },
  delivery_delays: {
    analysisSummary: "Shipping delays spiked because warehouse sorting took 3 days instead of 1, and the shipping courier suffered routing backlogs.",
    rootCauses: [
      { factor: 'Inventory', contributionScore: 65, explanation: "Warehouse sorting is inefficient, holding up packaged orders for 72 hours.", evidence: ["Sorting bottleneck: 3-day backlog"] },
      { factor: 'Customer Feedback', contributionScore: 85, explanation: "Late shipping reviews comprised 70% of negative feedback tags.", evidence: ["Late shipping feedback: 70% of comments"] },
      { factor: 'Regional Performance', contributionScore: 50, explanation: "Delays were concentrated in remote northern hub regions.", evidence: ["Northern delivery success rate: 64%"] }
    ],
    recommendations: [
      {
        title: "Optimize Warehouse Packing & Pick Rate",
        priority: "High",
        confidence: 90,
        factor: "Inventory",
        evidence: ["3-day sorting backlog"],
        explanation: "Reorganize warehouse layouts placing popular products closer to packing stations.",
        businessImpact: "Cuts packing time from 72 hours down to 24 hours.",
        immediateActions: "Rearrange popular SKUs near dispatch docks.",
        mediumTermActions: "Introduce barcode scanners to reduce manual item verification.",
        longTermActions: "Onboard dedicated warehouse workers for peak dispatch hours."
      }
    ]
  },
  marketing_underperforming: {
    analysisSummary: "Marketing performance fell because budget was wasted on low-ROI platforms, while email marketing remained underutilized.",
    rootCauses: [
      { factor: 'Marketing', contributionScore: 92, explanation: "Paid campaign ROI fell to 1.1x on low-performing social channels.", evidence: ["Campaign ROI: 1.1x vs 2.2x target"] },
      { factor: 'Pricing', contributionScore: 40, explanation: "High prices compared to competitors discouraged first-time buyers.", evidence: ["Price conversion drop: -12%"] },
      { factor: 'Customer Feedback', contributionScore: 30, explanation: "Customer complaints on ads rose, causing ad networks to raise CPC rates.", evidence: ["Ad comment report: 18% negative feedback"] }
    ],
    recommendations: [
      {
        title: "Redirect Ad Budgets to High-ROI Platforms",
        priority: "High",
        confidence: 92,
        factor: "Marketing",
        evidence: ["Campaign ROI: 1.1x"],
        explanation: "Stop spending on low-ROI platforms and focus budget on proven keyword intent campaigns.",
        businessImpact: "Restores marketing ROAS to 2.5x and decreases lead costs.",
        immediateActions: "Transfer 50% of the display marketing budget to Google Search ads.",
        mediumTermActions: "Create dedicated high-conversion landing pages for targeted categories.",
        longTermActions: "Set up conversion-based bidding models to automatically bid on profitable terms."
      }
    ]
  },
  profit_margin_reduced: {
    analysisSummary: "Profit margins decreased because shipping fees rose, raw item costs increased, and discount campaigns were overused.",
    rootCauses: [
      { factor: 'Pricing', contributionScore: 85, explanation: "Aggressive discounting of 15-20% reduced unit gross profits.", evidence: ["Average margin: 18% vs 25% target"] },
      { factor: 'Inventory', contributionScore: 50, explanation: "Supplier pricing on wholesale products rose by 8% this month.", evidence: ["Wholesale raw cost increase: +8%"] },
      { factor: 'Marketing', contributionScore: 35, explanation: "Acquisition costs grew, reducing net profit margin.", evidence: ["Ad spend share: 22% of revenue"] }
    ],
    recommendations: [
      {
        title: "Adjust Product Prices and Discount Caps",
        priority: "High",
        confidence: 95,
        factor: "Pricing",
        evidence: ["18% margin vs 25% target"],
        explanation: "Raise base prices on high-cost categories and introduce strict coupon restrictions.",
        businessImpact: "Restores the gross margin average back to 26% instantly.",
        immediateActions: "Increase prices by 5% on low-margin products.",
        mediumTermActions: "Cap maximum sitewide promotional coupons to 12%.",
        longTermActions: "Source raw materials from secondary lower-cost suppliers."
      }
    ]
  }
};

interface BusinessState {
  isLoading: boolean;
  error: string | null;
  aiError: string | null;
  aiStatus: 'Connected' | 'Offline' | 'Checking';
  data: AnalyticsResult | null;
  isDemoLoaded: boolean;
  
  activeIssue: BusinessIssue | null;
  isInvestigating: boolean;
  investigationData: InvestigationResult | null;
  activeFactorNodeId: string | null;

  // Dev mode & metrics
  devAiMode: 'ON' | 'OFF';
  totalAiRequests: number;
  lastRequestTime: string | null;
  
  // Actions
  loadDemoBusiness: () => Promise<void>;
  selectIssue: (issue: BusinessIssue) => Promise<void>;
  setActiveFactorNodeId: (nodeId: string | null) => void;
  checkAiStatus: () => Promise<void>;
  setDevAiMode: (mode: 'ON' | 'OFF') => void;
  resetDataset: () => void;
}

export const useBusinessStore = create<BusinessState>((set, get) => ({
  isLoading: false,
  error: null,
  aiError: null,
  aiStatus: 'Checking',
  data: null,
  isDemoLoaded: false,
  
  activeIssue: null,
  isInvestigating: false,
  investigationData: null,
  activeFactorNodeId: null,

  devAiMode: (localStorage.getItem('pulseiq_dev_ai_mode') as 'ON' | 'OFF') || 'OFF',
  totalAiRequests: Number(localStorage.getItem('pulseiq_total_requests') || '0'),
  lastRequestTime: localStorage.getItem('pulseiq_last_request_time') || null,

  loadDemoBusiness: async () => {
    set({ isLoading: true, error: null, data: null, isDemoLoaded: false });
    try {
      const res = await fetch('/api/demo');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      set({ data, isDemoLoaded: true, isLoading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to load business ledger.', isLoading: false });
    }
  },

  selectIssue: async (issue: BusinessIssue) => {
    const { devAiMode, totalAiRequests } = get();
    const newRequestCount = totalAiRequests + 1;
    const nowStr = new Date().toLocaleString();
    
    localStorage.setItem('pulseiq_total_requests', String(newRequestCount));
    localStorage.setItem('pulseiq_last_request_time', nowStr);
    
    set({ 
      activeIssue: issue, 
      investigationData: null, 
      activeFactorNodeId: null, 
      isInvestigating: true, 
      aiError: null,
      totalAiRequests: newRequestCount,
      lastRequestTime: nowStr
    });
    
    const { data } = get();
    if (!data) {
      set({ isInvestigating: false, aiError: 'No data available to analyze.' });
      return;
    }

    if (devAiMode === 'OFF') {
      // Simulate slight network latency for a natural processing feel
      await new Promise(resolve => setTimeout(resolve, 600));
      const simulated = simulatedResponses[issue.id];
      if (simulated) {
        const localResult: InvestigationResult = {
          issueId: issue.id,
          analysisSummary: simulated.analysisSummary,
          rootCauses: simulated.rootCauses.map((rc: any) => ({
            ...rc,
            explanation: rc.explanation
          })),
          recommendations: simulated.recommendations.map((rec: any) => ({
            ...rec,
            explanation: rec.explanation,
            immediateActions: rec.immediateActions,
            mediumTermActions: rec.mediumTermActions,
            longTermActions: rec.longTermActions
          }))
        };
        set({ investigationData: localResult, isInvestigating: false });
      } else {
        set({ 
          investigationData: null, 
          isInvestigating: false, 
          aiError: `No analysis configured for issue: ${issue.title}` 
        });
      }
      return;
    }

    // Real AI Mode (ON)
    const summaryContext = {
      overallKPIs: data.summary,
      recentTrends: data.trends.slice(-4), // last 4 months
      categoriesBreakdown: data.categories,
      regionsBreakdown: data.regions,
      inventorySummary: data.inventorySummary,
      marketingRoi: data.marketingRoiBreakdown,
      feedbackBreakdown: data.feedbackBreakdown
    };

    try {
      const response = await fetch('/api/investigate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ issue, summaryContext }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to generate AI investigation workspace');
      }

      const investigationData: InvestigationResult = await response.json();
      set({ investigationData, isInvestigating: false, aiError: null });
    } catch (err: any) {
      console.error(err);
      set({ 
        investigationData: null, 
        isInvestigating: false, 
        aiError: err.message || 'AI Reasoning analysis failed. Please verify your Gemini configuration.' 
      });
    }
  },

  setActiveFactorNodeId: (nodeId: string | null) => {
    set({ activeFactorNodeId: nodeId });
  },

  checkAiStatus: async () => {
    try {
      const response = await fetch('/api/status');
      if (response.ok) {
        const res = await response.json();
        set({ aiStatus: res.status });
      } else {
        set({ aiStatus: 'Offline' });
      }
    } catch {
      set({ aiStatus: 'Offline' });
    }
  },

  setDevAiMode: (mode: 'ON' | 'OFF') => {
    localStorage.setItem('pulseiq_dev_ai_mode', mode);
    set({ devAiMode: mode });
  },

  resetDataset: () => {
    set({
      data: null,
      isDemoLoaded: false,
      activeIssue: null,
      investigationData: null,
      activeFactorNodeId: null,
      error: null,
      aiError: null
    });
  }
}));
