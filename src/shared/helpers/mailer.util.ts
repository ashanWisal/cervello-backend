import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerUtil {
  private readonly logger = new Logger(MailerUtil.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587, // Use port 587 for TLS
      secure: false, // Set to false for TLS
      auth: {
        user: this.configService.get<string>('NODE_MAILER_USER'),
        pass: this.configService.get<string>('NODE_MAILER_PASS'),
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Test connection on startup
    this.testConnection();
  }

  /**
   * Test SMTP connection
   */
  private async testConnection(): Promise<void> {
    try {
      this.logger.log(`🔌 Testing SMTP connection...`);
      await this.transporter.verify();
      this.logger.log(`✅ SMTP connection verified successfully`);
    } catch (error) {
      this.logger.error(`❌ SMTP connection verification failed:`, error);
      this.logger.error(`Error details:`, {
        message: error.message,
        code: error.code,
        command: error.command,
      });
    }
  }

  /**
   * Send OTP via email
   */
  async sendMail(email: string, otp: string): Promise<void> {
    const mailOptions = {
      from: this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: email,
      subject: 'Your OTP Code for Email Verification',
      html: `
        <html>
          <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; color: #333; padding: 20px;">
            <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);">
              <h2 style="text-align: center; color: #4CAF50;">Verify Your Email</h2>
              <p style="font-size: 18px; color: #555;">Thank you for signing up! To verify your email address, please use the following One-Time Password (OTP):</p>
              <h3 style="text-align: center; font-size: 36px; font-weight: bold; color: #4CAF50;">${otp}</h3>
              <p style="text-align: center; font-size: 16px; color: #777;">This OTP will expire in 10 minutes.</p>
              <p style="text-align: center; font-size: 14px; color: #888;">If you didn't request this, please ignore this email.</p>
              <footer style="text-align: center; margin-top: 30px; font-size: 12px; color: #aaa;">
                <p>&copy; 2025 Cervello Global . All rights reserved.</p>
              </footer>
            </div>
          </body>
        </html>
      `,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`OTP email sent successfully: ${info.messageId}`);
    } catch (error) {
      this.logger.error('Failed to send OTP email:', error);
      throw new InternalServerErrorException('Failed to send Email');
    }
  }

  /**
   * Send shipment notification email
   */
  async sendShipmentNotification(
    recipients: string[],
    subject: string,
    htmlContent: string,
    fromEmail?: string,
  ): Promise<void> {
    if (!recipients || recipients.length === 0) {
      throw new InternalServerErrorException('Recipients list cannot be empty');
    }

    const mailOptions = {
      from:
        fromEmail ||
        this.configService.get<string>('NODE_MAILER_SHIPMENT_FROM_EMAIL') ||
        this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: recipients.join(', '),
      subject: subject,
      html: htmlContent,
      replyTo:
        this.configService.get<string>('NODE_MAILER_SHIPMENT_REPLY_TO') ||
        this.configService.get<string>('NODE_MAILER_EMAIL'),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Shipment notification sent successfully: ${info.messageId} to ${recipients.length} recipients`,
      );
    } catch (error) {
      this.logger.error('Failed to send shipment notification:', error);
      throw new InternalServerErrorException(
        'Failed to send shipment notification',
      );
    }
  }

  /**
   * Send employee welcome email after creation
   */
  async sendEmployeeWelcomeEmail(
    employeeEmail: string,
    employeeName: string,
    role: string,
    tempPassword?: string,
  ): Promise<void> {
    const mailOptions = {
      from: this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: employeeEmail,
      subject: `Welcome to Cervello Global - Your ${role} Account is Ready`,
      html: this.generateEmployeeWelcomeTemplate(
        employeeEmail,
        employeeName,
        role,
        tempPassword,
      ),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Employee welcome email sent successfully: ${info.messageId} to ${employeeEmail}`,
      );
    } catch (error) {
      this.logger.error('Failed to send employee welcome email:', error);
      throw new InternalServerErrorException(
        'Failed to send employee welcome email',
      );
    }
  }

  /**
   * Generate employee welcome email template
   */
  private generateEmployeeWelcomeTemplate(
    employeeEmail: string,
    employeeName: string,
    role: string,
    tempPassword?: string,
  ): string {
    // Get the frontend URL from environment or use localhost for development
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:5173';
    // const loginUrl = `${frontendUrl}/reset-password`;

    const loginUrl = `${frontendUrl}`;

    const loginCredentials = tempPassword
      ? `
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4CAF50;">
        <h3 style="color: #495057; margin-top: 0;">Your Login Credentials</h3>
        <p style="margin: 10px 0;"><strong>Email:</strong> ${employeeEmail}</p>
        <p style="margin: 10px 0;"><strong>Password:</strong> ${tempPassword}</p>
        
        
        
        <div style="text-align: center; margin: 20px 0;">
          <a href="${loginUrl}" 
             style="display: inline-block; background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
            Login to your Account
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6c757d; margin-top: 15px; font-style: italic; text-align: center;">
          Click the button above to login your account.
        </p>
      </div>
    `
      : '';

    const roleSpecificInfo = this.getRoleSpecificWelcomeInfo(role);

    return `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; color: #333; padding: 20px; margin: 0;">
          <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #4CAF50; margin: 0;">Welcome to Cervello Global!</h1>
              <p style="color: #666; font-size: 18px; margin: 10px 0;">Your ${role} account has been created successfully</p>
            </div>
            
            <div style="background-color: #e8f5e8; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <h2 style="color: #2e7d32; margin-top: 0;">Hello ${employeeName}!</h2>
              <p style="font-size: 16px; line-height: 1.6; margin: 0;">
                We're excited to welcome you to the Cervello Global team as a <strong>${role}</strong>. 
                Your account has been set up and you can access our platform immediately.
              </p>
            </div>


            ${loginCredentials}

            
            <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
              <h4 style="color: #856404; margin-top: 0;">Important Information</h4>
              <p style="color: #856404; margin: 0; font-size: 14px;">
                ${roleSpecificInfo}
              </p>
            </div>

            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #666; font-size: 14px; margin: 0;">
                If you have any questions or need assistance, please contact our support team.
              </p>
             
              <p style="color: #888; font-size: 12px; margin: 10px 0 0 0;">
                © 2025 Cervello Global. All rights reserved.
              </p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Get role-specific welcome information
   */
  private getRoleSpecificWelcomeInfo(role: string): string {
    switch (role.toLowerCase()) {
      case 'dispatcher':
        return 'As a Dispatcher, you will be responsible for coordinating shipments, managing driver assignments, and ensuring timely deliveries. Please familiarize yourself with the shipment management system.';
      case 'quote manager':
        return 'As a Quote Manager, you will handle customer quotations, manage pricing strategies, and coordinate with dispatchers. Please review the quotation system and pricing guidelines.';
      case 'hr':
        return 'As an HR representative, you will manage employee records, handle recruitment processes, and ensure compliance with company policies. Please review the HR management system.';
      default:
        return 'Please review your role-specific responsibilities and reach out to your supervisor for guidance on getting started.';
    }
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('SMTP connection verified successfully');
      return true;
    } catch (error) {
      console.error('SMTP connection verification failed:', error);
      return false;
    }
  }

  async sendPasswordResetMail(email: string, otp: string): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const resetUrl = `${frontendUrl}/reset-password?otp=${otp}&email=${email}`;

    const mailOptions = {
      from: this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: email,
      subject: 'Reset Your Password - Cervello Global',
      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; color: #333; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);">
            <h2 style="text-align: center; color: #0A5185;">Reset Your Password</h2>
            <p style="font-size: 18px; color: #555;">You requested to reset your password. Click the button below to reset it:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #0A5185; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
            </div>
            <p style="text-align: center; font-size: 16px; color: #777;">Or use this OTP code: <strong>${otp}</strong></p>
            <p style="text-align: center; font-size: 14px; color: #888;">This link will expire in 10 minutes.</p>
            <p style="text-align: center; font-size: 14px; color: #888;">If you didn't request this, please ignore this email.</p>
            <footer style="text-align: center; margin-top: 30px; font-size: 12px; color: #aaa;">
              <p>&copy; 2025 Cervello Global. All rights reserved.</p>
            </footer>
          </div>
        </body>
      </html>
    `,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Password reset email sent successfully: ${info.messageId}`,
      );
    } catch (error) {
      this.logger.error('Failed to send password reset email:', error);
      throw new InternalServerErrorException(
        'Failed to send password reset email',
      );
    }
  }

  /**
   * Send interview invitation email to candidate
   */
  async sendInterviewInvitation(
    candidateEmail: string,
    candidateName: string,
    candidatePhone: string | undefined,
    jobTitle: string,
    jobDescription: string | undefined,
    interviewDate: Date | string,
    interviewTime: string | undefined,
    interviewLocation?: string | undefined,
    companyName?: string,
  ): Promise<void> {
    const company = companyName || 'Cervello Global';

    this.configService.get<string>('NODE_MAILER_EMAIL');

    // Format interview date
    const interviewDateObj =
      typeof interviewDate === 'string'
        ? new Date(interviewDate)
        : interviewDate;
    const formattedDate = interviewDateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Format time if provided
    let formattedTime = interviewTime || '';
    if (!formattedTime && interviewDateObj instanceof Date) {
      formattedTime = interviewDateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    }

    // Format job description (truncate if too long)
    const jobDesc =
      jobDescription && jobDescription.length > 200
        ? jobDescription.substring(0, 200) + '...'
        : jobDescription || 'Not provided';

    const mailOptions = {
      from: this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: candidateEmail,
      subject: `Interview Invitation - ${jobTitle} at ${company}`,
      html: this.generateInterviewInvitationTemplate(
        candidateName,
        candidateEmail,
        candidatePhone,
        jobTitle,
        jobDesc,
        formattedDate,
        formattedTime,
        interviewLocation,
      ),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Interview invitation email sent successfully: ${info.messageId} to ${candidateEmail}`,
      );
    } catch (error) {
      this.logger.error('Failed to send interview invitation email:', error);
      throw new InternalServerErrorException(
        'Failed to send interview invitation email',
      );
    }
  }

  /**
   * Generate professional interview invitation email template
   */
  private generateInterviewInvitationTemplate(
    candidateName: string,
    candidateEmail: string,
    candidatePhone: string | undefined,
    jobTitle: string,
    jobDescription: string,
    interviewDate: string,
    interviewTime: string,
    companyName: string,
  ): string {
    const phoneDisplay = candidatePhone || 'Not provided';

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Interview Invitation - ${companyName}</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; color: #333; padding: 20px; margin: 0;">
        <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 10px; box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1); overflow: hidden;">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">${companyName}</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Interview Invitation</p>
          </div>

          <!-- Content -->
          <div style="padding: 30px;">
            
            <!-- Greeting -->
            <div style="margin-bottom: 25px;">
              <h2 style="color: #667eea; margin: 0 0 10px 0; font-size: 24px;">Dear ${candidateName},</h2>
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0;">
                We are pleased to invite you for an interview for the position of <strong>${jobTitle}</strong> at ${companyName}.
                We were impressed with your application and would like to learn more about your qualifications and experience.
              </p>
            </div>

            <!-- Candidate Information Section -->
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #495057; margin-top: 0; margin-bottom: 15px; font-size: 18px;">Candidate Information</h3>
              <div style="margin-bottom: 10px;">
                <strong style="color: #495057;">Full Name:</strong>
                <span style="color: #6c757d; margin-left: 10px;">${candidateName}</span>
              </div>
              <div style="margin-bottom: 10px;">
                <strong style="color: #495057;">Email:</strong>
                <span style="color: #6c757d; margin-left: 10px;">${candidateEmail}</span>
              </div>
              <div style="margin-bottom: 0;">
                <strong style="color: #495057;">Phone:</strong>
                <span style="color: #6c757d; margin-left: 10px;">${phoneDisplay}</span>
              </div>
            </div>

            <!-- Interview Details Section -->
            <div style="background-color: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196f3;">
              <h3 style="color: #1976d2; margin-top: 0; margin-bottom: 15px; font-size: 18px;">Interview Details</h3>
              
              <div style="margin-bottom: 12px;">
                <strong style="color: #1976d2;">Position:</strong>
                <span style="color: #424242; margin-left: 10px; font-weight: 500;">${jobTitle}</span>
              </div>
              
              <div style="margin-bottom: 12px;">
                <strong style="color: #1976d2;">Date:</strong>
                <span style="color: #424242; margin-left: 10px; font-weight: 500;">${interviewDate}</span>
              </div>
              
              ${
                interviewTime
                  ? `
              <div style="margin-bottom: 12px;">
                <strong style="color: #1976d2;">Time:</strong>
                <span style="color: #424242; margin-left: 10px; font-weight: 500;">${interviewTime}</span>
              </div>
              `
                  : ''
              }
              
       

            <!-- Job Description Section -->
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #495057; margin-top: 0; margin-bottom: 15px; font-size: 18px;">Position Overview</h3>
              <p style="color: #6c757d; margin: 0; font-size: 14px; line-height: 1.6;">${jobDescription}</p>
            </div>

            <!-- Closing -->
            <div style="margin-top: 30px;">
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0 0 10px 0;">
                We look forward to meeting you and learning more about how you can contribute to our team.
              </p>
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0;">
                Best regards,<br>
                <strong style="color: #667eea;">HR Team</strong><br>
                STRATUM-X
              </p>
            </div>

          </div>

          <!-- Footer -->
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
            <p style="color: #6c757d; font-size: 12px; margin: 5px 0;">
              This is an automated email. Please do not reply directly to this message.
            </p>
            <p style="color: #6c757d; font-size: 12px; margin: 5px 0;">
              &copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.
            </p>
          </div>

        </div>
      </body>
      </html>
    `;
  }

  /**
   * Send hiring confirmation email to candidate
   */
  async sendHiringEmail(
    candidateEmail: string,
    candidateName: string,
    jobTitle: string,
    hireDate: Date | string,
  ): Promise<void> {
    // Format hire date
    const hireDateObj =
      typeof hireDate === 'string' ? new Date(hireDate) : hireDate;
    const formattedHireDate = hireDateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const mailOptions = {
      from: this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: candidateEmail,
      subject: `Congratulations! You've Been Hired - ${jobTitle} at STRATUM-X`,
      html: this.generateHiringEmailTemplate(
        candidateName,
        jobTitle,
        formattedHireDate,
      ),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Hiring email sent successfully: ${info.messageId} to ${candidateEmail}`,
      );
    } catch (error) {
      this.logger.error('Failed to send hiring email:', error);
      throw new InternalServerErrorException('Failed to send hiring email');
    }
  }

  /**
   * Generate professional hiring confirmation email template
   */
  private generateHiringEmailTemplate(
    candidateName: string,
    jobTitle: string,
    hireDate: string,
  ): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Congratulations! You've Been Hired - STRATUM-X</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; color: #333; padding: 20px; margin: 0;">
        <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 10px; box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1); overflow: hidden;">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">STRATUM-X</h1>
            <p style="margin: 10px 0 0 0; font-size: 18px; opacity: 0.95;">🎉 Congratulations! 🎉</p>
          </div>

          <!-- Content -->
          <div style="padding: 30px;">
            
            <!-- Greeting -->
            <div style="margin-bottom: 20px;">
              <h2 style="color: #28a745; margin: 0 0 15px 0; font-size: 24px;">Dear ${candidateName},</h2>
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0;">
                We are thrilled to inform you that you have been selected for the position of <strong style="color: #28a745;">${jobTitle}</strong> at STRATUM-X.
              </p>
            </div>

            <!-- Hire Date -->
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #28a745;">
              <p style="color: #555; margin: 0; font-size: 14px;">
                <strong>Hire Date:</strong> ${hireDate}
              </p>
            </div>

            <!-- Closing -->
            <div style="margin-top: 30px;">
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0;">
                Welcome aboard!<br>
                <strong style="color: #28a745;">HR Team</strong><br>
                STRATUM-X
              </p>
            </div>

          </div>

          <!-- Footer -->
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
            <p style="color: #6c757d; font-size: 12px; margin: 5px 0;">
              &copy; ${new Date().getFullYear()} STRATUM-X. All rights reserved.
            </p>
          </div>

        </div>
      </body>
      </html>
    `;
  }

  /**
   * Send driver registration confirmation email
   */
  async sendDriverRegistrationEmail(
    driverName: string,
    driverEmail: string,
    driverType: string,
    registrationDate: Date | string,
  ): Promise<void> {
    // Format registration date
    const regDateObj =
      typeof registrationDate === 'string'
        ? new Date(registrationDate)
        : registrationDate;
    const formattedDate = regDateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const mailOptions = {
      from: this.configService.get<string>('NODE_MAILER_EMAIL'),
      to: driverEmail,
      subject: 'Welcome to STRATUM-X - Driver Registration Confirmation',
      html: this.generateDriverRegistrationTemplate(
        driverName,
        driverEmail,
        driverType,
        formattedDate,
      ),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Driver registration email sent successfully: ${info.messageId} to ${driverEmail}`,
      );
    } catch (error) {
      this.logger.error('Failed to send driver registration email:', error);
      throw new InternalServerErrorException(
        'Failed to send driver registration email',
      );
    }
  }

  /**
   * Generate professional driver registration email template
   */
  private generateDriverRegistrationTemplate(
    driverName: string,
    driverEmail: string,
    driverType: string,
    registrationDate: string,
  ): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to STRATUM-X - Driver Registration</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; color: #333; padding: 20px; margin: 0;">
        <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 10px; box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1); overflow: hidden;">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">STRATUM-X</h1>
            <p style="margin: 10px 0 0 0; font-size: 18px; opacity: 0.95;">🚛 Welcome!</p>
          </div>

          <!-- Content -->
          <div style="padding: 30px;">
            
            <!-- Greeting -->
            <div style="margin-bottom: 20px;">
              <h2 style="color: #667eea; margin: 0 0 15px 0; font-size: 24px;">Dear ${driverName},</h2>
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0;">
                Your <strong>${driverType}</strong> account has been successfully created and registered with STRATUM-X.
              </p>
            </div>

            <!-- Driver Information -->
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="color: #555; margin: 0 0 10px 0; font-size: 14px;">
                <strong>Email:</strong> ${driverEmail}
              </p>
              <p style="color: #555; margin: 0; font-size: 14px;">
                <strong>Registration Date:</strong> ${registrationDate}
              </p>
            </div>

            <!-- Closing -->
            <div style="margin-top: 30px;">
              <p style="font-size: 16px; line-height: 1.6; color: #555; margin: 0;">
                Welcome aboard!<br>
                <strong style="color: #667eea;">STRATUM-X Team</strong>
              </p>
            </div>

          </div>

          <!-- Footer -->
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
            <p style="color: #6c757d; font-size: 12px; margin: 5px 0;">
              &copy; ${new Date().getFullYear()} STRATUM-X. All rights reserved.
            </p>
          </div>

        </div>
      </body>
      </html>
    `;
  }
}
