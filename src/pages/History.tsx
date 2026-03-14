import React from 'react';
import { Card, Button, Badge, Avatar } from '../components/UI';
import { MOCK_USERS } from '../constants';
import { 
  Clock, 
  Search, 
  Filter, 
  MessageSquare, 
  Upload, 
  CheckCircle2, 
  PlusCircle, 
  UserPlus,
  ArrowLeft
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

const ACTIVITIES = [
  { id: 1, user: MOCK_USERS[1], action: 'commented on', target: 'Design System Audit', time: '2 mins ago', type: 'comment' },
  { id: 2, user: MOCK_USERS[2], action: 'uploaded', target: 'Brand_Guidelines.pdf', time: '1 hour ago', type: 'upload' },
  { id: 3, user: MOCK_USERS[3], action: 'completed', target: 'Fix Navigation Bug', time: '3 hours ago', type: 'complete' },
  { id: 4, user: MOCK_USERS[0], action: 'created', target: 'Mobile App V2', time: '5 hours ago', type: 'create' },
  { id: 5, user: MOCK_USERS[1], action: 'assigned', target: 'Jordan Smith', time: 'Yesterday', type: 'assign' },
  { id: 6, user: MOCK_USERS[2], action: 'updated status of', target: 'Q1 Campaign', time: 'Yesterday', type: 'update' },
  { id: 7, user: MOCK_USERS[0], action: 'invited', target: 'New Team Member', time: '2 days ago', type: 'invite' },
  { id: 8, user: MOCK_USERS[3], action: 'archived', target: 'Old Documentation', time: '3 days ago', type: 'archive' },
];

const getIcon = (type: string) => {
  switch (type) {
    case 'comment': return <MessageSquare className="w-4 h-4 text-brand-purple" />;
    case 'upload': return <Upload className="w-4 h-4 text-brand-green" />;
    case 'complete': return <CheckCircle2 className="w-4 h-4 text-success-text" />;
    case 'create': return <PlusCircle className="w-4 h-4 text-brand-orange" />;
    case 'invite': return <UserPlus className="w-4 h-4 text-brand-purple" />;
    default: return <Clock className="w-4 h-4 text-neutral-400" />;
  }
};

export const History = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold">Activity History</h1>
            <p className="text-neutral-500">Track all changes and updates across your workspace.</p>
          </div>
        </div>
        <Button variant="secondary">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <input 
          type="text" 
          placeholder="Search activity..." 
          className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all outline-none"
        />
      </div>

      <Card noPadding>
        <div className="divide-y divide-neutral-100">
          {ACTIVITIES.map((activity, i) => (
            <motion.div 
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-4 p-6 hover:bg-neutral-50 transition-colors"
            >
              <div className="relative">
                <Avatar src={activity.user.avatar} name={activity.user.name} size="md" />
                <div className="absolute -bottom-1 -right-1 bg-neutral-0 rounded-full p-1 shadow-sm border border-neutral-100">
                  {getIcon(activity.type)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm">
                    <span className="font-bold text-neutral-900">{activity.user.name}</span>
                    <span className="text-neutral-500"> {activity.action} </span>
                    <span className="font-bold text-brand-purple">{activity.target}</span>
                  </p>
                  <span className="text-xs font-bold text-neutral-400 uppercase whitespace-nowrap">{activity.time}</span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">Engineering Department • ProjectFlow Workspace</p>
                
                {activity.type === 'comment' && (
                  <div className="mt-3 p-3 bg-neutral-100 rounded-lg text-sm text-neutral-600 italic border-l-4 border-brand-purple">
                    "I've reviewed the latest changes and they look great. Let's move forward with the implementation."
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      <div className="flex justify-center pt-4">
        <Button variant="secondary">Load More Activity</Button>
      </div>
    </div>
  );
};
