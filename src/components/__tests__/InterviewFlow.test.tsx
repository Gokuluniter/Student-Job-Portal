// Test file for interview flow
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import InterviewSimulation from '../InterviewSimulation';
import ResultsScreen from '../ResultsScreen';
import JobOfferScreen from '../JobOfferScreen';

// Mock the department questions
jest.mock('../../data/departmentQuestions', () => ({
  getDepartmentQuestions: jest.fn(() => [
    {
      id: 'test_1',
      question: 'Test question 1',
      type: 'technical',
      expectedPoints: ['Point 1', 'Point 2']
    },
    {
      id: 'test_2',
      question: 'Test question 2',
      type: 'behavioral',
      expectedPoints: ['Point 3', 'Point 4']
    }
  ])
}));

describe('Interview Flow', () => {
  it('should render InterviewSimulation with department-specific questions', () => {
    const mockOnComplete = jest.fn();
    
    render(
      <InterviewSimulation
        jobTitle="Software Developer"
        companyName="Test Company"
        department="Computer Science"
        onComplete={mockOnComplete}
      />
    );

    expect(screen.getByText('Software Developer')).toBeInTheDocument();
    expect(screen.getByText('Test Company')).toBeInTheDocument();
  });

  it('should render ResultsScreen with proper scores', () => {
    const mockOnContinue = jest.fn();
    
    render(
      <ResultsScreen
        jobTitle="Software Developer"
        companyName="Test Company"
        resumeScore={85}
        interviewScore={90}
        overallScore={87.5}
        onContinue={mockOnContinue}
      />
    );

    expect(screen.getByText('Assessment Results')).toBeInTheDocument();
    expect(screen.getByText('87%')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('should render JobOfferScreen with job details', () => {
    const mockOnAccept = jest.fn();
    const mockOnDecline = jest.fn();
    const mockOnBackToJobs = jest.fn();
    
    render(
      <JobOfferScreen
        jobTitle="Software Developer"
        companyName="Test Company"
        salary="₹6-8 LPA"
        startDate="March 1, 2025"
        location="Chennai, Tamil Nadu"
        studentEmail="test@example.com"
        studentName="Test Student"
        onAccept={mockOnAccept}
        onDecline={mockOnDecline}
        onBackToJobs={mockOnBackToJobs}
      />
    );

    expect(screen.getByText('Software Developer')).toBeInTheDocument();
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('₹6-8 LPA')).toBeInTheDocument();
  });

  it('should handle interview completion correctly', async () => {
    const mockOnComplete = jest.fn();
    
    render(
      <InterviewSimulation
        jobTitle="Software Developer"
        companyName="Test Company"
        department="Computer Science"
        onComplete={mockOnComplete}
      />
    );

    // Start interview
    const startButton = screen.getByText('Start Interview');
    fireEvent.click(startButton);

    // Complete interview (simulate answering questions)
    await waitFor(() => {
      expect(mockOnComplete).toHaveBeenCalled();
    });
  });
});
