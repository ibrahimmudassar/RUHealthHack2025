"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardBody, Divider, Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { recentUpdates } from "../data/mock-data";

export const RecentUpdates: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Recent Updates from Hospitalist Meetings</h3>
        <Chip color="primary" variant="flat">Last 30 days</Chip>
      </div>
      
      {recentUpdates.map((update, index) => (
        <motion.div
          key={update.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Card>
            <CardBody>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-full bg-primary-100">
                  <Icon icon="lucide:file-plus" className="text-xl text-primary" />
                </div>
                <div className="flex-grow">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                    <h4 className="font-medium">{update.title}</h4>
                    <div className="flex items-center gap-2 text-tiny text-default-500">
                      <Icon icon="lucide:calendar" className="text-xs" />
                      <span>{update.date}</span>
                    </div>
                  </div>
                  <p className="text-small text-default-600 mb-3">{update.description}</p>
                  
                  {update.changes && update.changes.length > 0 && (
                    <div className="mb-3">
                      <p className="text-tiny font-medium text-default-700 mb-2">Key Changes:</p>
                      <ul className="list-disc pl-5 text-small text-default-600 space-y-1">
                        {update.changes.map((change, idx) => (
                          <li key={idx}>{change}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {update.tags && update.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {update.tags.map((tag, idx) => (
                        <Chip key={idx} size="sm" variant="flat" color="default">
                          {tag}
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      ))}
      
      <div className="text-center py-4">
        <button className="text-primary hover:underline text-small flex items-center gap-1 mx-auto">
          <span>View all updates</span>
          <Icon icon="lucide:chevron-right" className="text-xs" />
        </button>
      </div>
    </div>
  );
};