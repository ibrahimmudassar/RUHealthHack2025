// Mock search function to simulate AI-powered search
export const mockSearch = async (query: string): Promise<any[]> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Convert query to lowercase for case-insensitive matching
  const lowerQuery = query.toLowerCase();
  
  // Mock search results based on query keywords
  if (lowerQuery.includes("stroke") || lowerQuery.includes("cva")) {
    return [
      {
        title: "Acute Stroke Protocol",
        summary: "For suspected stroke patients, immediately activate Code Stroke, perform FAST assessment, obtain CT scan within 20 minutes, and consult neurology. tPA should be administered within 4.5 hours of symptom onset if eligible.",
        content: "The acute stroke protocol requires immediate activation of Code Stroke for any patient with sudden onset of neurological deficits. Perform FAST assessment (Face, Arms, Speech, Time), obtain non-contrast CT scan within 20 minutes of arrival, and consult neurology immediately. For eligible patients, tPA should be administered within 4.5 hours of symptom onset after excluding contraindications.",
        department: "Emergency Medicine",
        lastUpdated: "May 15, 2024",
        sources: ["Stroke Protocol v3.2", "Emergency Department Guidelines"]
      },
      {
        title: "Post-Stroke Management",
        summary: "After acute management, monitor neurological status every 1-2 hours, maintain BP <180/105 mmHg, initiate dysphagia screening before oral intake, and begin early mobilization within 24 hours if stable.",
        content: "Post-stroke management includes neurological checks every 1-2 hours for the first 24 hours, blood pressure control (<180/105 mmHg), dysphagia screening prior to any oral intake, and early mobilization within 24 hours if the patient is neurologically and hemodynamically stable. Initiate secondary prevention with antiplatelet therapy or anticoagulation as appropriate.",
        department: "Neurology",
        lastUpdated: "April 3, 2024",
        sources: ["Stroke Care Pathway", "Neurology Department Guidelines"]
      },
      {
        title: "Stroke Team Activation Process",
        summary: "To activate the stroke team, dial 5555 and specify 'Code Stroke'. Provide patient location, brief history, and last known well time. The stroke team will respond within 5 minutes.",
        content: "To activate the stroke team, call the hospital operator at extension 5555 and clearly state 'Code Stroke'. Provide the patient's location, a brief history including last known well time, and current symptoms. The stroke team, consisting of a neurologist, stroke nurse, and CT technician, will respond within 5 minutes. Have the patient's weight documented for potential tPA dosing calculations.",
        department: "Emergency Medicine",
        lastUpdated: "June 1, 2024",
        sources: ["Code Response Manual", "Stroke Protocol v3.2"]
      }
    ];
  } else if (lowerQuery.includes("sepsis") || lowerQuery.includes("septic")) {
    return [
      {
        title: "Sepsis Bundle Implementation",
        summary: "The 1-hour sepsis bundle includes measuring lactate, obtaining blood cultures, administering broad-spectrum antibiotics, beginning fluid resuscitation with 30mL/kg crystalloid, and applying vasopressors for hypotension not responding to fluids.",
        content: "The 1-hour sepsis bundle must be implemented for all patients with suspected sepsis or septic shock. This includes measuring lactate level, obtaining blood cultures prior to antibiotic administration, administering broad-spectrum antibiotics, beginning rapid fluid resuscitation with 30mL/kg crystalloid for hypotension or lactate ≥4 mmol/L, and applying vasopressors if hypotension persists after fluid resuscitation to maintain MAP ≥65 mmHg.",
        department: "Critical Care",
        lastUpdated: "March 10, 2024",
        sources: ["Sepsis Protocol v2.1", "Critical Care Guidelines"]
      },
      {
        title: "Sepsis Screening Tool",
        summary: "Screen all patients using the qSOFA criteria: respiratory rate ≥22/min, altered mentation, systolic BP ≤100 mmHg. Two or more positive criteria indicate high risk for poor outcomes.",
        content: "All patients should be screened for sepsis using the quick SOFA (qSOFA) criteria: respiratory rate ≥22/min, altered mentation (GCS <15), and systolic blood pressure ≤100 mmHg. Patients with two or more positive criteria should be considered at high risk for poor outcomes and require immediate evaluation for organ dysfunction. The electronic health record has an automated sepsis screening tool that alerts providers when criteria are met.",
        department: "General Medicine",
        lastUpdated: "February 22, 2024",
        sources: ["Sepsis Screening Protocol", "EHR Documentation Guide"]
      }
    ];
  } else if (lowerQuery.includes("ct") || lowerQuery.includes("scan")) {
    return [
      {
        title: "Ordering Stat CT Scans",
        summary: "To order a stat CT scan, use the 'STAT Imaging' order set in the EHR, select appropriate study, provide clinical indication, and call radiology at ext. 4040 to notify them of the stat order.",
        content: "To order a stat CT scan, access the 'STAT Imaging' order set in the electronic health record. Select the appropriate CT study, provide a clear clinical indication, and specify 'STAT' priority. After placing the order, call the radiology department at extension 4040 to notify them of the stat order. For stroke protocol patients, include 'Code Stroke' in the notification. The patient should be transported to radiology immediately after the order is placed.",
        department: "Radiology",
        lastUpdated: "April 18, 2024",
        sources: ["Radiology Department Procedures", "EHR Order Guide"]
      },
      {
        title: "CT Scan Contrast Guidelines",
        summary: "Check eGFR before ordering contrast CT. eGFR <30 mL/min: avoid contrast if possible. eGFR 30-45 mL/min: use low-dose contrast and ensure hydration. Document allergies and premedicate if needed.",
        content: "Before ordering a contrast CT scan, check the patient's eGFR. For patients with eGFR <30 mL/min/1.73m², avoid contrast if possible or consult with radiology for alternative imaging. For eGFR 30-45 mL/min/1.73m², use low-dose contrast protocol and ensure adequate hydration before and after the scan. Always document contrast allergies and premedicate with prednisone and diphenhydramine for patients with previous contrast reactions.",
        department: "Radiology",
        lastUpdated: "May 5, 2024",
        sources: ["Contrast Administration Policy", "Radiology Department Procedures"]
      }
    ];
  } else if (lowerQuery.includes("discharge")) {
    return [
      {
        title: "Discharge Checklist",
        summary: "Complete medication reconciliation, schedule follow-up appointments, provide discharge instructions in the patient's preferred language, arrange for home services if needed, and document teach-back of key instructions.",
        content: "The discharge checklist includes: 1) Complete medication reconciliation with clear instructions for new medications, 2) Schedule follow-up appointments within 7-14 days, 3) Provide written discharge instructions in the patient's preferred language, 4) Arrange for home health services or durable medical equipment if needed, 5) Document teach-back of key instructions including warning signs that require medical attention, 6) Reconcile all pending tests and procedures, 7) Communicate discharge summary to the primary care provider within 24 hours.",
        department: "General Medicine",
        lastUpdated: "June 12, 2024",
        sources: ["Discharge Policy", "Care Transitions Protocol"]
      },
      {
        title: "Discharge Medication Reconciliation",
        summary: "Compare admission medication list with current inpatient medications and proposed discharge medications. Resolve all discrepancies, document clinical rationale for changes, and provide patient education.",
        content: "Discharge medication reconciliation requires comparing the admission medication list with current inpatient medications and proposed discharge medications. All discrepancies must be resolved and clinical rationale for medication changes documented. The pharmacist should review all high-risk medications (anticoagulants, insulin, narcotics). Provide patient education on new medications, including purpose, dosing schedule, and potential side effects. Document that the patient demonstrates understanding of the medication regimen.",
        department: "Pharmacy",
        lastUpdated: "May 30, 2024",
        sources: ["Medication Reconciliation Protocol", "Pharmacy Department Guidelines"]
      }
    ];
  } else {
    // Generic response for queries without specific matches
    return [
      {
        title: "General Hospital Information",
        summary: "Your query doesn't match our specific protocols. Please refine your search or contact the department directly for more specific information.",
        content: "We don't have specific information matching your query in our knowledge base. You might want to try rephrasing your question or using more specific terms related to hospital protocols, departments, or procedures. Alternatively, you can contact the relevant department directly or consult with the chief resident or attending physician for guidance.",
        department: "Administration",
        lastUpdated: "June 15, 2024",
        sources: ["Hospital Knowledge Base", "General Information"]
      }
    ];
  }
};
