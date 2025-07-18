import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Download, FileText, FileSpreadsheet, File, Loader2 } from 'lucide-react';

interface MetricsExportProps {
  onExport: (format: 'json' | 'csv' | 'xlsx') => Promise<void>;
  disabled?: boolean;
  className?: string;
}

export const MetricsExport: React.FC<MetricsExportProps> = ({ 
  onExport, 
  disabled = false,
  className 
}) => {
  const [exportingFormat, setExportingFormat] = useState<string | null>(null);

  const handleExport = async (format: 'json' | 'csv' | 'xlsx') => {
    try {
      setExportingFormat(format);
      await onExport(format);
    } catch (error) {
      console.error(`Export failed:`, error);
      // You can add toast notification here
    } finally {
      setExportingFormat(null);
    }
  };

  const exportOptions = [
    {
      format: 'json' as const,
      label: 'JSON',
      description: 'JavaScript Object Notation',
      icon: FileText,
    },
    {
      format: 'csv' as const,
      label: 'CSV',
      description: 'Comma Separated Values',
      icon: FileSpreadsheet,
    },
    {
      format: 'xlsx' as const,
      label: 'Excel',
      description: 'Microsoft Excel Spreadsheet',
      icon: File,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || exportingFormat !== null}
          className={`flex items-center gap-2 ${className}`}
        >
          {exportingFormat ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Exporting {exportingFormat.toUpperCase()}...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Export
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {exportOptions.map((option) => {
          const Icon = option.icon;
          const isExporting = exportingFormat === option.format;
          
          return (
            <DropdownMenuItem
              key={option.format}
              onClick={() => handleExport(option.format)}
              disabled={isExporting || disabled}
              className="flex items-start gap-3 p-3 cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Icon className="h-4 w-4 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">
                    {option.label}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {option.description}
                  </div>
                </div>
              </div>
              {isExporting && (
                <Loader2 className="h-3 w-3 animate-spin flex-shrink-0" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};