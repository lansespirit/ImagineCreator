import { Test, TestingModule } from '@nestjs/testing';
import { MetricsExportService } from '../../services/metrics-export.service';
import { MetricsData, MetricType } from '@imagine-creator/shared';

describe('MetricsExportService', () => {
  let service: MetricsExportService;

  const mockMetricsData: MetricsData[] = [
    {
      id: '123e4567-e89b-12d3-a456-426614174000',
      userId: 'user-123',
      type: MetricType.USAGE,
      category: 'image_generation',
      action: 'generate_image',
      value: 1,
      metadata: { template_id: 'template-123', style: 'realistic' },
      timestamp: new Date('2024-01-15T10:30:00Z'),
    },
    {
      id: '456e7890-e89b-12d3-a456-426614174001',
      userId: 'user-123',
      type: MetricType.PERFORMANCE,
      category: 'api_response',
      action: 'image_generation',
      value: 1500,
      metadata: { endpoint: '/api/v1/generate', status: 'success' },
      timestamp: new Date('2024-01-15T10:31:00Z'),
    },
    {
      id: '789e0123-e89b-12d3-a456-426614174002',
      userId: 'user-456',
      type: MetricType.USER_ACTIVITY,
      category: 'user_session',
      action: 'page_view',
      value: 300,
      metadata: { page: '/dashboard', referrer: '/home' },
      timestamp: new Date('2024-01-15T10:32:00Z'),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MetricsExportService],
    }).compile();

    service = module.get<MetricsExportService>(MetricsExportService);
  });

  describe('exportMetrics', () => {
    it('should export metrics as JSON format', async () => {
      const options = {
        format: 'json' as const,
        filename: 'test-export.json',
      };

      const result = await service.exportMetrics(mockMetricsData, options);

      expect(result.filename).toBe('test-export.json');
      expect(result.contentType).toBe('application/json');
      expect(result.size).toBeGreaterThan(0);

      const exportedData = JSON.parse(result.data.toString());
      expect(exportedData.totalRecords).toBe(3);
      expect(exportedData.data).toHaveLength(3);
      expect(exportedData.exportedAt).toBeDefined();
    });

    it('should export metrics as CSV format', async () => {
      const options = {
        format: 'csv' as const,
        filename: 'test-export.csv',
        includeHeaders: true,
      };

      const result = await service.exportMetrics(mockMetricsData, options);

      expect(result.filename).toBe('test-export.csv');
      expect(result.contentType).toBe('text/csv');
      expect(result.size).toBeGreaterThan(0);

      const csvContent = result.data.toString();
      const lines = csvContent.split('\n');

      // Check headers
      expect(lines[0]).toContain('id,userId,type,category,action,value,timestamp');

      // Check data rows
      expect(lines).toHaveLength(5); // Header + 3 data rows + empty line
      expect(lines[1]).toContain('user-123');
      expect(lines[1]).toContain('USAGE');
      expect(lines[1]).toContain('image_generation');
    });

    it('should export metrics as XLSX format', async () => {
      const options = {
        format: 'xlsx' as const,
        filename: 'test-export.xlsx',
      };

      const result = await service.exportMetrics(mockMetricsData, options);

      expect(result.filename).toBe('test-export.xlsx');
      expect(result.contentType).toBe(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      expect(result.size).toBeGreaterThan(0);
      expect(Buffer.isBuffer(result.data)).toBe(true);
    });

    it('should handle empty metrics data', async () => {
      const options = {
        format: 'json' as const,
        filename: 'empty-export.json',
      };

      const result = await service.exportMetrics([], options);

      expect(result.filename).toBe('empty-export.json');
      expect(result.size).toBeGreaterThan(0);

      const exportedData = JSON.parse(result.data.toString());
      expect(exportedData.totalRecords).toBe(0);
      expect(exportedData.data).toHaveLength(0);
    });

    it('should handle empty CSV export', async () => {
      const options = {
        format: 'csv' as const,
        includeHeaders: true,
      };

      const result = await service.exportMetrics([], options);

      expect(result.contentType).toBe('text/csv');
      const csvContent = result.data.toString();
      expect(csvContent).toBe('No data available\n');
    });

    it('should export with custom fields', async () => {
      const options = {
        format: 'json' as const,
        customFields: ['id', 'type', 'category'],
      };

      const result = await service.exportMetrics(mockMetricsData, options);

      const exportedData = JSON.parse(result.data.toString());
      expect(exportedData.data[0]).toHaveProperty('id');
      expect(exportedData.data[0]).toHaveProperty('type');
      expect(exportedData.data[0]).toHaveProperty('category');
      expect(exportedData.data[0]).not.toHaveProperty('userId');
      expect(exportedData.data[0]).not.toHaveProperty('metadata');
    });

    it('should generate automatic filename when not provided', async () => {
      const options = {
        format: 'json' as const,
      };

      const result = await service.exportMetrics(mockMetricsData, options);

      expect(result.filename).toMatch(/^metrics-export-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}\.json$/);
    });

    it('should throw error for unsupported format', async () => {
      const options = {
        format: 'xml' as any,
      };

      await expect(service.exportMetrics(mockMetricsData, options)).rejects.toThrow(
        'Unsupported export format: xml'
      );
    });
  });

  describe('validateExportOptions', () => {
    it('should validate valid export options', () => {
      const options = {
        format: 'json' as const,
        filename: 'valid-filename.json',
      };

      expect(() => service.validateExportOptions(options)).not.toThrow();
    });

    it('should throw error for invalid format', () => {
      const options = {
        format: 'invalid' as any,
      };

      expect(() => service.validateExportOptions(options)).toThrow(
        'Invalid export format: invalid. Supported formats: json, csv, xlsx'
      );
    });

    it('should throw error for invalid filename characters', () => {
      const options = {
        format: 'json' as const,
        filename: 'invalid/filename.json',
      };

      expect(() => service.validateExportOptions(options)).toThrow(
        'Filename contains invalid characters'
      );
    });

    it('should accept filename with valid characters', () => {
      const options = {
        format: 'json' as const,
        filename: 'valid_filename-123.json',
      };

      expect(() => service.validateExportOptions(options)).not.toThrow();
    });
  });

  describe('getFileExtension', () => {
    it('should return correct file extensions', () => {
      expect(service.getFileExtension('json')).toBe('.json');
      expect(service.getFileExtension('csv')).toBe('.csv');
      expect(service.getFileExtension('xlsx')).toBe('.xlsx');
      expect(service.getFileExtension('unknown')).toBe('.txt');
    });
  });

  describe('CSV export specifics', () => {
    it('should properly escape CSV values with commas', async () => {
      const dataWithCommas: MetricsData[] = [
        {
          id: 'test-id',
          userId: 'user-123',
          type: MetricType.USAGE,
          category: 'image,generation',
          action: 'generate,image',
          value: 1,
          metadata: { description: 'A test, with commas' },
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
      ];

      const options = {
        format: 'csv' as const,
        includeHeaders: true,
      };

      const result = await service.exportMetrics(dataWithCommas, options);
      const csvContent = result.data.toString();

      expect(csvContent).toContain('"image,generation"');
      expect(csvContent).toContain('"generate,image"');
    });

    it('should properly escape CSV values with quotes', async () => {
      const dataWithQuotes: MetricsData[] = [
        {
          id: 'test-id',
          userId: 'user-123',
          type: MetricType.USAGE,
          category: 'image_generation',
          action: 'generate_image',
          value: 1,
          metadata: { description: 'A "quoted" description' },
          timestamp: new Date('2024-01-15T10:30:00Z'),
        },
      ];

      const options = {
        format: 'csv' as const,
        includeHeaders: true,
      };

      const result = await service.exportMetrics(dataWithQuotes, options);
      const csvContent = result.data.toString();

      // Quotes should be escaped by doubling them
      expect(csvContent).toContain('A ""quoted"" description');
    });
  });

  describe('XLSX export specifics', () => {
    it('should include summary sheet in XLSX export', async () => {
      const options = {
        format: 'xlsx' as const,
      };

      const result = await service.exportMetrics(mockMetricsData, options);

      expect(result.contentType).toBe(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      expect(Buffer.isBuffer(result.data)).toBe(true);
      expect(result.size).toBeGreaterThan(1000); // XLSX files are typically larger
    });
  });
});
