"use client";

import React from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Chip,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  addToast,
  Switch
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { useData } from '../contexts/DataContext';
import { useRole } from '../contexts/RoleContext';

export const DataManagement: React.FC = () => {
  const { uploadedDocuments, removeDocument, clearAllDocuments, allQuestions, allEvents, allCategories, allDepartments, showMockData, setShowMockData } = useData();
  const { role } = useRole();
  const [selectedDocId, setSelectedDocId] = React.useState<string | null>(null);
  const { isOpen: isDeleteModalOpen, onOpen: onDeleteModalOpen, onOpenChange: onDeleteModalOpenChange } = useDisclosure();
  const { isOpen: isClearModalOpen, onOpen: onClearModalOpen, onOpenChange: onClearModalOpenChange } = useDisclosure();

  const handleDeleteDocument = () => {
    if (selectedDocId) {
      removeDocument(selectedDocId);
      addToast({
        title: 'Document Removed',
        description: 'The document has been successfully removed from the knowledge base.',
        severity: 'success'
      });
      setSelectedDocId(null);
      onDeleteModalOpenChange();
    }
  };

  const handleClearAll = () => {
    clearAllDocuments();
    addToast({
      title: 'All Documents Cleared',
      description: 'All uploaded documents have been removed from the knowledge base.',
      severity: 'success'
    });
    onClearModalOpenChange();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const selectedDoc = uploadedDocuments.find(doc => doc.id === selectedDocId);

  // Restrict to admin only
  if (role !== 'admin') {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardBody className="p-12 text-center">
              <Icon icon="lucide:shield-alert" className="h-16 w-16 text-warning mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-foreground mb-2">
                Admin Access Required
              </h2>
              <p className="text-default-600 max-w-md mx-auto mb-4">
                Data management is restricted to administrators only. Please switch to Admin mode to access this feature.
              </p>
              <Chip color="warning" variant="flat">
                Current Role: Physician
              </Chip>
            </CardBody>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Data Management
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          View and manage your uploaded documents. Monitor the knowledge base content and remove documents as needed.
        </p>
      </motion.div>

      {/* Settings Card */}
      {uploadedDocuments.length > 0 && (
        <Card>
          <CardBody className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-medium mb-1">Display Settings</h3>
                <p className="text-xs text-default-500">
                  Control what data is shown in the app
                </p>
              </div>
              <Switch
                isSelected={showMockData}
                onValueChange={setShowMockData}
                classNames={{
                  wrapper: "mr-0"
                }}
              >
                <span className="text-sm">Show sample data</span>
              </Switch>
            </div>
            <div className="mt-3 p-3 bg-default-100 rounded-medium">
              <div className="flex items-start gap-2">
                <Icon icon="lucide:info" className="h-4 w-4 text-default-500 mt-0.5" />
                <p className="text-xs text-default-600">
                  {showMockData 
                    ? "Currently showing both sample and uploaded data. Toggle off to see only your uploaded data."
                    : "Currently showing only your uploaded data. Toggle on to include sample data for reference."}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardBody className="p-6 text-center">
            <Icon icon="lucide:file-text" className="h-8 w-8 text-primary mx-auto mb-2" />
            <h3 className="text-2xl font-bold text-foreground">{uploadedDocuments.length}</h3>
            <p className="text-sm text-default-600">Documents</p>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-6 text-center">
            <Icon icon="lucide:help-circle" className="h-8 w-8 text-success mx-auto mb-2" />
            <h3 className="text-2xl font-bold text-foreground">{allQuestions.length}</h3>
            <p className="text-sm text-default-600">Questions</p>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-6 text-center">
            <Icon icon="lucide:calendar" className="h-8 w-8 text-warning mx-auto mb-2" />
            <h3 className="text-2xl font-bold text-foreground">{allEvents.length}</h3>
            <p className="text-sm text-default-600">Events</p>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-6 text-center">
            <Icon icon="lucide:folder" className="h-8 w-8 text-secondary mx-auto mb-2" />
            <h3 className="text-2xl font-bold text-foreground">{allCategories.length}</h3>
            <p className="text-sm text-default-600">Categories</p>
          </CardBody>
        </Card>
      </div>

      {/* Documents List */}
      <Card>
        <CardHeader className="px-6 py-4">
          <div className="flex justify-between items-center w-full">
            <h3 className="text-lg font-medium">Uploaded Documents</h3>
            {uploadedDocuments.length > 0 && (
              <Button
                color="danger"
                variant="flat"
                size="sm"
                onPress={onClearModalOpen}
                startContent={<Icon icon="lucide:trash-2" />}
              >
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>
        <CardBody className="px-6 py-4">
          {uploadedDocuments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Icon
                icon="lucide:inbox"
                className="h-16 w-16 text-default-300 mb-4"
              />
              <h4 className="text-lg font-medium text-foreground mb-2">
                No Documents Uploaded
              </h4>
              <p className="text-default-500 max-w-md">
                Upload Word documents in the Data Import tab to build your knowledge base.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {uploadedDocuments.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className="border border-default-200 rounded-medium p-4 hover:border-primary/50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="bg-primary/10 rounded-full p-2">
                          <Icon icon="lucide:file-text" className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground mb-1">{doc.fileName}</h4>
                          <p className="text-xs text-default-500 mb-2">
                            Uploaded on {formatDate(doc.uploadDate)}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Chip size="sm" variant="flat" color="success">
                              {doc.data.questions?.length || 0} questions
                            </Chip>
                            <Chip size="sm" variant="flat" color="warning">
                              {doc.data.events?.length || 0} events
                            </Chip>
                            <Chip size="sm" variant="flat" color="secondary">
                              {doc.data.categories?.length || 0} categories
                            </Chip>
                            <Chip size="sm" variant="flat" color="primary">
                              {doc.data.departments?.length || 0} departments
                            </Chip>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        onPress={() => {
                          setSelectedDocId(doc.id);
                          onDeleteModalOpen();
                        }}
                        aria-label="Delete document"
                      >
                        <Icon icon="lucide:trash-2" className="h-4 w-4 text-danger" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Categories & Departments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">Categories</h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            {allCategories.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {allCategories.map(category => (
                  <Chip key={category} size="sm" variant="flat">
                    {category}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-default-500 text-sm">No categories available</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">Departments</h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            {allDepartments.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {allDepartments.map(dept => (
                  <Chip key={dept} size="sm" variant="flat" color="primary">
                    {dept}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-default-500 text-sm">No departments available</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Delete Document Modal */}
      <Modal isOpen={isDeleteModalOpen} onOpenChange={onDeleteModalOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Delete Document
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-danger/10 rounded-medium">
                    <Icon icon="lucide:alert-triangle" className="h-6 w-6 text-danger" />
                    <p className="text-sm">
                      Are you sure you want to delete this document? This action cannot be undone.
                    </p>
                  </div>
                  {selectedDoc && (
                    <div className="p-3 bg-default-100 rounded-medium">
                      <p className="font-medium mb-1">{selectedDoc.fileName}</p>
                      <p className="text-xs text-default-600">
                        Uploaded on {formatDate(selectedDoc.uploadDate)}
                      </p>
                    </div>
                  )}
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="default" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="danger" onPress={handleDeleteDocument}>
                  Delete
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Clear All Modal */}
      <Modal isOpen={isClearModalOpen} onOpenChange={onClearModalOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Clear All Documents
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-danger/10 rounded-medium">
                    <Icon icon="lucide:alert-triangle" className="h-6 w-6 text-danger" />
                    <p className="text-sm">
                      This will permanently delete all {uploadedDocuments.length} uploaded documents. This action cannot be undone.
                    </p>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="default" variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="danger" onPress={handleClearAll}>
                  Clear All
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

