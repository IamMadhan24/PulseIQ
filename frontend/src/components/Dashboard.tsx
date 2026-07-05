import React from 'react';
import { useBusinessStore } from '../store/useBusinessStore';
import { 
  TrendingDown, TrendingUp, AlertTriangle, ArrowRight, DollarSign, 
  Percent, Star, Package, MapPin, BarChart3, RefreshCw, Info
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, 
  BarChart, Bar
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { data, selectIssue, isDemoLoaded, resetDataset } = useBusinessStore();

  if (!data) return null;

  const { summary, trends, categories, regions, detectedIssues } = data;

  const formatCurrency = (val: number) => {
    const isNegative = val < 0;
    const formattedVal = Math.abs(Math.round(val)).toLocaleString('en-IN');
    return isNegative ? `-₨ ${formattedVal}` : `₨ ${formattedVal}`;
  };

  const formatYAxisRevenue = (value: number) => {
    if (value === 0) return '₨ 0';
    if (value >= 10000000) return `₨ ${(value / 10000000).toFixed(1)} Cr`;
    if (value >= 100000) return `₨ ${(value / 100000).toFixed(0)} L`;
    return `₨ ${value.toLocaleString('en-IN')}`;
  };

  const formatXAxisRevenue = (value: number) => {
    if (value === 0) return '0';
    if (value >= 10000000) return `${(value / 10000000).toFixed(1)} Cr`;
    if (value >= 100000) return `${(value / 100000).toFixed(0)} L`;
    return value.toLocaleString('en-IN');
  };

  const formatPercent = (val: number) => {
    return `${Math.round(val * 100)}%`;
  };

  const getSeverityStyles = (severity: 'critical' | 'warning' | 'info') => {
    switch (severity) {
      case 'critical':
        return {
          card: 'border-rose-500/30 bg-rose-950/20 hover:border-rose-500/50 hover:shadow-rose-500/5',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          text: 'text-rose-400',
          bg: 'bg-rose-500/10'
        };
      case 'warning':
        return {
          card: 'border-amber-500/30 bg-amber-950/20 hover:border-amber-500/50 hover:shadow-amber-500/5',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          text: 'text-amber-400',
          bg: 'bg-amber-500/10'
        };
      case 'info':
      default:
        return {
          card: 'border-blue-500/30 bg-blue-950/20 hover:border-blue-500/50 hover:shadow-blue-500/5',
          badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
          text: 'text-blue-400',
          bg: 'bg-blue-500/10'
        };
    }
  };

  // Find top categories programmatically for highlights
  const topRevenueCat = categories.length > 0 
    ? [...categories].sort((a, b) => b.revenue - a.revenue)[0].category 
    : '';
  const topProfitCat = categories.length > 0 
    ? [...categories].sort((a, b) => b.profit - a.profit)[0].category 
    : '';
  const bestMarginCat = categories.length > 0 
    ? [...categories].filter(c => c.margin !== null).sort((a, b) => (b.margin || 0) - (a.margin || 0))[0]?.category 
    : '';

  // Calculate average margin for thresholds
  const validMargins = categories.map(c => c.margin).filter((m): m is number => m !== null);
  const avgMargin = validMargins.length > 0 
    ? validMargins.reduce((a, b) => a + b, 0) / validMargins.length 
    : 0;
  const lowThreshold = 0.7 * avgMargin;
  const highThreshold = 1.3 * avgMargin;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800/80 pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-400">Summary</span>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mt-1">
            Performance Dashboard
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Select an active issue below to understand what happened, why it happened, and how to fix it.
          </p>
        </div>
        <button 
          onClick={resetDataset}
          className="px-4 py-2 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 hover:text-white transition-all flex items-center gap-2 whitespace-nowrap"
        >
          <RefreshCw className="h-3 w-3" />
          Exit Dashboard
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Revenue */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <DollarSign className="h-24 w-24 text-white" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-zinc-400">Total Revenue</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5 ${summary.revenueChangeMoM >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
              {summary.revenueChangeMoM >= 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
              {Math.abs(summary.revenueChangeMoM)}% MoM
            </span>
          </div>
          <h2 className="text-2xl font-bold mt-2 text-white">{formatCurrency(summary.revenue)}</h2>
          <p className="text-[10px] text-zinc-500 mt-1">Total revenue from sales</p>
        </div>

        {/* Profit Margin */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Percent className="h-24 w-24 text-white" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-zinc-400">Net Profit Margin</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5 ${summary.profitChangeMoM >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
              {summary.profitChangeMoM >= 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
              {Math.abs(summary.profitChangeMoM)}% Profit
            </span>
          </div>
          <h2 className="text-2xl font-bold mt-2 text-white">{formatPercent(summary.margin)}</h2>
          <p className="text-[10px] text-zinc-500 mt-1">Total net profit: {formatCurrency(summary.profit)}</p>
        </div>

        {/* CSAT Customer satisfaction */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Star className="h-24 w-24 text-white" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-zinc-400">Customer Rating</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-0.5 ${summary.feedbackRatingChangeMoM >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
              {summary.feedbackRatingChangeMoM >= 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
              {Math.abs(summary.feedbackRatingChangeMoM).toFixed(1)}% CSAT
            </span>
          </div>
          <h2 className="text-2xl font-bold mt-2 text-white">{summary.feedbackRating} <span className="text-sm font-normal text-zinc-500">/ 5.0</span></h2>
          <p className="text-[10px] text-zinc-500 mt-1">Average rating from feedback</p>
        </div>

        {/* Inventory Health & Marketing ROI */}
        <div className="glass-card p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Package className="h-24 w-24 text-white" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-zinc-400">Inventory Health</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-zinc-800 text-zinc-300">
              {summary.marketingRoi}x Marketing ROI
            </span>
          </div>
          <h2 className="text-2xl font-bold mt-2 text-white">{summary.inventoryHealth}%</h2>
          <p className="text-[10px] text-zinc-500 mt-1">Products above reorder target</p>
        </div>

      </div>

      {/* Active Issues Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="h-5 w-5 text-brand-400" />
          <h3 className="text-lg font-bold text-white">Active Issues</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {detectedIssues.map((issue) => {
            const styles = getSeverityStyles(issue.severity);
            return (
              <div 
                key={issue.id} 
                className={`glass-card p-5 border flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${styles.card}`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${styles.badge}`}>
                      {issue.category}
                    </span>
                    <span className="text-xs font-bold text-zinc-400 bg-zinc-950/40 px-2 py-0.5 rounded-full">
                      {issue.metric}
                    </span>
                  </div>
                  
                  <h4 className="text-base font-bold text-white mt-3 flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${styles.bg} ring-2 ring-current ${styles.text}`} />
                    {issue.title}
                  </h4>
                  
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                    {issue.description}
                  </p>

                  {issue.currentValue && issue.previousValue && (
                    <div className="mt-3.5 bg-zinc-950/40 p-2.5 rounded-lg border border-zinc-900/60 grid grid-cols-3 gap-2 text-center text-[10px]">
                      <div>
                        <span className="text-zinc-500 block uppercase font-medium tracking-wide">This Month</span>
                        <span className="text-white font-bold block mt-0.5">{issue.currentValue}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block uppercase font-medium tracking-wide">Last Month</span>
                        <span className="text-zinc-400 font-semibold block mt-0.5">{issue.previousValue}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block uppercase font-medium tracking-wide">Change</span>
                        <span className={`font-bold block mt-0.5 ${issue.changeDirection === 'down' ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {issue.changeDirection === 'down' ? '↓' : '↑'} {issue.changePercent}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/60 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
                    Severity: <span className={styles.text}>{issue.severity}</span>
                  </span>
                  
                  <button 
                    onClick={() => selectIssue(issue)}
                    className="text-xs font-semibold text-brand-400 hover:text-white flex items-center gap-1 group/btn transition-colors whitespace-nowrap"
                  >
                    Investigate
                    <ArrowRight className="h-3 w-3 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}
          
          {detectedIssues.length === 0 && (
            <div className="col-span-full glass-card p-8 text-center text-zinc-500">
              No issues found. Everything is running smoothly.
            </div>
          )}
        </div>
      </div>

      {/* Data Visualization Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Chart */}
        <div className="glass-card p-5 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold text-white">Trends</h4>
              <p className="text-[11px] text-zinc-500">Monthly revenue and customer rating scores.</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Revenue</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Customer Rating</span>
            </div>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 20, right: 20, left: 10, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRating" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} padding={{ left: 15, right: 15 }} dy={8} />
                <YAxis yAxisId="left" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} tickFormatter={formatYAxisRevenue} width={65} dx={-5} />
                <YAxis yAxisId="right" orientation="right" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `${val.toFixed(1)}`} width={35} dx={5} />
                <Tooltip 
                  cursor={{ stroke: 'rgba(39, 39, 42, 0.5)', strokeWidth: 1 }}
                  formatter={(value: any, name: string) => {
                    if (name.toLowerCase().includes('revenue')) {
                      return [formatCurrency(Number(value)), 'Revenue'];
                    }
                    if (name.toLowerCase().includes('rating') || name.toLowerCase().includes('score') || name.toLowerCase().includes('customer')) {
                      return [`${Number(value).toFixed(1)} / 5`, 'Customer Rating'];
                    }
                    return [value, name];
                  }}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue (₨)" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                <Area yAxisId="right" type="monotone" dataKey="rating" name="Customer Rating" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRating)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Performance breakdown */}
        <div className="glass-card p-5 space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Regional Comparison</h4>
            <p className="text-[11px] text-zinc-500">Top cities by revenue generated.</p>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regions.slice(0, 5)} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
                <XAxis type="number" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} tickFormatter={formatXAxisRevenue} dy={5} />
                <YAxis dataKey="city" type="category" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} width={80} dx={-5} />
                <Tooltip 
                  cursor={{ fill: 'rgba(39, 39, 42, 0.3)', radius: 4 }}
                  formatter={(value: any, name: string) => {
                    if (name.toLowerCase().includes('revenue')) {
                      return [formatCurrency(Number(value)), 'Revenue'];
                    }
                    return [value, name];
                  }}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Bar dataKey="revenue" fill="#6366f1" radius={[0, 4, 4, 0]} activeBar={{ fill: '#818cf8' }} name="Revenue (₨)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="border-t border-zinc-800/60 pt-3 text-xs text-zinc-400 flex items-center justify-between">
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-zinc-500" /> Cities Loaded</span>
            <span className="font-semibold text-white">{regions.length} Cities</span>
          </div>
        </div>

      </div>

      {/* Category breakdown table */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-white">Category Performance</h4>
            <p className="text-[11px] text-zinc-500">Sales volume and profit margins for each category.</p>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-zinc-400 bg-zinc-800/40 px-2 py-0.5 rounded border border-zinc-700/30 font-medium">
            <BarChart3 className="h-3.5 w-3.5" /> Profit Summary
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 font-medium">
                <th className="pb-3 pr-4 pl-3 text-left">Category</th>
                <th className="pb-3 px-4 text-right">Units Sold</th>
                <th className="pb-3 px-4 text-right">Total Revenue</th>
                <th className="pb-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1 select-none" title="Profit Margin (%) = (Net Profit / Total Revenue) × 100. Measures sales profitability efficiency.">
                    <span>Profit Margin</span>
                    <Info className="h-3.5 w-3.5 text-zinc-500 cursor-help" />
                  </div>
                </th>
                <th className="pb-3 pr-3 pl-4 text-right">
                  <div className="flex items-center justify-end gap-1 select-none" title="Net Profit represents absolute net earnings (Revenue - Expenses).">
                    <span>Net Profit</span>
                    <Info className="h-3.5 w-3.5 text-zinc-500 cursor-help" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => {
                // Programmatic margin thresholds
                let marginStatus: 'low' | 'moderate' | 'high' = 'moderate';
                if (cat.margin !== null) {
                  if (cat.margin < lowThreshold) marginStatus = 'low';
                  else if (cat.margin >= highThreshold) marginStatus = 'high';
                }

                return (
                  <tr key={cat.category} className="border-b border-zinc-800/40 hover:bg-zinc-800/10 transition-colors">
                    <td className="py-3.5 pr-4 pl-3 font-semibold text-zinc-200">
                      {cat.category}
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-400 font-medium">
                      {cat.unitsSold.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right text-zinc-300 font-mono">
                      {formatCurrency(cat.revenue)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {cat.margin !== null && cat.margin !== undefined && cat.revenue > 0 ? (
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <span className={`h-2 w-2 rounded-full ${marginStatus === 'low' ? 'bg-rose-500 animate-pulse' : marginStatus === 'high' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          <span className={`font-semibold ${marginStatus === 'low' ? 'text-rose-400' : marginStatus === 'high' ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {(cat.margin * 100).toFixed(1)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-zinc-500 font-medium italic">N/A</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-3 pl-4 text-right font-bold text-white font-mono">
                      {formatCurrency(cat.profit)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
