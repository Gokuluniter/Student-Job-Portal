import { InterviewQuestion } from '../types';

export const departmentInterviewQuestions: Record<string, InterviewQuestion[]> = {
  'Computer Science': [
    {
      id: 'cs_1',
      question: 'Explain the difference between procedural and object-oriented programming with examples.',
      type: 'technical',
      expectedPoints: ['Procedural concepts', 'OOP principles', 'Encapsulation', 'Inheritance', 'Polymorphism', 'Real-world examples']
    },
    {
      id: 'cs_2',
      question: 'What is the time complexity of binary search and explain how it works?',
      type: 'technical',
      expectedPoints: ['O(log n) complexity', 'Algorithm explanation', 'Implementation approach', 'Use cases', 'Advantages over linear search']
    },
    {
      id: 'cs_3',
      question: 'Describe a challenging programming project you worked on and how you solved technical problems.',
      type: 'behavioral',
      expectedPoints: ['Project description', 'Technical challenges', 'Problem-solving approach', 'Technologies used', 'Learning outcomes']
    },
    {
      id: 'cs_4',
      question: 'How do you approach debugging a complex software issue?',
      type: 'technical',
      expectedPoints: ['Systematic approach', 'Debugging tools', 'Log analysis', 'Code review', 'Testing strategies']
    },
    {
      id: 'cs_5',
      question: 'Explain the difference between SQL and NoSQL databases with use cases.',
      type: 'technical',
      expectedPoints: ['SQL concepts', 'NoSQL concepts', 'ACID properties', 'Scalability', 'Use case examples']
    }
  ],

  'Information Technology': [
    {
      id: 'it_1',
      question: 'Explain the OSI model and how data flows through different layers.',
      type: 'technical',
      expectedPoints: ['Seven layers', 'Data encapsulation', 'Protocol examples', 'Network troubleshooting', 'Real-world applications']
    },
    {
      id: 'it_2',
      question: 'How would you troubleshoot a network connectivity issue?',
      type: 'technical',
      expectedPoints: ['Systematic approach', 'Ping and traceroute', 'DNS resolution', 'Firewall checks', 'Documentation']
    },
    {
      id: 'it_3',
      question: 'Describe your experience with cloud platforms and their benefits.',
      type: 'technical',
      expectedPoints: ['Cloud platforms', 'Scalability', 'Cost benefits', 'Security considerations', 'Migration strategies']
    },
    {
      id: 'it_4',
      question: 'How do you ensure system security in an IT environment?',
      type: 'technical',
      expectedPoints: ['Access controls', 'Firewall configuration', 'Regular updates', 'Monitoring', 'Security policies']
    },
    {
      id: 'it_5',
      question: 'Explain the difference between virtualization and containerization.',
      type: 'technical',
      expectedPoints: ['Virtualization concepts', 'Container concepts', 'Resource usage', 'Deployment benefits', 'Use cases']
    }
  ],

  'Electronics and Communication Engineering': [
    {
      id: 'ece_1',
      question: 'Explain the working principle of a transistor and its applications.',
      type: 'technical',
      expectedPoints: ['Transistor basics', 'BJT/MOSFET', 'Amplification', 'Switching applications', 'Circuit examples']
    },
    {
      id: 'ece_2',
      question: 'Describe the process of PCB design and manufacturing.',
      type: 'technical',
      expectedPoints: ['Schematic design', 'Layout considerations', 'Manufacturing process', 'Quality control', 'Testing methods']
    },
    {
      id: 'ece_3',
      question: 'How do you approach designing a communication system?',
      type: 'technical',
      expectedPoints: ['System requirements', 'Modulation techniques', 'Channel considerations', 'Error correction', 'Performance metrics']
    },
    {
      id: 'ece_4',
      question: 'Explain the concept of signal processing and its importance.',
      type: 'technical',
      expectedPoints: ['Signal types', 'Processing techniques', 'Filtering', 'Applications', 'Digital vs analog']
    },
    {
      id: 'ece_5',
      question: 'Describe your experience with embedded systems programming.',
      type: 'technical',
      expectedPoints: ['Microcontrollers', 'Programming languages', 'Real-time systems', 'Hardware interfacing', 'Debugging techniques']
    }
  ],

  'Mechanical Engineering': [
    {
      id: 'mech_1',
      question: 'Explain the principles of thermodynamics and their applications in engineering.',
      type: 'technical',
      expectedPoints: ['Laws of thermodynamics', 'Heat transfer', 'Energy conversion', 'Engineering applications', 'Efficiency calculations']
    },
    {
      id: 'mech_2',
      question: 'Describe the process of mechanical design from concept to production.',
      type: 'technical',
      expectedPoints: ['Design requirements', 'CAD modeling', 'Simulation', 'Prototyping', 'Manufacturing considerations']
    },
    {
      id: 'mech_3',
      question: 'How do you approach material selection for a mechanical component?',
      type: 'technical',
      expectedPoints: ['Material properties', 'Load analysis', 'Environmental factors', 'Cost considerations', 'Manufacturing feasibility']
    },
    {
      id: 'mech_4',
      question: 'Explain the importance of quality control in manufacturing.',
      type: 'technical',
      expectedPoints: ['Quality standards', 'Inspection methods', 'Statistical process control', 'Defect prevention', 'Continuous improvement']
    },
    {
      id: 'mech_5',
      question: 'Describe your experience with CAD software and its applications.',
      type: 'technical',
      expectedPoints: ['CAD tools', '3D modeling', 'Simulation', 'Manufacturing integration', 'Collaboration features']
    }
  ],

  'Civil Engineering': [
    {
      id: 'civil_1',
      question: 'Explain the principles of structural analysis and design.',
      type: 'technical',
      expectedPoints: ['Load analysis', 'Structural elements', 'Safety factors', 'Design codes', 'Material properties']
    },
    {
      id: 'civil_2',
      question: 'How do you approach project management in construction?',
      type: 'technical',
      expectedPoints: ['Planning phases', 'Resource allocation', 'Timeline management', 'Risk assessment', 'Quality control']
    },
    {
      id: 'civil_3',
      question: 'Describe the importance of soil testing in foundation design.',
      type: 'technical',
      expectedPoints: ['Soil properties', 'Testing methods', 'Bearing capacity', 'Foundation types', 'Safety considerations']
    },
    {
      id: 'civil_4',
      question: 'Explain sustainable construction practices and their benefits.',
      type: 'technical',
      expectedPoints: ['Green building concepts', 'Energy efficiency', 'Material selection', 'Environmental impact', 'Cost benefits']
    },
    {
      id: 'civil_5',
      question: 'How do you ensure safety in construction projects?',
      type: 'technical',
      expectedPoints: ['Safety protocols', 'Risk assessment', 'Training requirements', 'Equipment safety', 'Regulatory compliance']
    }
  ],

  'Electrical Engineering': [
    {
      id: 'ee_1',
      question: 'Explain the principles of power system analysis and protection.',
      type: 'technical',
      expectedPoints: ['Power flow analysis', 'Fault analysis', 'Protection schemes', 'Relay coordination', 'System stability']
    },
    {
      id: 'ee_2',
      question: 'Describe the working of electrical machines and their applications.',
      type: 'technical',
      expectedPoints: ['Motor principles', 'Generator operation', 'Control systems', 'Efficiency considerations', 'Industrial applications']
    },
    {
      id: 'ee_3',
      question: 'How do you approach designing an electrical distribution system?',
      type: 'technical',
      expectedPoints: ['Load calculations', 'Cable sizing', 'Protection devices', 'Voltage regulation', 'Safety considerations']
    },
    {
      id: 'ee_4',
      question: 'Explain the importance of power quality in electrical systems.',
      type: 'technical',
      expectedPoints: ['Power quality parameters', 'Harmonic analysis', 'Voltage regulation', 'Power factor correction', 'Monitoring systems']
    },
    {
      id: 'ee_5',
      question: 'Describe your experience with renewable energy systems.',
      type: 'technical',
      expectedPoints: ['Solar systems', 'Wind energy', 'Grid integration', 'Energy storage', 'Environmental benefits']
    }
  ],

  'Business Administration': [
    {
      id: 'ba_1',
      question: 'Explain the key principles of strategic management and their importance.',
      type: 'technical',
      expectedPoints: ['Strategic planning', 'SWOT analysis', 'Competitive advantage', 'Implementation', 'Performance measurement']
    },
    {
      id: 'ba_2',
      question: 'How do you approach project management in a business environment?',
      type: 'technical',
      expectedPoints: ['Project lifecycle', 'Resource management', 'Risk assessment', 'Stakeholder communication', 'Quality control']
    },
    {
      id: 'ba_3',
      question: 'Describe the importance of financial analysis in business decision making.',
      type: 'technical',
      expectedPoints: ['Financial statements', 'Ratio analysis', 'Cash flow', 'Investment decisions', 'Risk assessment']
    },
    {
      id: 'ba_4',
      question: 'How do you handle team management and leadership challenges?',
      type: 'behavioral',
      expectedPoints: ['Leadership styles', 'Team dynamics', 'Conflict resolution', 'Motivation techniques', 'Performance management']
    },
    {
      id: 'ba_5',
      question: 'Explain the role of technology in modern business operations.',
      type: 'technical',
      expectedPoints: ['Digital transformation', 'Process automation', 'Data analytics', 'Customer experience', 'Competitive advantage']
    }
  ],

  'Marketing': [
    {
      id: 'marketing_1',
      question: 'Explain the marketing mix (4Ps) and how you would apply it to a new product launch.',
      type: 'technical',
      expectedPoints: ['Product strategy', 'Pricing decisions', 'Place distribution', 'Promotion tactics', 'Market research']
    },
    {
      id: 'marketing_2',
      question: 'How do you measure the effectiveness of digital marketing campaigns?',
      type: 'technical',
      expectedPoints: ['KPIs and metrics', 'Analytics tools', 'ROI calculation', 'A/B testing', 'Customer acquisition cost']
    },
    {
      id: 'marketing_3',
      question: 'Describe your approach to market research and customer analysis.',
      type: 'technical',
      expectedPoints: ['Research methods', 'Data collection', 'Customer segmentation', 'Trend analysis', 'Competitive intelligence']
    },
    {
      id: 'marketing_4',
      question: 'How do you develop and execute a content marketing strategy?',
      type: 'technical',
      expectedPoints: ['Content planning', 'SEO optimization', 'Social media integration', 'Engagement metrics', 'Brand consistency']
    },
    {
      id: 'marketing_5',
      question: 'Explain the importance of brand management and positioning.',
      type: 'technical',
      expectedPoints: ['Brand identity', 'Positioning strategy', 'Brand equity', 'Customer perception', 'Competitive differentiation']
    }
  ],

  'Data Science': [
    {
      id: 'ds_1',
      question: 'Explain the data science lifecycle and its key components.',
      type: 'technical',
      expectedPoints: ['Data collection', 'Data cleaning', 'Exploratory analysis', 'Modeling', 'Deployment', 'Monitoring']
    },
    {
      id: 'ds_2',
      question: 'How do you approach feature engineering in machine learning?',
      type: 'technical',
      expectedPoints: ['Feature selection', 'Dimensionality reduction', 'Feature scaling', 'Domain knowledge', 'Model performance']
    },
    {
      id: 'ds_3',
      question: 'Describe the difference between supervised and unsupervised learning with examples.',
      type: 'technical',
      expectedPoints: ['Supervised concepts', 'Unsupervised concepts', 'Algorithm examples', 'Use cases', 'Evaluation methods']
    },
    {
      id: 'ds_4',
      question: 'How do you handle overfitting in machine learning models?',
      type: 'technical',
      expectedPoints: ['Cross-validation', 'Regularization', 'Feature selection', 'Data augmentation', 'Model complexity']
    },
    {
      id: 'ds_5',
      question: 'Explain the importance of data visualization in data science.',
      type: 'technical',
      expectedPoints: ['Visualization tools', 'Chart types', 'Storytelling', 'Insight communication', 'Interactive dashboards']
    }
  ],

  'Artificial Intelligence': [
    {
      id: 'ai_1',
      question: 'Explain the difference between machine learning and deep learning.',
      type: 'technical',
      expectedPoints: ['ML concepts', 'Deep learning concepts', 'Neural networks', 'Use cases', 'Performance differences']
    },
    {
      id: 'ai_2',
      question: 'How do you approach building a computer vision system?',
      type: 'technical',
      expectedPoints: ['Image preprocessing', 'Feature extraction', 'Model selection', 'Training process', 'Evaluation metrics']
    },
    {
      id: 'ai_3',
      question: 'Describe the working of neural networks and backpropagation.',
      type: 'technical',
      expectedPoints: ['Neuron structure', 'Activation functions', 'Forward propagation', 'Backpropagation algorithm', 'Gradient descent']
    },
    {
      id: 'ai_4',
      question: 'How do you handle bias and fairness in AI systems?',
      type: 'technical',
      expectedPoints: ['Bias types', 'Fairness metrics', 'Data representation', 'Algorithmic fairness', 'Ethical considerations']
    },
    {
      id: 'ai_5',
      question: 'Explain the concept of reinforcement learning with applications.',
      type: 'technical',
      expectedPoints: ['RL concepts', 'Agent-environment interaction', 'Reward systems', 'Policy optimization', 'Real-world applications']
    }
  ],

  'Cybersecurity': [
    {
      id: 'cyber_1',
      question: 'Explain the CIA triad in information security and its importance.',
      type: 'technical',
      expectedPoints: ['Confidentiality', 'Integrity', 'Availability', 'Security controls', 'Risk management']
    },
    {
      id: 'cyber_2',
      question: 'How do you approach conducting a vulnerability assessment?',
      type: 'technical',
      expectedPoints: ['Assessment methodology', 'Scanning tools', 'Risk prioritization', 'Remediation planning', 'Documentation']
    },
    {
      id: 'cyber_3',
      question: 'Describe the incident response process and your role in it.',
      type: 'technical',
      expectedPoints: ['Incident detection', 'Containment strategies', 'Evidence collection', 'Recovery procedures', 'Lessons learned']
    },
    {
      id: 'cyber_4',
      question: 'Explain the importance of network security and common attack vectors.',
      type: 'technical',
      expectedPoints: ['Network protocols', 'Attack types', 'Defense mechanisms', 'Monitoring tools', 'Security policies']
    },
    {
      id: 'cyber_5',
      question: 'How do you ensure compliance with security standards and regulations?',
      type: 'technical',
      expectedPoints: ['Compliance frameworks', 'Audit processes', 'Documentation', 'Training programs', 'Continuous monitoring']
    }
  ]
};

export const getDepartmentQuestions = (department: string): InterviewQuestion[] => {
  return departmentInterviewQuestions[department] || departmentInterviewQuestions['Computer Science'];
};
