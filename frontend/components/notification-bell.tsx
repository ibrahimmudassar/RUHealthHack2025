"use client";

import React from 'react';
import { 
  Badge, 
  Button, 
  Popover, 
  PopoverTrigger, 
  PopoverContent,
  Divider
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { mockNotifications } from '../data/mock-events';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'event' | 'system' | 'update';
}

export const NotificationBell: React.FC = () => {
  const [notifications, setNotifications] = React.useState<Notification[]>(mockNotifications);
  const [isOpen, setIsOpen] = React.useState(false);
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };
  
  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };
  
  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'event':
        return 'lucide:calendar';
      case 'system':
        return 'lucide:bell';
      case 'update':
        return 'lucide:refresh-cw';
      default:
        return 'lucide:bell';
    }
  };
  
  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'event':
        return 'primary';
      case 'system':
        return 'warning';
      case 'update':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Popover placement="bottom" isOpen={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger>
        <Button 
          isIconOnly 
          variant="light" 
          className="relative"
          aria-label="Notifications"
        >
          <Icon icon="lucide:bell" className="h-5 w-5 text-default-500" />
          {unreadCount > 0 && (
            <Badge 
              content={unreadCount} 
              color="danger" 
              shape="circle" 
              size="sm"
              className="absolute -top-1 -right-1"
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="px-4 py-3 flex items-center justify-between">
          <h3 className="text-md font-medium">Notifications</h3>
          {unreadCount > 0 && (
            <Button 
              size="sm" 
              variant="light" 
              onPress={markAllAsRead}
              className="text-xs"
            >
              Mark all as read
            </Button>
          )}
        </div>
        
        <Divider />
        
        <div className="max-h-96 overflow-y-auto">
          {notifications.length > 0 ? (
            <div>
              {notifications.map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className={`px-4 py-3 border-b border-divider last:border-b-0 ${!notification.read ? 'bg-primary-50 dark:bg-primary-900/10' : ''}`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start">
                    <div className={`bg-${getNotificationColor(notification.type)}/10 rounded-full p-2 mr-3 flex-shrink-0`}>
                      <Icon 
                        icon={getNotificationIcon(notification.type)} 
                        className={`h-4 w-4 text-${getNotificationColor(notification.type)}`} 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <p className="text-sm font-medium text-foreground truncate">
                          {notification.title}
                        </p>
                        <span className="text-xs text-default-400 ml-2 flex-shrink-0">
                          {notification.time}
                        </span>
                      </div>
                      <p className="text-xs text-default-500 mt-1">
                        {notification.message}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="ml-2 flex-shrink-0">
                        <div className="h-2 w-2 rounded-full bg-primary"></div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Icon 
                icon="lucide:check-circle" 
                className="h-12 w-12 text-default-300 mb-2" 
              />
              <p className="text-default-500">No new notifications</p>
            </div>
          )}
        </div>
        
        <Divider />
        
        <div className="px-4 py-2">
          <Button 
            size="sm" 
            variant="flat" 
            color="primary" 
            className="w-full"
            onPress={() => setIsOpen(false)}
          >
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};