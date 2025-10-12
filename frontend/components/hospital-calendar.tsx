"use client";

import React from 'react';
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Calendar, 
  Button, 
  Modal, 
  ModalContent, 
  ModalHeader, 
  ModalBody, 
  ModalFooter,
  useDisclosure,
  Input,
  Select,
  SelectItem,
  Textarea,
  Chip
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { parseDate, today, getLocalTimeZone } from '@internationalized/date';
import { useDateFormatter } from '@react-aria/i18n';
import { motion } from 'framer-motion';
import { useData } from '../contexts/DataContext';
import { mockOnboardingTasks } from '../data/mock-onboarding';
import { useRole } from '../contexts/RoleContext';

type DateValue = any; // Using any for simplicity, ideally would use proper type from @react-types/calendar

interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  department: string;
  description: string;
  type: 'rounds' | 'meeting' | 'training' | 'other';
  notifyBefore: number; // minutes
  isTask?: boolean;
  isCompleted?: boolean;
  estimatedTime?: number;
}

export const HospitalCalendar: React.FC = () => {
  const { allEvents, uploadedDocuments } = useData();
  const { taskStatuses } = useRole();
  const [value, setValue] = React.useState<DateValue>(today(getLocalTimeZone()));
  const [events, setEvents] = React.useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = React.useState<Event | null>(null);
  
  // Convert tasks to calendar events
  const taskEvents: Event[] = React.useMemo(() => {
    return mockOnboardingTasks.map(task => {
      const status = taskStatuses.get(task.id);
      const isCompleted = status?.isCompleted || false;
      
      return {
        id: `task-${task.id}`,
        title: task.title,
        date: task.dueDate || '',
        time: '09:00', // Default task time
        department: task.category,
        description: task.description,
        type: 'training' as const,
        notifyBefore: 60,
        isTask: true,
        isCompleted,
        estimatedTime: task.estimatedTime
      };
    });
  }, [taskStatuses]);
  
  // Update events when allEvents or tasks change
  React.useEffect(() => {
    const combinedEvents = [...(allEvents as Event[]), ...taskEvents];
    setEvents(combinedEvents);
  }, [allEvents, taskEvents]);
  const [newEvent, setNewEvent] = React.useState<Partial<Event>>({
    title: '',
    date: today(getLocalTimeZone()).toString(),
    time: '08:00',
    department: 'General Medicine',
    description: '',
    type: 'meeting',
    notifyBefore: 30
  });
  
  const { isOpen: isEventModalOpen, onOpen: onEventModalOpen, onOpenChange: onEventModalOpenChange } = useDisclosure();
  const { isOpen: isAddModalOpen, onOpen: onAddModalOpen, onOpenChange: onAddModalOpenChange } = useDisclosure();
  
  const dateFormatter = useDateFormatter({ dateStyle: 'full' });
  
  const handleDateChange = (date: DateValue) => {
    setValue(date);
  };
  
  const getEventsForDate = (date: DateValue) => {
    const dateStr = date.toString();
    return events.filter(event => event.date === dateStr);
  };
  
  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    onEventModalOpen();
  };
  
  const handleAddEvent = () => {
    if (newEvent.title && newEvent.date && newEvent.time) {
      const event: Event = {
        id: `event-${Date.now()}`,
        title: newEvent.title || '',
        date: newEvent.date || today(getLocalTimeZone()).toString(),
        time: newEvent.time || '08:00',
        department: newEvent.department || 'General Medicine',
        description: newEvent.description || '',
        type: (newEvent.type as Event['type']) || 'meeting',
        notifyBefore: newEvent.notifyBefore || 30
      };
      
      setEvents([...events, event]);
      setNewEvent({
        title: '',
        date: today(getLocalTimeZone()).toString(),
        time: '08:00',
        department: 'General Medicine',
        description: '',
        type: 'meeting',
        notifyBefore: 30
      });
      onAddModalOpenChange();
    }
  };
  
  const selectedDateEvents = getEventsForDate(value);
  
  const getEventTypeIcon = (type: Event['type']) => {
    switch (type) {
      case 'rounds':
        return 'lucide:stethoscope';
      case 'meeting':
        return 'lucide:users';
      case 'training':
        return 'lucide:graduation-cap';
      default:
        return 'lucide:calendar';
    }
  };
  
  const getEventTypeColor = (type: Event['type']) => {
    switch (type) {
      case 'rounds':
        return 'primary';
      case 'meeting':
        return 'secondary';
      case 'training':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Hospital Schedule Calendar
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          View and manage hospital rounds, meetings, and training sessions. Set notifications for important events.
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader className="px-6 py-4">
            <div className="flex justify-between items-center w-full">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-medium">Calendar</h3>
                {uploadedDocuments.length > 0 && (
                  <Chip size="sm" color="success" variant="flat">
                    {events.length} events
                  </Chip>
                )}
              </div>
              <Button 
                isIconOnly 
                variant="light" 
                onPress={onAddModalOpen}
                aria-label="Add event"
              >
                <Icon icon="lucide:plus" className="h-5 w-5" />
              </Button>
            </div>
          </CardHeader>
          <CardBody className="px-4 py-0 pb-4">
            <Calendar 
              aria-label="Hospital Calendar"
              value={value}
              onChange={handleDateChange}
            />
          </CardBody>
        </Card>
        
        <Card className="lg:col-span-2">
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">
              Events for {dateFormatter.format(new Date(value.toString().replace(/-/g, '/')))}
            </h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            {selectedDateEvents.length > 0 ? (
              <div className="space-y-4">
                {selectedDateEvents.map((event) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`border ${event.isTask && event.isCompleted ? 'border-success/30 bg-success/5' : 'border-default-200'} rounded-medium p-4 hover:border-primary/50 transition-colors cursor-pointer`}
                    onClick={() => handleEventClick(event)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-start">
                        <div className={`bg-${getEventTypeColor(event.type)}/10 rounded-full p-2 mr-3`}>
                          <Icon 
                            icon={event.isTask && event.isCompleted ? 'lucide:check-circle' : getEventTypeIcon(event.type)} 
                            className={`h-5 w-5 text-${event.isTask && event.isCompleted ? 'success' : getEventTypeColor(event.type)}`} 
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-foreground">{event.title}</h4>
                            {event.isTask && (
                              <Chip size="sm" color="warning" variant="flat">
                                Task
                              </Chip>
                            )}
                          </div>
                          <div className="flex items-center mt-1 flex-wrap gap-2">
                            <span className="flex items-center text-sm text-default-600">
                              <Icon icon="lucide:clock" className="h-3 w-3 text-default-500 mr-1" />
                              {event.time}
                            </span>
                            <span className="text-default-400">•</span>
                            <span className="text-sm text-default-600">{event.department}</span>
                            {event.isTask && event.estimatedTime && (
                              <>
                                <span className="text-default-400">•</span>
                                <span className="text-sm text-primary">
                                  {event.estimatedTime < 60 
                                    ? `${event.estimatedTime} min` 
                                    : `${Math.floor(event.estimatedTime / 60)}h${event.estimatedTime % 60 ? ` ${event.estimatedTime % 60}m` : ''}`
                                  }
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <Chip 
                        size="sm" 
                        color={event.isTask && event.isCompleted ? 'success' : getEventTypeColor(event.type)}
                        variant="flat"
                      >
                        {event.isTask && event.isCompleted ? 'Completed' : event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                      </Chip>
                    </div>
                    {event.description && (
                      <p className="mt-2 text-sm text-default-600 line-clamp-2">{event.description}</p>
                    )}
                    <div className="mt-2 flex items-center text-xs text-default-500">
                      <Icon icon="lucide:bell" className="h-3 w-3 mr-1" />
                      <span>Notification: {event.notifyBefore} minutes before</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Icon 
                  icon="lucide:calendar-x" 
                  className="h-12 w-12 text-default-300 mb-4" 
                />
                <h4 className="text-lg font-medium text-foreground mb-2">
                  No events scheduled
                </h4>
                <p className="text-default-500 max-w-md mb-6">
                  There are no events scheduled for this date. Click the button below to add a new event.
                </p>
                <Button color="primary" onPress={onAddModalOpen}>
                  Add Event
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
      
      {/* Event Details Modal */}
      <Modal isOpen={isEventModalOpen} onOpenChange={onEventModalOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span>{selectedEvent?.title}</span>
                  {selectedEvent?.isTask && (
                    <Chip 
                      size="sm" 
                      color={selectedEvent.isCompleted ? "success" : "warning"} 
                      variant="flat"
                    >
                      {selectedEvent.isCompleted ? 'Completed Task' : 'Pending Task'}
                    </Chip>
                  )}
                </div>
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <Icon icon="lucide:calendar" className="h-5 w-5 text-default-500 mr-2" />
                    <span>{dateFormatter.format(new Date(selectedEvent?.date?.replace(/-/g, '/') || ''))}</span>
                  </div>
                  
                  {selectedEvent?.isTask && selectedEvent.estimatedTime && (
                    <div className="flex items-center">
                      <Icon icon="lucide:timer" className="h-5 w-5 text-default-500 mr-2" />
                      <span>
                        Estimated Time: {selectedEvent.estimatedTime < 60 
                          ? `${selectedEvent.estimatedTime} minutes` 
                          : `${Math.floor(selectedEvent.estimatedTime / 60)} hour${Math.floor(selectedEvent.estimatedTime / 60) > 1 ? 's' : ''}${selectedEvent.estimatedTime % 60 ? ` ${selectedEvent.estimatedTime % 60} minutes` : ''}`
                        }
                      </span>
                    </div>
                  )}
                  <div className="flex items-center">
                    <Icon icon="lucide:clock" className="h-5 w-5 text-default-500 mr-2" />
                    <span>{selectedEvent?.time}</span>
                  </div>
                  <div className="flex items-center">
                    <Icon icon="lucide:building" className="h-5 w-5 text-default-500 mr-2" />
                    <span>{selectedEvent?.department}</span>
                  </div>
                  <div className="flex items-center">
                    <Icon icon="lucide:tag" className="h-5 w-5 text-default-500 mr-2" />
                    {selectedEvent?.type && (
                      <Chip 
                        size="sm" 
                        color={getEventTypeColor(selectedEvent.type)}
                        variant="flat"
                      >
                        {selectedEvent.type.charAt(0).toUpperCase() + selectedEvent.type.slice(1)}
                      </Chip>
                    )}
                  </div>
                  <div className="flex items-center">
                    <Icon icon="lucide:bell" className="h-5 w-5 text-default-500 mr-2" />
                    <span>Notification {selectedEvent?.notifyBefore} minutes before</span>
                  </div>
                  {selectedEvent?.description && (
                    <div className="pt-2">
                      <h5 className="text-sm font-medium mb-1">Description</h5>
                      <p className="text-default-600">{selectedEvent?.description}</p>
                    </div>
                  )}
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
                <Button color="primary" onPress={onClose}>
                  Set Reminder
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      
      {/* Add Event Modal */}
      <Modal isOpen={isAddModalOpen} onOpenChange={onAddModalOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Add New Event
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <Input
                    label="Event Title"
                    placeholder="Enter event title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                    isRequired
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="date"
                      label="Date"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                      isRequired
                    />
                    
                    <Input
                      type="time"
                      label="Time"
                      value={newEvent.time}
                      onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                      isRequired
                    />
                  </div>
                  
                  <Select
                    label="Department"
                    placeholder="Select department"
                    selectedKeys={[newEvent.department || '']}
                    onChange={(e) => setNewEvent({...newEvent, department: e.target.value})}
                  >
                    <SelectItem key="Emergency Medicine">Emergency Medicine</SelectItem>
                    <SelectItem key="General Medicine">General Medicine</SelectItem>
                    <SelectItem key="Surgery">Surgery</SelectItem>
                    <SelectItem key="Pediatrics">Pediatrics</SelectItem>
                    <SelectItem key="Obstetrics">Obstetrics</SelectItem>
                    <SelectItem key="Cardiology">Cardiology</SelectItem>
                    <SelectItem key="Neurology">Neurology</SelectItem>
                    <SelectItem key="Oncology">Oncology</SelectItem>
                    <SelectItem key="Radiology">Radiology</SelectItem>
                    <SelectItem key="Administration">Administration</SelectItem>
                  </Select>
                  
                  <Select
                    label="Event Type"
                    placeholder="Select event type"
                    selectedKeys={[newEvent.type || '']}
                    onChange={(e) => setNewEvent({...newEvent, type: e.target.value as Event['type']})}
                  >
                    <SelectItem key="rounds">Rounds</SelectItem>
                    <SelectItem key="meeting">Meeting</SelectItem>
                    <SelectItem key="training">Training</SelectItem>
                    <SelectItem key="other">Other</SelectItem>
                  </Select>
                  
                  <Select
                    label="Notification"
                    placeholder="Notify before event"
                    selectedKeys={[newEvent.notifyBefore?.toString() || '30']}
                    onChange={(e) => setNewEvent({...newEvent, notifyBefore: parseInt(e.target.value)})}
                  >
                    <SelectItem key="15">15 minutes before</SelectItem>
                    <SelectItem key="30">30 minutes before</SelectItem>
                    <SelectItem key="60">1 hour before</SelectItem>
                    <SelectItem key="120">2 hours before</SelectItem>
                    <SelectItem key="1440">1 day before</SelectItem>
                  </Select>
                  
                  <Textarea
                    label="Description"
                    placeholder="Enter event description"
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  />
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" onPress={handleAddEvent}>
                  Add Event
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};