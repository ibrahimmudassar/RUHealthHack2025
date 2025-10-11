import React from "react";
import { Card, CardBody, Divider, addToast, Tabs, Tab, Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { SearchBar } from "./components/search-bar";
import { SearchResults } from "./components/search-results";
import { mockSearch } from "./utils/mock-search";
import { FrequentQuestions } from "./components/frequent-questions";
import { SearchHistory } from "./components/search-history";
import { motion } from "framer-motion";
import { ThemeSwitcher } from "./components/theme-switcher";
import { HospitalCalendar } from "./components/hospital-calendar";
import { DataImport } from "./components/data-import";
import { DataManagement } from "./components/data-management";
import { NotificationBell } from "./components/notification-bell";
import { HomePage } from "./components/home-page";
import { RAGSettings } from "./components/rag-settings";
import { useData } from "./contexts/DataContext";
import { useRole } from "./contexts/RoleContext";
import { getRAGService } from "./utils/rag-service";
import { useDisclosure, Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { HospitalFAQ } from "./components/frequentlyaskedquestions";
import { HospitalFloorMap } from "./components/hospitalfloormap";

export default function App() {
  const { searchInDocuments, uploadedDocuments } = useData();
  const { role, setRole, getPendingTasksCount } = useRole();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<any[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchHistory, setSearchHistory] = React.useState<string[]>([]);
  const [activeTab, setActiveTab] = React.useState("home");
  const { isOpen: isRAGSettingsOpen, onOpen: onRAGSettingsOpen, onOpenChange: onRAGSettingsOpenChange} = useDisclosure();
  
  const pendingCount = getPendingTasksCount();

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    setSearchQuery(query);
    
    try {
      const ragService = getRAGService();
      
      // Try RAG search first if available and documents are uploaded
      if (ragService.isAvailable() && uploadedDocuments.length > 0) {
        console.log('Using RAG search...');
        const ragResult = await ragService.search(query);
        
        if (ragResult.usedRAG) {
          // Format RAG result for display
          const ragResults = [{
            title: "AI-Generated Answer",
            summary: ragResult.answer,
            content: ragResult.answer,
            department: "AI Assistant",
            lastUpdated: new Date().toLocaleDateString(),
            sources: ragResult.sources.map(s => s.source),
            confidence: ragResult.confidence,
            isRAG: true
          }];
          
          // Optionally add traditional search results below
          const mockResults = await mockSearch(query);
          const uploadedResults = searchInDocuments(query);
          
          setSearchResults([...ragResults, ...uploadedResults, ...mockResults]);
        } else {
          // Fallback to traditional search
          const mockResults = await mockSearch(query);
          const uploadedResults = searchInDocuments(query);
          setSearchResults([...uploadedResults, ...mockResults]);
        }
      } else {
        // Traditional search
        const mockResults = await mockSearch(query);
        const uploadedResults = searchInDocuments(query);
        setSearchResults([...uploadedResults, ...mockResults]);
      }
      
      // Add to search history if not already present
      if (!searchHistory.includes(query)) {
        setSearchHistory(prev => [query, ...prev].slice(0, 5));
      }
    } catch (error) {
      console.error('Search error:', error);
      addToast({
        title: "Search Error",
        description: "Unable to complete your search. Please try again.",
        severity: "danger"
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-content1 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Icon 
                icon="lucide:stethoscope" 
                className="text-primary h-8 w-8 mr-3" 
              />
              <h1 className="text-xl font-semibold text-foreground">
                Hospital Knowledge Base
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell />
              
              {/* Role Switcher */}
              <Dropdown>
                <DropdownTrigger>
                  <Button 
                    variant="flat" 
                    size="sm"
                    startContent={
                      <Icon 
                        icon={role === 'admin' ? 'lucide:shield-check' : 'lucide:user'} 
                        className="h-4 w-4" 
                      />
                    }
                    endContent={
                      pendingCount > 0 && role === 'admin' ? (
                        <Chip size="sm" color="warning" variant="solid">
                          {pendingCount}
                        </Chip>
                      ) : null
                    }
                  >
                    {role === 'admin' ? 'Admin' : 'Onboarding'}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu 
                  aria-label="Role selection"
                  onAction={(key) => setRole(key as 'admin' | 'onboarding')}
                >
                  <DropdownItem
                    key="admin"
                    startContent={<Icon icon="lucide:shield-check" className="h-4 w-4" />}
                    description="Can approve onboarding tasks"
                    className={role === 'admin' ? 'bg-primary/10' : ''}
                  >
                    Admin Mode
                    {pendingCount > 0 && (
                      <Chip size="sm" color="warning" variant="flat" className="ml-2">
                        {pendingCount} pending
                      </Chip>
                    )}
                  </DropdownItem>
                  <DropdownItem
                    key="onboarding"
                    startContent={<Icon icon="lucide:user" className="h-4 w-4" />}
                    description="Can check off onboarding tasks"
                    className={role === 'onboarding' ? 'bg-primary/10' : ''}
                  >
                    Onboarding Mode
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
              
              <button 
                onClick={onRAGSettingsOpen}
                className="flex items-center text-sm text-default-600 hover:text-primary transition-colors"
              >
                <Icon icon="lucide:brain-circuit" className="mr-1 h-4 w-4" />
                AI Search
              </button>
              <button className="flex items-center text-sm text-default-600 hover:text-primary transition-colors">
                <Icon icon="lucide:book-open" className="mr-1 h-4 w-4" />
                Documentation
              </button>
              <ThemeSwitcher />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Tabs 
          aria-label="Hospital Knowledge Base Features"
          selectedKey={activeTab}
          onSelectionChange={setActiveTab as any}
          className="mb-6"
        >
          <Tab key="home" title={
              <div className="flex items-center gap-2">
                <Icon icon="lucide:home" />
                <span>Home</span>
              </div>
            }>
              <HomePage onNavigate={(tab) => setActiveTab(tab)} />
            </Tab>
                      
          <Tab key="search" title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:search" />
              <span>Search</span>
            </div>
          }>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-center mb-8"
            >
              <h2 className="text-2xl font-semibold text-foreground mb-2">
                Find Hospital Protocols & Information
              </h2>
              <p className="text-default-600 max-w-2xl mx-auto">
                Ask any question about hospital workflows, protocols, or department-specific information.
                Our AI will find the most relevant answers for you.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <SearchBar onSearch={handleSearch} />
            </motion.div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
              <motion.div 
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                {searchQuery ? (
                  <SearchResults 
                    query={searchQuery} 
                    results={searchResults} 
                    isLoading={isSearching} 
                  />
                ) : (
                  <Card>
                    <CardBody className="p-6">
                      <div className="flex items-center justify-center py-8 text-center">
                        <div>
                          <Icon 
                            icon="lucide:search" 
                            className="mx-auto h-12 w-12 text-default-300 mb-4" 
                          />
                          <h3 className="text-lg font-medium text-foreground mb-2">
                            Start your search
                          </h3>
                          <p className="text-default-500 max-w-md">
                            Enter a question about hospital protocols, workflows, or department information to get started.
                          </p>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                )}
              </motion.div>

              <motion.div
                className="space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <SearchHistory 
                  history={searchHistory} 
                  onSelect={handleSearch} 
                />
                
                <Divider className="my-6" />
                
                <FrequentQuestions onSelect={handleSearch} />
              </motion.div>
            </div>
          </Tab>
          
          <Tab key="calendar" title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:calendar" />
              <span>Calendar</span>
            </div>
          }>
            <HospitalCalendar />
          </Tab>
          
          <Tab key="import" title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:upload" />
              <span>Data Import</span>
            </div>
          }>
            <DataImport />
          </Tab>
          
          <Tab key="manage" title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:database" />
              <span>Data Management</span>
              {uploadedDocuments.length > 0 && (
                <Chip size="sm" color="success" variant="flat">
                  {uploadedDocuments.length}
                </Chip>
              )}
            </div>
          }>
            <DataManagement />
          </Tab>

          <Tab key="faq" title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:help-circle" />
              <span>FAQ</span>
            </div>
          }>
            <HospitalFAQ />
          </Tab>
              <Tab key="floormap" title={
                  <div className="flex items-center gap-2">
                    <Icon icon="lucide:map" />
                    <span>Floor Map</span>
                  </div>
                }>
                  <HospitalFloorMap />
                </Tab>
        </Tabs>
      </main>

      <RAGSettings isOpen={isRAGSettingsOpen} onClose={onRAGSettingsOpenChange} />
      
      <footer className="bg-content1 mt-12 py-6 border-t border-divider">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-default-500">
              © 2024 Hospital Knowledge Base. Updated monthly with latest protocols.
            </p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <button className="text-sm text-default-500 hover:text-primary transition-colors">
                Privacy Policy
              </button>
              <button className="text-sm text-default-500 hover:text-primary transition-colors">
                Terms of Use
              </button>
              <button className="text-sm text-default-500 hover:text-primary transition-colors">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
