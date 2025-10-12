"use client";

import React from 'react';
import { Card, CardBody, CardHeader, Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion, AnimatePresence } from 'framer-motion';

export const HospitalFloorMap: React.FC = () => {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  
  const maps = [
    {
      id: 1,
      title: 'RWJUH Campus Map',
      subtitle: 'Rutgers Robert Wood Johnson University Hospital',
      image: '/images/floor.png',
      icon: 'lucide:map',
      color: 'primary'
    },
    {
      id: 2,
      title: 'Campus & Parking Map',
      subtitle: 'Parking locations and campus navigation',
      image: '/images/parking.png',
      icon: 'lucide:car',
      color: 'secondary'
    }
  ];
  
  const floorMapUrl = 'https://cinj.org/sites/default/files/documents/RWJUHCampusMap.pdf';

  const handleOpenMap = () => {
    window.open(floorMapUrl, '_blank', 'noopener,noreferrer');
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % maps.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + maps.length) % maps.length);
  };

  const currentMap = maps[currentSlide];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Hospital Floor Maps
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          View the complete campus map and navigate through different hospital floors and departments.
        </p>
      </motion.div>

      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="relative overflow-visible">
            <CardHeader className="flex flex-col items-start px-6 pt-6 pb-0">
              <div className="flex items-center justify-between w-full mb-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center gap-3"
                  >
                    <div className={`bg-${currentMap.color}/10 rounded-full p-3`}>
                      <Icon icon={currentMap.icon} className={`h-7 w-7 text-${currentMap.color}`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">
                        {currentMap.title}
                      </h3>
                      <p className="text-sm text-default-500 mt-1">
                        {currentMap.subtitle}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
                
                <Button
                  isIconOnly
                  variant="light"
                  size="sm"
                  onPress={handleOpenMap}
                >
                  <Icon icon="lucide:external-link" className="h-5 w-5" />
                </Button>
              </div>

              {/* Slide indicators */}
              <div className="flex gap-2 mb-4">
                {maps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-2 rounded-full transition-all ${
                      index === currentSlide 
                        ? 'w-8 bg-primary' 
                        : 'w-2 bg-default-300'
                    }`}
                  />
                ))}
              </div>
            </CardHeader>
            
            <CardBody className="px-6 py-6">
              <div className="relative">
                {/* Previous button */}
                <Button
                  isIconOnly
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm"
                  size="lg"
                  onPress={prevSlide}
                >
                  <Icon icon="lucide:chevron-left" className="h-6 w-6" />
                </Button>

                {/* Next button */}
                <Button
                  isIconOnly
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm"
                  size="lg"
                  onPress={nextSlide}
                >
                  <Icon icon="lucide:chevron-right" className="h-6 w-6" />
                </Button>

                {/* Slideshow */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.4 }}
                    className={`bg-gradient-to-br from-${currentMap.color}/5 to-${currentMap.color}/10 rounded-lg overflow-hidden cursor-pointer`}
                    onClick={handleOpenMap}
                  >
                    <img 
                      src={currentMap.image} 
                      alt={`${currentMap.title} Preview`}
                      className="w-full h-auto object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="flex items-start gap-3 p-4 bg-content2 rounded-lg">
                  <div className="bg-success/10 rounded-full p-2">
                    <Icon icon="lucide:layers" className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground text-sm mb-1">
                      All Floors
                    </h5>
                    <p className="text-xs text-default-600">
                      Complete floor-by-floor layout
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-content2 rounded-lg">
                  <div className="bg-warning/10 rounded-full p-2">
                    <Icon icon="lucide:navigation" className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground text-sm mb-1">
                      Navigation
                    </h5>
                    <p className="text-xs text-default-600">
                      Find departments easily
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-content2 rounded-lg">
                  <div className="bg-secondary/10 rounded-full p-2">
                    <Icon icon="lucide:printer" className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground text-sm mb-1">
                      Printable
                    </h5>
                    <p className="text-xs text-default-600">
                      Download and print PDF
                    </p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-6"
        >
          <Card>
            <CardBody className="p-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 rounded-full p-3">
                  <Icon icon="lucide:info" className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-medium text-foreground mb-2">
                    Quick Navigation Tips
                  </h4>
                  <ul className="space-y-2 text-default-600">
                    <li className="flex items-start gap-2">
                      <Icon icon="lucide:check-circle" className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                      <span>Use the arrows or dots to navigate between maps</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon icon="lucide:check-circle" className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                      <span>Click on any map to view the full PDF version</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Icon icon="lucide:check-circle" className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                      <span>Look for color-coded sections to identify different areas</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};