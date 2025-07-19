import { Injectable, Logger } from '@nestjs/common';
import * as XLSX from 'xlsx';
import { MetricsData } from '@imagine-creator/shared';

export interface ExportOptions {
  format: 'json' | 'csv' | 'xlsx';
  filename?: string;
  includeHeaders?: boolean;
  customFields?: string[];
}

export interface ExportResult {
  data: Buffer | string;
  filename: string;
  contentType: string;
  size: number;
}

@Injectable()
export class MetricsExportService {
  private readonly logger = new Logger(MetricsExportService.name);

  /**
   * Export metrics data in the specified format
   */
  async exportMetrics(metrics: MetricsData[], options: ExportOptions): Promise<ExportResult> {
    try {
      this.logger.debug(`Exporting ${metrics.length} metrics in ${options.format} format`);

      switch (options.format) {
        case 'json':
          return this.exportAsJson(metrics, options);
        case 'csv':
          return this.exportAsCsv(metrics, options);
        case 'xlsx':
          return this.exportAsXlsx(metrics, options);
        default:
          throw new Error(`Unsupported export format: ${options.format}`);
      }
    } catch (error) {
      this.logger.error('Failed to export metrics:', error);
      throw error;
    }
  }

  /**
   * Export metrics as JSON
   */
  private exportAsJson(metrics: MetricsData[], options: ExportOptions): ExportResult {
    const exportData = {
      exportedAt: new Date().toISOString(),
      totalRecords: metrics.length,
      data: options.customFields
        ? metrics.map(metric => this.selectFields(metric, options.customFields!))
        : metrics,
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const buffer = Buffer.from(jsonString, 'utf8');

    return {
      data: buffer,
      filename: options.filename || `metrics-export-${this.getTimestamp()}.json`,
      contentType: 'application/json',
      size: buffer.length,
    };
  }

  /**
   * Export metrics as CSV
   */
  private exportAsCsv(metrics: MetricsData[], options: ExportOptions): ExportResult {
    if (metrics.length === 0) {
      const csvString = options.includeHeaders !== false ? 'No data available\n' : '';
      const buffer = Buffer.from(csvString, 'utf8');

      return {
        data: buffer,
        filename: options.filename || `metrics-export-${this.getTimestamp()}.csv`,
        contentType: 'text/csv',
        size: buffer.length,
      };
    }

    // Determine fields to include
    const fields = options.customFields || this.getDefaultCsvFields();
    // Add metadata fields dynamically
    const allMetadataKeys = this.getAllMetadataKeys(metrics);
    const metadataFields = allMetadataKeys.map(key => `metadata.${key}`);
    const allFields = [...fields, ...metadataFields];

    // Create CSV headers
    const headers = options.includeHeaders !== false ? allFields.join(',') + '\n' : '';

    // Convert metrics to CSV rows
    const rows = metrics
      .map(metric => {
        return allFields
          .map(field => {
            const value = this.getNestedValue(metric, field);
            return this.escapeCsvValue(value);
          })
          .join(',');
      })
      .join('\n');

    const csvString = headers + rows + '\n'; // Add trailing newline
    const buffer = Buffer.from(csvString, 'utf8');

    return {
      data: buffer,
      filename: options.filename || `metrics-export-${this.getTimestamp()}.csv`,
      contentType: 'text/csv',
      size: buffer.length,
    };
  }

  /**
   * Export metrics as Excel (XLSX)
   */
  private exportAsXlsx(metrics: MetricsData[], options: ExportOptions): ExportResult {
    // Create a new workbook
    const workbook = XLSX.utils.book_new();

    // Prepare data for the worksheet
    const worksheetData = this.prepareXlsxData(metrics, options);

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Metrics');

    // Add summary sheet
    const summaryData = this.prepareSummaryData(metrics);
    const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');

    // Generate buffer
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return {
      data: buffer,
      filename: options.filename || `metrics-export-${this.getTimestamp()}.xlsx`,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      size: buffer.length,
    };
  }

  /**
   * Prepare data for XLSX export
   */
  private prepareXlsxData(metrics: MetricsData[], options: ExportOptions): any[] {
    return metrics.map(metric => {
      const row: any = {
        ID: metric.id,
        'User ID': metric.userId || 'System',
        Type: metric.type,
        Category: metric.category,
        Action: metric.action,
        Value: metric.value,
        Timestamp: metric.timestamp.toISOString(),
      };

      // Add metadata fields as separate columns
      if (metric.metadata) {
        Object.keys(metric.metadata).forEach(key => {
          row[`Metadata: ${key}`] = this.formatMetadataValue(metric.metadata![key]);
        });
      }

      // Apply custom field selection if specified
      if (options.customFields) {
        const filteredRow: any = {};
        options.customFields.forEach(field => {
          if (row.hasOwnProperty(field)) {
            filteredRow[field] = row[field];
          }
        });
        return filteredRow;
      }

      return row;
    });
  }

  /**
   * Prepare summary data for XLSX export
   */
  private prepareSummaryData(metrics: MetricsData[]): any[] {
    const summary = [
      { Metric: 'Total Records', Value: metrics.length },
      { Metric: 'Export Date', Value: new Date().toISOString() },
      { Metric: 'Date Range', Value: this.getDateRange(metrics) },
    ];

    // Add type breakdown
    const typeBreakdown = metrics.reduce(
      (acc, metric) => {
        acc[metric.type] = (acc[metric.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    Object.entries(typeBreakdown).forEach(([type, count]) => {
      summary.push({ Metric: `${type} Count`, Value: count });
    });

    // Add category breakdown
    const categoryBreakdown = metrics.reduce(
      (acc, metric) => {
        acc[metric.category] = (acc[metric.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    Object.entries(categoryBreakdown).forEach(([category, count]) => {
      summary.push({ Metric: `Category: ${category}`, Value: count });
    });

    return summary;
  }

  /**
   * Get all unique metadata keys from metrics
   */
  private getAllMetadataKeys(metrics: MetricsData[]): string[] {
    const metadataKeys = new Set<string>();

    metrics.forEach(metric => {
      if (metric.metadata && typeof metric.metadata === 'object') {
        Object.keys(metric.metadata).forEach(key => {
          metadataKeys.add(key);
        });
      }
    });

    return Array.from(metadataKeys).sort();
  }

  /**
   * Get default CSV fields
   */
  private getDefaultCsvFields(): string[] {
    return ['id', 'userId', 'type', 'category', 'action', 'value', 'timestamp'];
  }

  /**
   * Select specific fields from a metric object
   */
  private selectFields(metric: MetricsData, fields: string[]): any {
    const result: any = {};
    fields.forEach(field => {
      result[field] = this.getNestedValue(metric, field);
    });
    return result;
  }

  /**
   * Get nested value from an object using dot notation
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : '';
    }, obj);
  }

  /**
   * Escape CSV values to handle commas, quotes, and newlines
   */
  private escapeCsvValue(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }

    const stringValue = String(value);

    // If the value contains commas, quotes, or newlines, wrap it in quotes
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      // Escape existing quotes by doubling them
      const escapedValue = stringValue.replace(/"/g, '""');
      return `"${escapedValue}"`;
    }

    return stringValue;
  }

  /**
   * Format metadata value for display
   */
  private formatMetadataValue(value: any): string {
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  }

  /**
   * Get date range from metrics
   */
  private getDateRange(metrics: MetricsData[]): string {
    if (metrics.length === 0) {
      return 'No data';
    }

    const dates = metrics.map(m => new Date(m.timestamp)).sort((a, b) => a.getTime() - b.getTime());
    const earliest = dates[0];
    const latest = dates[dates.length - 1];

    if (earliest.getTime() === latest.getTime()) {
      return earliest.toISOString();
    }

    return `${earliest.toISOString()} to ${latest.toISOString()}`;
  }

  /**
   * Generate timestamp for filename
   */
  private getTimestamp(): string {
    return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  }

  /**
   * Get appropriate file extension for format
   */
  getFileExtension(format: string): string {
    switch (format) {
      case 'json':
        return '.json';
      case 'csv':
        return '.csv';
      case 'xlsx':
        return '.xlsx';
      default:
        return '.txt';
    }
  }

  /**
   * Validate export options
   */
  validateExportOptions(options: ExportOptions): void {
    const validFormats = ['json', 'csv', 'xlsx'];
    if (!validFormats.includes(options.format)) {
      throw new Error(
        `Invalid export format: ${options.format}. Supported formats: ${validFormats.join(', ')}`
      );
    }

    if (options.filename && !/^[a-zA-Z0-9._-]+$/.test(options.filename)) {
      throw new Error('Filename contains invalid characters');
    }
  }
}
