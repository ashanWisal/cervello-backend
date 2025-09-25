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

    const resetPasswordUrl = `${frontendUrl}/reset-password`;

    const loginCredentials = tempPassword
      ? `
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4CAF50;">
        <h3 style="color: #495057; margin-top: 0;">Your Login Credentials</h3>
        <p style="margin: 10px 0;"><strong>Email:</strong> ${employeeEmail}</p>
        <p style="margin: 10px 0;"><strong>Temporary Password:</strong> ${tempPassword}</p>
        
        <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #ffc107;">
          <h4 style="color: #856404; margin-top: 0;">🔐 Security Notice</h4>
          <p style="color: #856404; margin: 0; font-size: 14px;">
            <strong>Important:</strong> This is a temporary password. You must reset it before accessing your account.
          </p>
        </div>
        
        <div style="text-align: center; margin: 20px 0;">
          <a href="${resetPasswordUrl}" 
             style="display: inline-block; background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
            🔑 Reset Your Password
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6c757d; margin-top: 15px; font-style: italic; text-align: center;">
          Click the button above to set your secure password and access your account.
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

            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #495057; margin-top: 0;">Next Steps</h3>
              <ol style="color: #555; line-height: 1.6;">
                <li><strong>Reset your password</strong> using the temporary password provided above</li>
                <li><strong>Log in to your account</strong> with your new secure password</li>
                <li>Complete your profile setup</li>
                <li>Review your role-specific responsibilities</li>
                <li>Contact your supervisor if you have any questions</li>
              </ol>
              
              <div style="text-align: center; margin-top: 20px;">
                <a href="${resetPasswordUrl}" 
                   style="display: inline-block; background-color: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-right: 10px;">
                  🔑 Reset Password
                
              </div>
            </div>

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
}
