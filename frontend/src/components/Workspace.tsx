import React, { useMemo, useEffect } from 'react';
import { useBusinessStore, RootCauseFactor, Recommendation } from '../store/useBusinessStore';
import { 
  ReactFlow, Controls, Background, Handle, Position, Node, Edge, useNodesState, useEdgesState 
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { 
  ArrowLeft, Brain, ShieldCheck, ChevronRight, Zap, ListTodo, AlertCircle
} from 'lucide-react';

// Custom Center Anomaly Node
const AnomalyNode: React.FC<any> = ({ data }) => {
  return (
    <div className="px-5 py-4 rounded-xl border border-rose-500/40 bg-zinc-900 shadow-2xl relative min-w-[200px] text-center select-none animate-pulse-subtle">
      <div className="absolute inset-0 bg-rose-500/5 blur-xl rounded-xl -z-10" />
      <span className="text-[9px] uppercase font-bold text-rose-400 tracking-wider">
        Active Issue
      </span>
      <h3 className="text-sm font-extrabold text-white mt-1 uppercase tracking-wide max-w-[180px] mx-auto">{data.title}</h3>
      <span className="inline-block mt-2 text-[10px] bg-zinc-800 text-zinc-300 font-semibold px-2 py-0.5 rounded-full border border-zinc-700/50">
        {data.metric}
      </span>
      {/* Target/Source Handles */}
      <Handle type="source" position={Position.Left} id="l" className="!bg-rose-500" style={{ top: '50%', transform: 'translateY(-50%)' }} />
      <Handle type="source" position={Position.Right} id="r" className="!bg-rose-500" style={{ top: '50%', transform: 'translateY(-50%)' }} />
    </div>
  );
};

// Custom Factor Node
const FactorNode: React.FC<any> = ({ data, selected }) => {
  const score = data.score;
  const getBarColor = (s: number) => {
    if (s >= 70) return 'bg-rose-500';
    if (s >= 40) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getBorderColor = () => {
    if (selected) return 'border-brand-500 bg-zinc-900 shadow-brand-500/10 shadow-lg';
    if (score >= 70) return 'border-rose-950/80 bg-zinc-950/60 hover:border-rose-500/50';
    if (score >= 40) return 'border-amber-950/80 bg-zinc-950/60 hover:border-amber-500/50';
    return 'border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/80';
  };

  return (
    <div className={`px-4 py-3 rounded-xl border transition-all duration-300 min-w-[190px] select-none ${getBorderColor()}`}>
      <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">
        AREA
      </span>
      <h4 className="text-xs font-bold mt-0.5 text-zinc-200">{data.label}</h4>
      
      {/* contribution bar */}
      <div className="mt-3">
        <div className="flex justify-between items-center text-[9px] font-semibold mb-1">
          <span className="text-zinc-500">Impact</span>
          <span className="text-zinc-300">{score}%</span>
        </div>
        <div className="w-full bg-zinc-800/40 h-1 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-700 ${getBarColor(score)}`} 
            style={{ width: `${score}%` }} 
          />
        </div>
      </div>

      <Handle type="target" position={data.handlePosition} className="!bg-zinc-600" />
    </div>
  );
};

const nodeTypes = {
  centerAnomaly: AnomalyNode,
  factorNode: FactorNode,
};

export const Workspace: React.FC = () => {
  const { 
    activeIssue, isInvestigating, investigationData, 
    activeFactorNodeId, setActiveFactorNodeId, aiError, devAiMode 
  } = useBusinessStore();

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  // Go back
  const handleBack = () => {
    useBusinessStore.setState({ activeIssue: null, investigationData: null, activeFactorNodeId: null });
  };

  // Find active factor data
  const selectedFactor: RootCauseFactor | undefined = useMemo(() => {
    if (!investigationData || !activeFactorNodeId) return undefined;
    return investigationData.rootCauses.find(
      (rc) => rc.factor.toLowerCase().replace(/\s+/g, '-') === activeFactorNodeId
    );
  }, [investigationData, activeFactorNodeId]);

  // Find recommendations relevant to the selected view
  const filteredRecommendations: Recommendation[] = useMemo(() => {
    if (!investigationData) return [];
    if (!activeFactorNodeId || !selectedFactor) {
      return investigationData.recommendations;
    }
    return investigationData.recommendations.filter(
      (rec) => rec.factor.toLowerCase().trim() === selectedFactor.factor.toLowerCase().trim()
    );
  }, [investigationData, activeFactorNodeId, selectedFactor]);

  // Sync React Flow nodes and edges dynamically when data loads
  useEffect(() => {
    if (!investigationData || !activeIssue) return;

    const rootCauses = investigationData.rootCauses;
    const totalCauses = rootCauses.length;
    const half = Math.ceil(totalCauses / 2);

    // Center layout positioned nicely
    const centralNode: Node = {
      id: 'center',
      type: 'centerAnomaly',
      position: { x: 300, y: 180 },
      data: { title: activeIssue.title, metric: activeIssue.metric },
    };

    const factorNodes: Node[] = rootCauses.map((rc, index) => {
      const isLeft = index < half;
      const nodeId = rc.factor.toLowerCase().replace(/\s+/g, '-');
      
      let x = isLeft ? 40 : 560;
      let y = 180;
      
      if (isLeft) {
        const numLeft = half;
        y = numLeft > 1 ? 40 + index * (280 / (numLeft - 1)) : 180;
      } else {
        const numRight = totalCauses - half;
        const rightIndex = index - half;
        y = numRight > 1 ? 40 + rightIndex * (280 / (numRight - 1)) : 180;
      }

      // Convert factor names to clean, readable UI labels
      let label: string = rc.factor;
      if (rc.factor === 'Customer Feedback') label = 'Customer Feedback';
      else if (rc.factor === 'Regional Performance') label = 'Regional Comparison';
      else if (rc.factor === 'Product Performance') label = 'Product Performance';
      else if (rc.factor === 'Marketing') label = 'Marketing Campaigns';
      else if (rc.factor === 'Pricing') label = 'Pricing & Margins';
      else if (rc.factor === 'Inventory') label = 'Inventory & Restocks';

      return {
        id: nodeId,
        type: 'factorNode',
        position: { x, y },
        data: { 
          label, 
          score: rc.contributionScore, 
          handlePosition: isLeft ? Position.Right : Position.Left 
        },
      };
    });

    const generatedEdges: Edge[] = factorNodes.map((n) => {
      const isLeft = n.position.x < 300;
      const score = n.data.score as number;
      const isSelected = activeFactorNodeId === n.id;
      
      let edgeColor = 'rgb(39, 39, 42)'; // zinc-800
      if (isSelected) edgeColor = '#8b5cf6'; // brand-500
      else if (score >= 70) edgeColor = 'rgba(244, 63, 94, 0.4)'; // soft rose
      else if (score >= 40) edgeColor = 'rgba(245, 158, 11, 0.4)'; // soft amber

      return {
        id: `e-${n.id}`,
        source: 'center',
        target: n.id,
        sourceHandle: isLeft ? 'l' : 'r',
        animated: isSelected || score >= 70,
        style: {
          stroke: edgeColor,
          strokeWidth: isSelected ? 3.5 : score >= 70 ? 2 : 1.5,
        },
      };
    });

    setNodes([centralNode, ...factorNodes]);
    setEdges(generatedEdges);
  }, [investigationData, activeIssue, activeFactorNodeId]);

  const handleNodeClick = (_: any, node: Node) => {
    if (node.id === 'center') {
      setActiveFactorNodeId(null);
    } else {
      setActiveFactorNodeId(node.id);
    }
  };

  const getPriorityBadgeClass = (p: 'High' | 'Medium' | 'Low') => {
    switch (p) {
      case 'High': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Low': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in w-full pb-16">
      
      {/* Top Header Section */}
      <div className="flex justify-between items-center border-b border-zinc-800/80 pb-4">
        <div>
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-2">
            Investigating: {activeIssue?.title}
          </h1>
        </div>
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400">
          <span className="h-2 w-2 bg-brand-500 rounded-full animate-ping" />
          <span>Interactive Map</span>
        </div>
      </div>

      {/* Section 1: Map Canvas - Fixed scale container with mobile horizontal scroll */}
      <div className="w-full overflow-x-auto scrollbar-thin">
        <div className="w-[800px] mx-auto flex flex-col glass-card h-[450px] relative overflow-hidden shrink-0">
          <div className="flex justify-between items-center px-5 py-3 border-b border-zinc-800/80 bg-zinc-950/20 z-10">
            <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">
              Interactive Map
            </span>
            <span className="text-[10px] text-zinc-500">
              Click any area below to filter action items
            </span>
          </div>

          <div className="flex-1 w-full bg-zinc-950/40 relative">
            {isInvestigating ? (
              <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm z-20 flex flex-col justify-center items-center text-center px-4">
                <div className="relative">
                  <Brain className="h-10 w-10 text-brand-500 animate-pulse" />
                </div>
                <h4 className="text-base font-bold text-white mt-4">Generating Insights...</h4>
                <p className="text-zinc-400 text-xs mt-1 max-w-sm">
                  PulseIQ is analyzing performance and generating automated recommendations.
                </p>
              </div>
            ) : null}

            {aiError ? (
              <div className="absolute inset-0 bg-zinc-950/95 backdrop-blur-sm z-20 flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
                  <div className="bg-rose-500/10 p-3 rounded-full border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                    <AlertCircle className="h-7 w-7" />
                  </div>
                  
                  <h4 className="text-sm font-bold text-white mt-4">AI Service Offline</h4>
                  
                  <p className="text-zinc-400 text-xs mt-2 leading-relaxed max-w-xs">
                    Recommendations are temporarily unavailable. Please check your network connection and try again.
                  </p>
                  
                  <div className="flex flex-col gap-2 mt-6 w-full shrink-0">
                    <button
                      onClick={() => useBusinessStore.getState().selectIssue(activeIssue!)}
                      className="w-full px-4 py-2 text-xs font-semibold text-white bg-brand-600 rounded-lg hover:bg-brand-500 transition-all whitespace-nowrap"
                    >
                      Retry Request
                    </button>
                    {devAiMode === 'ON' && (
                      <button
                        onClick={() => {
                          useBusinessStore.getState().setDevAiMode('OFF');
                          useBusinessStore.getState().selectIssue(activeIssue!);
                        }}
                        className="w-full px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-800 border border-zinc-700/50 rounded-lg hover:bg-zinc-700 hover:text-white transition-all whitespace-nowrap"
                      >
                        Use Local Insights
                      </button>
                    )}
                    <button
                      onClick={handleBack}
                      className="w-full px-4 py-2 text-xs font-semibold text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 hover:text-white transition-all whitespace-nowrap"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={handleNodeClick}
              nodeTypes={nodeTypes}
              fitView
              minZoom={0.9}
              maxZoom={1.1}
              zoomOnScroll={false}
              panOnDrag={true}
              onPaneClick={() => setActiveFactorNodeId(null)}
              proOptions={{ hideAttribution: true }}
            >
              <Background color="#5b21b6" gap={18} size={1} style={{ opacity: 0.06 }} />
            </ReactFlow>
          </div>

          <div className="px-5 py-2.5 border-t border-zinc-800/80 bg-zinc-950/40 text-[10px] text-zinc-500 flex justify-between">
            <span>Click any area card to view details and action plans.</span>
            <span>Click empty space to reset filters.</span>
          </div>
        </div>
      </div>

      {/* Section 2: Detailed Area Summary & Recommendations - Stacks below, full width */}
      <div className="w-full space-y-6">
        
        {/* Summary Card */}
        <div className="glass-card p-6 bg-zinc-900/40 border-l-4 border-l-brand-500">
          {selectedFactor ? (
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-zinc-400">Area Detail</span>
                <ChevronRight className="h-3 w-3 text-zinc-500" />
                <span className="text-[10px] uppercase font-bold text-brand-400">{selectedFactor.factor}</span>
              </div>
              <h2 className="text-xl font-bold mt-1 text-white flex items-center gap-2">
                {selectedFactor.factor} Analysis
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400">
                  Impact: {selectedFactor.contributionScore}%
                </span>
              </h2>
              <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                {selectedFactor.explanation}
              </p>
            </div>
          ) : (
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400">Summary</span>
              <h2 className="text-xl font-bold mt-1 text-white">Issue Summary</h2>
              <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                {investigationData ? investigationData.analysisSummary : activeIssue?.description}
              </p>
            </div>
          )}
        </div>

        {/* Multi-column Stack details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Supporting Data List (1/3 Width) */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 border-b border-zinc-800 pb-2">
              Why this happened
            </h3>
            <div className="space-y-3">
              {(selectedFactor ? selectedFactor.evidence : activeIssue?.evidence || []).map((ev, i) => (
                <div key={i} className="flex gap-2.5 items-start bg-zinc-950/40 border border-zinc-800/60 rounded-xl p-3.5 text-xs leading-relaxed text-zinc-300">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{ev}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations list (2/3 Width) */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
              <ListTodo className="h-4 w-4 text-brand-400" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                What to do next
              </h3>
            </div>

            <div className="space-y-6">
              {filteredRecommendations.map((rec, i) => (
                <div key={i} className="glass-card p-6 space-y-4">
                  
                  {/* Title + Badges */}
                  <div className="flex justify-between items-start gap-3">
                    <h4 className="text-sm font-bold text-white">{rec.title}</h4>
                    <div className="flex gap-1.5 shrink-0">
                      <span className={`text-[9px] font-bold border px-1.5 py-0.5 rounded ${getPriorityBadgeClass(rec.priority)}`}>
                        {rec.priority}
                      </span>
                    </div>
                  </div>

                  {/* Explanation */}
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {rec.explanation}
                  </p>

                  {/* Expected Business Impact */}
                  <div className="bg-emerald-950/15 border border-emerald-500/20 text-emerald-300 text-xs rounded-xl p-3.5 flex items-start gap-2">
                    <Zap className="h-4 w-4 mt-0.5 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-bold">Expected Benefit:</span> {rec.businessImpact}
                    </div>
                  </div>

                  {/* Timeline steps stacked columns */}
                  <div className="pt-4 border-t border-zinc-800/60 space-y-3">
                    <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
                      Timeline
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      
                      {/* Immediate */}
                      <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-800/40 text-xs">
                        <span className="text-[9px] uppercase font-bold text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded bg-rose-500/10 inline-block mb-2">
                          Immediate
                        </span>
                        <p className="text-zinc-300 leading-relaxed">{rec.immediateActions}</p>
                      </div>

                      {/* Next */}
                      <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-800/40 text-xs">
                        <span className="text-[9px] uppercase font-bold text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded bg-amber-500/10 inline-block mb-2">
                          Next
                        </span>
                        <p className="text-zinc-300 leading-relaxed">{rec.mediumTermActions}</p>
                      </div>

                      {/* Final */}
                      <div className="bg-zinc-950/40 p-3 rounded-lg border border-zinc-800/40 text-xs">
                        <span className="text-[9px] uppercase font-bold text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded bg-emerald-500/10 inline-block mb-2">
                          Final
                        </span>
                        <p className="text-zinc-300 leading-relaxed">{rec.longTermActions}</p>
                      </div>

                    </div>
                  </div>

                </div>
              ))}

              {filteredRecommendations.length === 0 && (
                <div className="glass-card p-6 text-center text-xs text-zinc-500">
                  No recommendations for this area. Click another area on the map or click the background to see general advice.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
