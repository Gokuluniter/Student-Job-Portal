interface JobOfferEmail {
  to: string;
  subject: string;
  companyName: string;
  jobTitle: string;
  salary: string;
  startDate: string;
  location: string;
  studentName: string;
}

class EmailService {
  private readonly SIMULATION_EMAIL_TEMPLATE = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Job Offer - {companyName}</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .offer-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
            .cta-button { background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
            .simulation-notice { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 Congratulations!</h1>
                <h2>Job Offer from {companyName}</h2>
            </div>
            
            <div class="content">
                <p>Dear {studentName},</p>
                
                <p>We are delighted to inform you that after careful consideration of your application and excellent performance in our interview process, we are pleased to offer you the position of <strong>{jobTitle}</strong> at {companyName}.</p>
                
                <div class="simulation-notice">
                    <strong>📋 Simulation Notice:</strong> This is a simulated job offer as part of our Student Job Portal's complete hiring experience. This email demonstrates what a real job offer would look like.
                </div>
                
                <div class="offer-details">
                    <h3>📋 Offer Details</h3>
                    <ul>
                        <li><strong>Position:</strong> {jobTitle}</li>
                        <li><strong>Company:</strong> {companyName}</li>
                        <li><strong>Salary:</strong> {salary}</li>
                        <li><strong>Start Date:</strong> {startDate}</li>
                        <li><strong>Location:</strong> {location}</li>
                        <li><strong>Employment Type:</strong> Full-time</li>
                    </ul>
                </div>
                
                <p>Your impressive resume score of <strong>85/100</strong> and outstanding interview performance (92/100) made you stand out among all candidates. We were particularly impressed by your technical skills and problem-solving abilities.</p>
                
                <p>To accept this offer, please reply to this email with "I ACCEPT" within 7 days. We look forward to welcoming you to our team!</p>
                
                <div style="text-align: center;">
                    <a href="mailto:hr@{companyName.toLowerCase().replace(/\s+/g, '')}.com?subject=Accepting Job Offer - {jobTitle}" class="cta-button">
                        📧 Accept Offer via Email
                    </a>
                </div>
                
                <p>If you have any questions about this offer, please don't hesitate to contact our HR department.</p>
                
                <p>Once again, congratulations on this achievement!</p>
                
                <p>Best regards,<br>
                <strong>HR Department</strong><br>
                {companyName}</p>
            </div>
            
            <div class="footer">
                <p>This is a simulated email from the Student Job Portal</p>
                <p>© 2024 Student Job Portal - Practice makes perfect!</p>
            </div>
        </div>
    </body>
    </html>
  `;

  async sendJobOffer(offerData: JobOfferEmail): Promise<{ success: boolean; message: string }> {
    try {
      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real implementation, you would integrate with an email service like:
      // - SendGrid
      // - AWS SES
      // - Nodemailer with SMTP
      // - Mailgun
      // - Resend

      const emailContent = this.SIMULATION_EMAIL_TEMPLATE
        .replace(/{companyName}/g, offerData.companyName)
        .replace(/{jobTitle}/g, offerData.jobTitle)
        .replace(/{salary}/g, offerData.salary)
        .replace(/{startDate}/g, offerData.startDate)
        .replace(/{location}/g, offerData.location)
        .replace(/{studentName}/g, offerData.studentName);

      // For simulation purposes, we'll log the email content
      console.log('📧 SIMULATED EMAIL SENT:');
      console.log('To:', offerData.to);
      console.log('Subject:', offerData.subject);
      console.log('Content:', emailContent);

      // In a real implementation, you would send the actual email here
      // await this.sendActualEmail(offerData.to, offerData.subject, emailContent);

      return {
        success: true,
        message: `Job offer email sent successfully to ${offerData.to}`
      };

    } catch (error) {
      console.error('Email sending failed:', error);
      return {
        success: false,
        message: 'Failed to send job offer email'
      };
    }
  }

  // This method would be implemented for actual email sending
  private async sendActualEmail(to: string, subject: string, htmlContent: string): Promise<void> {
    // Example implementation with SendGrid:
    /*
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    const msg = {
      to: to,
      from: process.env.FROM_EMAIL,
      subject: subject,
      html: htmlContent,
    };
    
    await sgMail.send(msg);
    */

    // Example implementation with AWS SES:
    /*
    const AWS = require('aws-sdk');
    const ses = new AWS.SES({ region: 'us-east-1' });
    
    const params = {
      Destination: { ToAddresses: [to] },
      Message: {
        Body: { Html: { Data: htmlContent } },
        Subject: { Data: subject }
      },
      Source: process.env.FROM_EMAIL
    };
    
    await ses.sendEmail(params).promise();
    */

    throw new Error('Actual email sending not implemented - this is a simulation');
  }

  generateJobOfferData(
    studentEmail: string,
    studentName: string,
    companyName: string,
    jobTitle: string,
    salary: string,
    location: string
  ): JobOfferEmail {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 14); // 2 weeks from now

    return {
      to: studentEmail,
      subject: `🎉 Job Offer: ${jobTitle} at ${companyName}`,
      companyName,
      jobTitle,
      salary,
      startDate: startDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      location,
      studentName
    };
  }

  // Method to preview email content (useful for testing)
  previewJobOfferEmail(offerData: JobOfferEmail): string {
    return this.SIMULATION_EMAIL_TEMPLATE
      .replace(/{companyName}/g, offerData.companyName)
      .replace(/{jobTitle}/g, offerData.jobTitle)
      .replace(/{salary}/g, offerData.salary)
      .replace(/{startDate}/g, offerData.startDate)
      .replace(/{location}/g, offerData.location)
      .replace(/{studentName}/g, offerData.studentName);
  }

  // Simulate accepting the job offer
  async acceptJobOffer(offerData: JobOfferEmail): Promise<{ success: boolean; message: string }> {
    try {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Generate acceptance email content
      const acceptanceEmail = this.generateAcceptanceEmail(offerData);
      
      console.log('📧 JOB OFFER ACCEPTED:');
      console.log('From:', offerData.to);
      console.log('To:', `hr@${offerData.companyName.toLowerCase().replace(/\s+/g, '')}.com`);
      console.log('Subject:', `ACCEPTED: ${offerData.jobTitle} at ${offerData.companyName}`);
      console.log('Content:', acceptanceEmail);

      return {
        success: true,
        message: `Job offer accepted! Confirmation sent to ${offerData.companyName} HR department.`
      };

    } catch (error) {
      console.error('Job offer acceptance failed:', error);
      return {
        success: false,
        message: 'Failed to accept job offer'
      };
    }
  }

  generateAcceptanceEmail(offerData: JobOfferEmail): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Job Offer Acceptance - ${offerData.companyName}</title>
          <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .acceptance-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745; }
              .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
              .simulation-notice { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
          </style>
      </head>
      <body>
          <div class="container">
              <div class="header">
                  <h1>🎉 I ACCEPT!</h1>
                  <h2>Job Offer Acceptance</h2>
              </div>
              
              <div class="content">
                  <p>Dear HR Department,</p>
                  
                  <p>I am writing to formally accept the job offer for the position of <strong>${offerData.jobTitle}</strong> at <strong>${offerData.companyName}</strong>.</p>
                  
                  <div class="simulation-notice">
                      <strong>📋 Simulation Notice:</strong> This is a simulated job offer acceptance as part of our Student Job Portal's complete hiring experience.
                  </div>
                  
                  <div class="acceptance-details">
                      <h3>✅ Acceptance Details</h3>
                      <ul>
                          <li><strong>Position:</strong> ${offerData.jobTitle}</li>
                          <li><strong>Company:</strong> ${offerData.companyName}</li>
                          <li><strong>Salary:</strong> ${offerData.salary}</li>
                          <li><strong>Start Date:</strong> ${offerData.startDate}</li>
                          <li><strong>Location:</strong> ${offerData.location}</li>
                      </ul>
                  </div>
                  
                  <p>I am excited to join the team and contribute to ${offerData.companyName}'s success. I look forward to starting on ${offerData.startDate} and making a positive impact in my new role.</p>
                  
                  <p>Please let me know if there are any additional steps I need to complete before my start date, such as background checks, paperwork, or orientation sessions.</p>
                  
                  <p>Thank you for this wonderful opportunity!</p>
                  
                  <p>Best regards,<br>
                  <strong>${offerData.studentName}</strong><br>
                  ${offerData.to}</p>
              </div>
              
              <div class="footer">
                  <p>This is a simulated email from the Student Job Portal</p>
                  <p>© 2024 Student Job Portal - Practice makes perfect!</p>
              </div>
          </div>
      </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
export default emailService;
