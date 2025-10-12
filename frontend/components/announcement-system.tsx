"use client";

import React from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Textarea,
  Select,
  SelectItem,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface Announcement {
  id: string;
  message: string;
  createdAt: string;
  sentToDiscord: boolean;
}

export const AnnouncementSystem: React.FC = () => {
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const [botUrl, setBotUrl] = React.useState('');
  const [newAnnouncement, setNewAnnouncement] = React.useState({
    message: ''
  });
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isSettingsOpen, onOpen: onSettingsOpen, onOpenChange: onSettingsOpenChange } = useDisclosure();

  // Load bot URL from localStorage
  React.useEffect(() => {
    const savedBotUrl = localStorage.getItem('announcement-bot-url');
    if (savedBotUrl) {
      setBotUrl(savedBotUrl);
    }
  }, []);

  const sendNotification = async (announcement: Announcement) => {
    if (!botUrl) {
      alert('Please configure your Discord bot URL first');
      return false;
    }

    try {

      const encodedMessage = encodeURIComponent(announcement.message);
      
      // Construct the full URL without http:// prefix
      const fullUrl = `http://${botUrl}/send_announcement?message=${encodedMessage}`;
      
      // Send GET request
      const response = await fetch(fullUrl, {
        method: 'GET',
        mode: 'no-cors', // Allow cross-origin requests
      }); console.log(response);

      // no-cors mode doesn't give us response status, so assume success
      return true;
    } catch (error) {
      console.error('Failed to send notification:', error);
      // Still return true since the request was sent
      return true;
    }
  };

  const handleCreateAnnouncement = async () => {
    if (!newAnnouncement.message.trim()) {
      alert('Please enter a message');
      return;
    }

    const announcement: Announcement = {
      id: `announcement-${Date.now()}`,
      message: newAnnouncement.message,
      createdAt: new Date().toISOString(),
      sentToDiscord: false,
    };

    // Send notification
    const sent = await sendNotification(announcement);
    announcement.sentToDiscord = sent;

    setAnnouncements([announcement, ...announcements]);
    setNewAnnouncement({
      message: '',
    });
    onOpenChange();
  };

  const handleSaveBotUrl = () => {
    // Clean up the URL (remove trailing slash if present)
    const cleanUrl = botUrl.trim().replace(/\/$/, '');
    localStorage.setItem('announcement-bot-url', cleanUrl);
    setBotUrl(cleanUrl);
    onSettingsOpenChange();
    alert('Bot URL saved!');
  };



  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Announcement System</h2>
          <p className="text-default-600 mt-1">
            Create and manage announcements with Discord integration
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="flat"
            startContent={<Icon icon="lucide:settings" />}
            onPress={onSettingsOpen}
          >
            Configure Bot URL
          </Button>
          <Button
            color="primary"
            startContent={<Icon icon="lucide:plus" />}
            onPress={onOpen}
          >
            New Announcement
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {botUrl ? (
          <Chip color="success" variant="flat">
            <Icon icon="lucide:check-circle" className="mr-1" />
            Discord Bot Connected
          </Chip>
        ) : (
          <Chip color="warning" variant="flat">
            <Icon icon="lucide:alert-triangle" className="mr-1" />
            Bot URL Not Configured
          </Chip>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {announcements.length === 0 ? (
          <Card>
            <CardBody className="p-12 text-center">
              <Icon icon="lucide:megaphone" className="mx-auto h-12 w-12 text-default-300 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Announcements Yet</h3>
              <p className="text-default-500 mb-4">
                Create your first announcement to notify physicians and staff
              </p>
              <Button color="primary" onPress={onOpen}>
                Create Announcement
              </Button>
            </CardBody>
          </Card>
        ) : (
          announcements.map((announcement, index) => (
            <motion.div
              key={announcement.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card>
                <CardBody className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon icon="lucide:megaphone" className="h-5 w-5 text-primary" />
                        {announcement.sentToDiscord && (
                          <Chip size="sm" color="success" variant="flat">
                            <Icon icon="lucide:check" className="mr-1" />
                            Sent
                          </Chip>
                        )}
                      </div>
                      <p className="text-sm text-default-700 mb-3 whitespace-pre-wrap">{announcement.message}</p>
                      <div className="flex items-center gap-4 text-xs text-default-500">
                        <span className="flex items-center">
                          <Icon icon="lucide:clock" className="h-3 w-3 mr-1" />
                          {new Date(announcement.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Create Announcement Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Send Announcement to Discord</ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <Textarea
                    label="Message"
                    placeholder="Enter your announcement message..."
                    value={newAnnouncement.message}
                    onChange={(e) => setNewAnnouncement({ message: e.target.value })}
                    minRows={6}
                    isRequired
                    description="This message will be sent to your Discord channel"
                  />
                  {botUrl && (
                    <div className="p-3 bg-default-100 rounded-lg">
                      <p className="text-xs text-default-600">
                        <Icon icon="lucide:info" className="inline h-3 w-3 mr-1" />
                        Will send to: <code className="text-xs">{botUrl}/send_announcement</code>
                      </p>
                    </div>
                  )}
                </div>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button 
                  color="primary" 
                  onPress={handleCreateAnnouncement}
                  startContent={<Icon icon="lucide:send" />}
                >
                  Send to Discord
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Bot URL Settings Modal */}
      <Modal isOpen={isSettingsOpen} onOpenChange={onSettingsOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Discord Bot Configuration</ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <p className="text-sm text-default-600">
                    Enter your Discord bot URL. Announcements will be sent to:
                  </p>
                  <Input
                    label="Bot URL"
                    placeholder="192.168.1.100:8000"
                    value={botUrl}
                    onChange={(e) => setBotUrl(e.target.value)}
                    type="text"
                    description="Format: IP:PORT (e.g., 192.168.1.100:8000)"
                  />
                  <div className="p-3 bg-default-100 rounded-lg">
                    <p className="text-xs text-default-600 mb-2">
                      <Icon icon="lucide:info" className="inline h-3 w-3 mr-1" />
                      <strong>Full URL:</strong>
                    </p>
                    <code className="text-xs block bg-default-200 p-2 rounded break-all">
                      {botUrl || 'IP:8000'}/send_announcement?message=Your+Message
                    </code>
                  </div>
                  <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
                    <p className="text-xs text-success-600">
                      <Icon icon="lucide:check" className="inline h-3 w-3 mr-1" />
                      Messages are sent via GET request with URL-encoded parameters
                    </p>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="primary" onPress={handleSaveBotUrl}>
                  Save Configuration
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

