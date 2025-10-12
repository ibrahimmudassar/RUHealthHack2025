"use client";

import React from 'react';
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Button, 
  Input, 
  Tabs, 
  Tab,
  Spinner,
  Progress,
  Divider,
  Chip,
  Select,
  SelectItem,
  Switch,
  Textarea,
  addToast
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { extractDocxContent } from '../utils/document-processor';
// import { performOCROnImages, combineTextAndOCR } from '../utils/ocr-processor';
import { parseDocumentText, ParsedData } from '../utils/data-parser';
import { useData } from '../contexts/DataContext';
import { useRole } from '../contexts/RoleContext';

export const DataImport: React.FC = () => {
  const { addDocument, uploadedDocuments } = useData();
  const { role } = useRole();
  const [activeTab, setActiveTab] = React.useState("file");
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [processingStatus, setProcessingStatus] = React.useState<string>("");
  const [apiUrl, setApiUrl] = React.useState("");
  const [apiKey, setApiKey] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [parsedData, setParsedData] = React.useState<ParsedData | null>(null);
  const [importHistory, setImportHistory] = React.useState([
    { id: 1, type: "API", source: "Hospital API", date: "2024-06-15", status: "success", records: 1245 },
    { id: 2, type: "File", source: "protocols.xlsx", date: "2024-06-10", status: "success", records: 532 },
    { id: 3, type: "API", source: "External API", date: "2024-06-05", status: "failed", records: 0 },
    { id: 4, type: "File", source: "departments.csv", date: "2024-05-28", status: "success", records: 42 },
  ]);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };
  
  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  
  // const processDocxFile = async (file: File): Promise<ParsedData> => {
  //   try {
  //     // Step 1: Extract text and images from Word document
  //     setProcessingStatus("Extracting document content...");
  //     setUploadProgress(10);
  //     const extractedContent = await extractDocxContent(file);
      
  //     // Step 2: Perform OCR on images
  //     setProcessingStatus("Processing images with OCR...");
  //     setUploadProgress(30);
  //     const ocrResults = await performOCROnImages(
  //       extractedContent.images,
  //       (current, total) => {
  //         const progress = 30 + (current / total) * 40;
  //         setUploadProgress(Math.round(progress));
  //       }
  //     );
      
  //     // Step 3: Combine text and OCR results
  //     setProcessingStatus("Combining text and OCR results...");
  //     setUploadProgress(70);
  //     const fullText = combineTextAndOCR(extractedContent.text, ocrResults);
      
  //     // Step 4: Parse and structure the data
  //     setProcessingStatus("Parsing and structuring data...");
  //     setUploadProgress(85);
  //     const parsedData = parseDocumentText(fullText, extractedContent.html);
      
  //     setUploadProgress(100);
  //     setProcessingStatus("Processing complete!");
      
  //     return parsedData;
  //   } catch (error) {
  //     console.error('Error processing document:', error);
  //     throw error;
  //   }
  // };
  
  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Add to history
          const newImport = {
            id: Date.now(),
            type: activeTab === "file" ? "File" : "API",
            source: activeTab === "file" ? (selectedFile?.name || "Unknown file") : apiUrl,
            date: new Date().toISOString().split('T')[0],
            status: "success",
            records: Math.floor(Math.random() * 1000) + 100
          };
          
          setImportHistory([newImport, ...importHistory]);
          setSelectedFile(null);
          
          addToast({
            title: "Import Successful",
            description: `Successfully imported ${newImport.records} records from ${newImport.source}`,
            severity: "success"
          });
          
          return 0;
        }
        return prev + 5;
      });
    }, 200);
  };
  
  const handleUpload = async () => {
    if (activeTab === "file" && selectedFile) {
      // Check if it's a Word document
      const isWordDoc = selectedFile.name.toLowerCase().endsWith('.docx');
      
      if (isWordDoc) {
        setIsUploading(true);
        setUploadProgress(0);
        setProcessingStatus("Starting document processing...");
        
        try {
          // const parsedData = await processDocxFile(selectedFile);
          setParsedData(parsedData);
          
          // Calculate total records
          const totalRecords = parsedData.questions.length + 
                              parsedData.categories.length + 
                              parsedData.departments.length + 
                              parsedData.events.length;
          
          // Save to data context
          addDocument(selectedFile.name, parsedData);
          
          // Add to history
          const newImport = {
            id: Date.now(),
            type: "File",
            source: selectedFile.name,
            date: new Date().toISOString().split('T')[0],
            status: "success",
            records: totalRecords
          };
          
          setImportHistory([newImport, ...importHistory]);
          
          // Download parsed data as JSON for review
          downloadParsedData(parsedData, selectedFile.name);
          
          addToast({
            title: "Document Processed & Saved",
            description: `Extracted ${totalRecords} items: ${parsedData.questions.length} questions, ${parsedData.categories.length} categories, ${parsedData.departments.length} departments, ${parsedData.events.length} events`,
            severity: "success"
          });
          
          setSelectedFile(null);
          setProcessingStatus("");
        } catch (error) {
          console.error('Error processing document:', error);
          
          const newImport = {
            id: Date.now(),
            type: "File",
            source: selectedFile.name,
            date: new Date().toISOString().split('T')[0],
            status: "failed",
            records: 0
          };
          
          setImportHistory([newImport, ...importHistory]);
          
          addToast({
            title: "Processing Failed",
            description: error instanceof Error ? error.message : "Failed to process document",
            severity: "danger"
          });
        } finally {
          setIsUploading(false);
          setUploadProgress(0);
        }
      } else {
        // For other file types, use the simulated upload
        simulateUpload();
      }
    } else if (activeTab === "api" && apiUrl) {
      simulateUpload();
    } else {
      addToast({
        title: "Import Error",
        description: activeTab === "file" 
          ? "Please select a file to upload" 
          : "Please enter a valid API URL",
        severity: "danger"
      });
    }
  };
  
  const downloadParsedData = (data: ParsedData, originalFileName: string) => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${originalFileName.replace('.docx', '')}_parsed.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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
                Data import is restricted to administrators only. Please switch to Admin mode to access this feature.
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
          Data Import
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          Import hospital protocols, workflows, and knowledge base data from files or external APIs.
        </p>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">Import Data</h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            <Tabs 
              aria-label="Import Options" 
              selectedKey={activeTab}
              onSelectionChange={setActiveTab as any}
              className="mb-6"
            >
              <Tab 
                key="file" 
                title={
                  <div className="flex items-center gap-2">
                    <Icon icon="lucide:file" />
                    <span>File Upload</span>
                  </div>
                }
              >
                <div 
                  className={`border-2 border-dashed rounded-lg p-8 text-center ${
                    selectedFile ? 'border-primary/50' : 'border-default-300'
                  }`}
                  onDrop={handleFileDrop}
                  onDragOver={handleDragOver}
                >
                  {selectedFile ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center">
                        <Icon 
                          icon="lucide:file-check" 
                          className="h-12 w-12 text-primary" 
                        />
                      </div>
                      <div>
                        <h4 className="text-lg font-medium">{selectedFile.name}</h4>
                        <p className="text-default-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <Button 
                        color="danger" 
                        variant="light" 
                        onPress={() => setSelectedFile(null)}
                      >
                        Remove File
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center">
                        <Icon 
                          icon="lucide:upload-cloud" 
                          className="h-12 w-12 text-default-400" 
                        />
                      </div>
                      <div>
                        <h4 className="text-lg font-medium">Drop files here or click to upload</h4>
                        <p className="text-default-500">
                          Support for CSV, Excel, JSON, and Word (.docx) files
                        </p>
                      </div>
                      <Button 
                        color="primary" 
                        variant="flat" 
                        onPress={() => fileInputRef.current?.click()}
                      >
                        Select File
                      </Button>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        onChange={handleFileChange}
                        accept=".csv,.xlsx,.xls,.json,.docx"
                      />
                    </div>
                  )}
                </div>
                
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select 
                      label="File Type" 
                      placeholder="Select file type"
                      defaultSelectedKeys={["auto"]}
                    >
                      <SelectItem key="auto">Auto-detect</SelectItem>
                      <SelectItem key="csv">CSV</SelectItem>
                      <SelectItem key="excel">Excel</SelectItem>
                      <SelectItem key="json">JSON</SelectItem>
                      <SelectItem key="docx">Word Document (.docx)</SelectItem>
                    </Select>
                    
                    <Select 
                      label="Data Category" 
                      placeholder="Select data category"
                    >
                      <SelectItem key="protocols">Clinical Protocols</SelectItem>
                      <SelectItem key="workflows">Workflows</SelectItem>
                      <SelectItem key="departments">Departments</SelectItem>
                      <SelectItem key="staff">Staff Directory</SelectItem>
                      <SelectItem key="medications">Medications</SelectItem>
                    </Select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch defaultSelected id="headerRow" />
                    <label htmlFor="headerRow" className="text-sm">
                      First row contains headers
                    </label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch id="overwrite" />
                    <label htmlFor="overwrite" className="text-sm">
                      Overwrite existing data
                    </label>
                  </div>
                </div>
              </Tab>
              
              <Tab 
                key="api" 
                title={
                  <div className="flex items-center gap-2">
                    <Icon icon="lucide:globe" />
                    <span>API Connection</span>
                  </div>
                }
              >
                <div className="space-y-6">
                  <Input
                    label="API Endpoint URL"
                    placeholder="https://api.hospital.com/data"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    startContent={
                      <Icon icon="lucide:link" className="text-default-400 text-lg" />
                    }
                  />
                  
                  <Input
                    label="API Key"
                    placeholder="Enter your API key"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    startContent={
                      <Icon icon="lucide:key" className="text-default-400 text-lg" />
                    }
                  />
                  
                  <Select 
                    label="Authentication Type" 
                    placeholder="Select authentication type"
                    defaultSelectedKeys={["bearer"]}
                  >
                    <SelectItem key="bearer">Bearer Token</SelectItem>
                    <SelectItem key="basic">Basic Auth</SelectItem>
                    <SelectItem key="apikey">API Key</SelectItem>
                    <SelectItem key="none">No Authentication</SelectItem>
                  </Select>
                  
                  <Select 
                    label="Data Format" 
                    placeholder="Select data format"
                    defaultSelectedKeys={["json"]}
                  >
                    <SelectItem key="json">JSON</SelectItem>
                    <SelectItem key="xml">XML</SelectItem>
                    <SelectItem key="csv">CSV</SelectItem>
                  </Select>
                  
                  <Textarea
                    label="Additional Headers"
                    placeholder="Enter additional headers in JSON format"
                    minRows={3}
                  />
                  
                  <div className="flex items-center space-x-2">
                    <Switch id="schedule" />
                    <label htmlFor="schedule" className="text-sm">
                      Schedule recurring imports
                    </label>
                  </div>
                </div>
              </Tab>
            </Tabs>
            
            {isUploading ? (
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {processingStatus || "Uploading..."}
                  </span>
                  <span className="text-sm">{uploadProgress}%</span>
                </div>
                <Progress 
                  value={uploadProgress} 
                  color="primary" 
                  aria-label="Upload progress" 
                  className="w-full" 
                />
                <div className="flex items-center text-xs text-default-500">
                  <Icon icon="lucide:info" className="h-3 w-3 mr-1" />
                  <span>
                    {processingStatus.includes("OCR") 
                      ? "Extracting text from images with OCR (this may take a few minutes)" 
                      : "Processing data and updating knowledge base"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex justify-end">
                <Button 
                  color="primary" 
                  onPress={handleUpload}
                  startContent={<Icon icon="lucide:upload" />}
                  isDisabled={activeTab === "file" ? !selectedFile : !apiUrl}
                >
                  Import Data
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
        
        <Card>
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">Import History</h3>
          </CardHeader>
          <CardBody className="px-4 py-2">
            <div className="space-y-3">
              {importHistory.map((item) => (
                <div 
                  key={item.id}
                  className="border border-default-200 rounded-medium p-3 hover:border-primary/50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      <Icon 
                        icon={item.type === "File" ? "lucide:file" : "lucide:globe"} 
                        className="h-4 w-4 text-default-500 mr-2" 
                      />
                      <div>
                        <p className="text-sm font-medium truncate max-w-[180px]">
                          {item.source}
                        </p>
                        <p className="text-xs text-default-500">
                          {item.date}
                        </p>
                      </div>
                    </div>
                    <Chip 
                      size="sm" 
                      color={item.status === "success" ? "success" : "danger"}
                      variant="flat"
                    >
                      {item.status === "success" ? "Success" : "Failed"}
                    </Chip>
                  </div>
                  {item.status === "success" && (
                    <div className="mt-2 text-xs text-default-600">
                      {item.records} records imported
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};