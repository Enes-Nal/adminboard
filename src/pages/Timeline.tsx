import React from 'react';
import { Card, Button, Badge, Avatar } from '../components/UI';
import { MOCK_USERS } from '../constants';
import { 
  CheckCircle2, 
  MessageSquare, 
  Paperclip, 
  PlusCircle, 
  UserPlus, 
  FileUp,
  Clock
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const TIMELINE_EVENTS = [
  { id: 1, type: 'task_created', user: MOCK_USERS[0], target: 'Design System Audit', time: '2 hours ago', icon: PlusCircle, color: 'text-brand-purple' },
  { id: 2, type: 'comment_added', user: MOCK_USERS[1], target: 'Mobile App V2', time: '4 hours ago', icon: MessageSquare, color: 'text-brand-orange' },
  { id: 3, type: 'file_uploaded', user: MOCK_USERS[2], target: 'Brand_Guidelines.pdf', time: 'Yesterday', icon: FileUp, color: 'text-brand-green' },
  { id: 4, type: 'user_assigned', user: MOCK_USERS[0], target: 'Jordan Smith', time: 'Yesterday', icon: UserPlus, color: 'text-neutral-900' },
  { id: 5, type: 'task_completed', user: MOCK_USERS[3], target: 'Fix Navigation Bug', time: '2 days ago', icon: CheckCircle2, color: 'text-success-text' },
];

export const Timeline = () => {
  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold">Timeline</h1>
        <p className="text-neutral-500">Chronological activity across your workspace.</p>
      </header>

      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-neutral-200 before:to-transparent">
        {TIMELINE_EVENTS.map((event, i) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
          >
            {/* Dot */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-neutral-0 bg-neutral-0 shadow-sm z-10 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
              <event.icon className={cn("w-5 h-5", event.color)} />
            </div>

            {/* Content */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl bg-neutral-0 border border-neutral-200 shadow-sm transition-all hover:shadow-md">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Avatar src={event.user.avatar} name={event.user.name} size="sm" className="w-6 h-6" />
                  <span className="text-xs font-bold text-neutral-900">{event.user.name}</span>
                </div>
                <time className="text-[10px] font-bold text-neutral-400 uppercase">{event.time}</time>
              </div>
              <p className="text-sm text-neutral-600">
                {event.type.replace('_', ' ')} <span className="font-bold text-neutral-900">{event.target}</span>
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
