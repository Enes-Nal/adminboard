import React from 'react';
import { Card, Button, Badge, Avatar } from '../components/UI';
import { MOCK_NOTIFICATIONS } from '../constants';
import { Check, Trash2, MessageSquare, Briefcase, CheckSquare, Bell } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export const Inbox = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Inbox</h1>
          <p className="text-sm text-neutral-500">Stay updated with your latest notifications.</p>
        </div>
        <Button variant="secondary" size="sm" className="w-full sm:w-auto">Mark all as read</Button>
      </header>

      <div className="space-y-3">
        {MOCK_NOTIFICATIONS.map((notif, i) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className={cn("p-4 transition-all hover:shadow-md cursor-pointer group", !notif.read && "border-l-4 border-l-brand-purple")}>
              <div className="flex items-start gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  notif.type === 'comment' ? 'bg-brand-orange/10 text-brand-orange' :
                  notif.type === 'task' ? 'bg-brand-purple/10 text-brand-purple' :
                  'bg-neutral-100 text-neutral-500'
                )}>
                  {notif.type === 'comment' && <MessageSquare className="w-5 h-5" />}
                  {notif.type === 'task' && <CheckSquare className="w-5 h-5" />}
                  {notif.type === 'system' && <Bell className="w-5 h-5" />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={cn("text-sm font-bold", !notif.read ? "text-neutral-900" : "text-neutral-600")}>{notif.title}</h4>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase">{notif.timestamp}</span>
                  </div>
                  <p className="text-sm text-neutral-500 line-clamp-2">{notif.message}</p>
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!notif.read && (
                    <button className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-500" title="Mark as read">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button className="p-2 hover:bg-error-bg/20 rounded-lg text-error-text" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
