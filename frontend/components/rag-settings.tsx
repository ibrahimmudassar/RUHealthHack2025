"use client";

import React from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Card,
  CardBody,
  Chip,
  addToast
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { getRAGService, initializeRAG, clearRAGKey } from '../utils/rag-service';

interface RAGSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RAGSettings: React.FC<RAGSettingsProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = React.useState('');
  const [isConfigured, setIsConfigured] = React.useState(false);
  const [chunkCount, setChunkCount] = React.useState(0);

  React.useEffect(() => {
    const ragService = getRAGService();
    setIsConfigured(ragService.isAvailable());
    setChunkCount(ragService.getChunkCount());
  }, [isOpen]);

  const handleSave = () => {
    if (!apiKey.trim()) {
      addToast({
        title: 'Invalid API Key',
        description: 'Please enter a valid OpenAI API key',
        severity: 'danger'
      });
      return;
    }

    try {
      initializeRAG(apiKey);
      setIsConfigured(true);
      setApiKey('');
      
      addToast({
        title: 'RAG Configured',
        description: 'OpenAI API key saved successfully. RAG search is now enabled!',
        severity: 'success'
      });
      
      onClose();
    } catch (error) {
      addToast({
        title: 'Configuration Error',
        description: error instanceof Error ? error.message : 'Failed to configure RAG',
        severity: 'danger'
      });
    }
  };

  const handleClear = () => {
    clearRAGKey();
    setIsConfigured(false);
    
    addToast({
      title: 'RAG Disabled',
      description: 'OpenAI API key cleared. Traditional search will be used.',
      severity: 'warning'
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Icon icon="lucide:brain-circuit" className="h-6 w-6 text-primary" />
                <span>RAG (AI Search) Settings</span>
              </div>
            </ModalHeader>
            <ModalBody>
              <div className="space-y-4">
                {/* Status Card */}
                <Card>
                  <CardBody className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-sm font-medium mb-1">RAG Status</h4>
                        <p className="text-xs text-default-500">
                          {isConfigured ? 'AI-powered search enabled' : 'Traditional keyword search only'}
                        </p>
                      </div>
                      <Chip
                        color={isConfigured ? 'success' : 'warning'}
                        variant="flat"
                        startContent={
                          <Icon
                            icon={isConfigured ? 'lucide:check-circle' : 'lucide:alert-circle'}
                            className="h-4 w-4"
                          />
                        }
                      >
                        {isConfigured ? 'Enabled' : 'Disabled'}
                      </Chip>
                    </div>
                    
                    {isConfigured && chunkCount > 0 && (
                      <div className="mt-3 p-3 bg-success/10 rounded-medium">
                        <div className="flex items-center gap-2">
                          <Icon icon="lucide:database" className="h-4 w-4 text-success" />
                          <span className="text-sm text-success">
                            {chunkCount} content chunks indexed for RAG search
                          </span>
                        </div>
                      </div>
                    )}
                  </CardBody>
                </Card>

                {/* What is RAG */}
                <div className="p-4 bg-primary/5 rounded-medium">
                  <div className="flex items-start gap-3">
                    <Icon icon="lucide:info" className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium mb-1">What is RAG?</h4>
                      <p className="text-xs text-default-600 mb-2">
                        RAG (Retrieval Augmented Generation) uses AI to provide intelligent, context-aware answers
                        based on your uploaded documents. Instead of just keyword matching, RAG understands meaning
                        and generates comprehensive responses.
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Chip size="sm" variant="flat" color="primary">
                          Semantic Search
                        </Chip>
                        <Chip size="sm" variant="flat" color="primary">
                          AI-Generated Answers
                        </Chip>
                        <Chip size="sm" variant="flat" color="primary">
                          Source Citation
                        </Chip>
                      </div>
                    </div>
                  </div>
                </div>

                {/* API Key Input */}
                {!isConfigured ? (
                  <div className="space-y-3">
                    <Input
                      label="OpenAI API Key"
                      placeholder="sk-..."
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      startContent={<Icon icon="lucide:key" className="text-default-400" />}
                      description="Enter your OpenAI API key to enable RAG search"
                    />
                    
                    <div className="p-3 bg-warning/10 rounded-medium">
                      <div className="flex items-start gap-2">
                        <Icon icon="lucide:shield" className="h-4 w-4 text-warning mt-0.5" />
                        <div className="text-xs text-default-600">
                          <p className="font-medium text-warning mb-1">Security Note</p>
                          <p>
                            Your API key is stored locally in your browser and never sent to our servers.
                            Only OpenAI will receive your key for authentication.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-default-100 rounded-medium">
                      <p className="text-xs text-default-600 mb-2">
                        <strong>Don't have an API key?</strong>
                      </p>
                      <ol className="text-xs text-default-600 space-y-1 ml-4 list-decimal">
                        <li>Visit <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">platform.openai.com/api-keys</a></li>
                        <li>Sign up or log in to your OpenAI account</li>
                        <li>Click "Create new secret key"</li>
                        <li>Copy the key and paste it above</li>
                      </ol>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-4 bg-success/10 rounded-medium">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon icon="lucide:check-circle-2" className="h-5 w-5 text-success" />
                          <div>
                            <p className="text-sm font-medium text-success">API Key Configured</p>
                            <p className="text-xs text-default-600">RAG search is active</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          color="danger"
                          variant="flat"
                          onPress={handleClear}
                          startContent={<Icon icon="lucide:trash-2" />}
                        >
                          Clear Key
                        </Button>
                      </div>
                    </div>

                    <div className="p-3 bg-default-100 rounded-medium">
                      <h4 className="text-sm font-medium mb-2">How it works:</h4>
                      <ol className="text-xs text-default-600 space-y-1 ml-4 list-decimal">
                        <li>When you search, we find relevant sections from your uploaded documents</li>
                        <li>Those sections are sent to OpenAI's GPT model</li>
                        <li>The AI generates a comprehensive answer based on your documents</li>
                        <li>Sources are cited so you can verify the information</li>
                      </ol>
                    </div>
                  </div>
                )}
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={onClose}>
                Close
              </Button>
              {!isConfigured && (
                <Button
                  color="primary"
                  onPress={handleSave}
                  startContent={<Icon icon="lucide:save" />}
                  isDisabled={!apiKey.trim()}
                >
                  Save API Key
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

