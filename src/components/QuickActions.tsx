import React from 'react';
import { Zap, Globe, Cpu, Rocket, Heart, Leaf } from 'lucide-react';

interface QuickActionsProps {
  onActionClick: (query: string) => void;
}

const quickActions = [
  {
    icon: Globe,
    label: "Latest News",
    query: "What are the latest breaking news stories today?",
    color: "from-blue-500 to-cyan-500"
  },
  {
    icon: Cpu,
    label: "Tech Updates",
    query: "Tell me about recent technology breakthroughs and innovations",
    color: "from-purple-500 to-pink-500"
  },
  {
    icon: Rocket,
    label: "Space News",
    query: "What's happening in space exploration and astronomy?",
    color: "from-indigo-500 to-purple-500"
  },
  {
    icon: Heart,
    label: "Health News",
    query: "What are the latest medical discoveries and health news?",
    color: "from-red-500 to-pink-500"
  },
  {
    icon: Leaf,
    label: "Climate News",
    query: "Tell me about recent climate change and environmental news",
    color: "from-green-500 to-emerald-500"
  },
  {
    icon: Zap,
    label: "Energy Tech",
    query: "What's new in renewable energy and clean technology?",
    color: "from-yellow-500 to-orange-500"
  }
];

export const QuickActions: React.FC<QuickActionsProps> = ({ onActionClick }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-2xl mx-auto">
      {quickActions.map((action, index) => {
        const Icon = action.icon;
        return (
          <button
            key={index}
            onClick={() => onActionClick(action.query)}
            className="group relative p-4 bg-white/60 backdrop-blur-sm hover:bg-white/80 rounded-2xl border border-white/30 hover:border-white/50 transition-all duration-300 hover:scale-105 hover:shadow-lg"
          >
            <div className={`w-10 h-10 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}>
              <Icon size={20} className="text-white" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-800 text-sm mb-1">{action.label}</h3>
              <p className="text-xs text-gray-600 line-clamp-2">{action.query}</p>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-transparent to-white/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
          </button>
        );
      })}
    </div>
  );
};