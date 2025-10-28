type ExportFormat = 'csv' | 'json';

export function exportToCSV(data: any[], filename: string): void {
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle special cases and escape commas
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
        if (typeof value === 'string') return `"${value.replace(/"/g, '""')}"`;
        return value;
      }).join(',')
    )
  ];

  const csvContent = csvRows.join('\n');
  downloadFile(csvContent, `${filename}.csv`, 'text/csv');
}

export function exportToJSON(data: any[], filename: string): void {
  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, `${filename}.json`, 'application/json');
}

function downloadFile(content: string, filename: string, contentType: string): void {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportActivities(
  activities: any[],
  format: ExportFormat = 'csv',
  filename: string = `activities-${new Date().toISOString().split('T')[0]}`
): Promise<void> {
  // Process activities for export (convert dates, clean up data)
  const processedData = activities.map(activity => ({
    ...activity,
    timestamp: new Date(activity.timestamp).toISOString(),
    metadata: JSON.stringify(activity.metadata)
  }));

  if (format === 'csv') {
    exportToCSV(processedData, filename);
  } else {
    exportToJSON(processedData, filename);
  }
}