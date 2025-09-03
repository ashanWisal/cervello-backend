import { Logger } from '@nestjs/common';
import { readFileSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

export class EmailTemplateHelper {
  private static readonly logger = new Logger(EmailTemplateHelper.name);

  /**
   * Get the correct template path for both dev and prod
   */
  private static getTemplatePath(): string {
    return join(
      process.cwd(),
      'src',
      'shared',
      'helpers',
      'email-templates',
      'shipment',
    );
  }

  /**
   * Render email template with context data
   */
  static async renderTemplate(
    templateName: string,
    context: Record<string, any>,
  ): Promise<string> {
    const TEMPLATE_PATH = this.getTemplatePath();

    try {
      this.logger.log(`📁 Looking in: ${TEMPLATE_PATH}`);

      // Check if template directory exists
      if (!existsSync(TEMPLATE_PATH)) {
        return this.getFallbackTemplate();
      }

      const templatePath = join(TEMPLATE_PATH, `${templateName}.template.html`);

      this.logger.log(`🔍 Looking for: ${templateName}.template.html`);

      if (!existsSync(templatePath)) {
        this.logAvailableTemplates(TEMPLATE_PATH);
        return this.getFallbackTemplate();
      }

      let template = readFileSync(templatePath, 'utf-8');

      // Replace placeholders with context values
      template = this.replacePlaceholders(template, context);

      return template;
    } catch {
      return this.getFallbackTemplate();
    }
  }

  /**
   * Replace template placeholders with context values
   */
  private static replacePlaceholders(
    template: string,
    context: Record<string, any>,
  ): string {
    let processedTemplate = template;

    Object.keys(context).forEach((key) => {
      const placeholder = `{${key}}`;
      const value = context[key] || '';
      processedTemplate = processedTemplate.replace(
        new RegExp(placeholder, 'g'),
        value,
      );
    });

    return processedTemplate;
  }

  /**
   * Get fallback template when main template fails
   */
  private static getFallbackTemplate(): string {
    return `...`; // Your existing fallback template
  }

  /**
   * Log available templates for debugging
   */
  private static logAvailableTemplates(templatePath: string): void {
    try {
      const files = readdirSync(templatePath);
      files.forEach((file) => this.logger.log(`   - ${file}`));
    } catch (error) {
      this.logger.error('Error reading template directory:', error);
    }
  }
}
