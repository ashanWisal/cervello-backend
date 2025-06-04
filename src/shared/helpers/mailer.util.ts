import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerUtil {
  private transporter: nodemailer.Transporter;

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
      console.log('Email sent successfully:', info.messageId);
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to send Email');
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
}
