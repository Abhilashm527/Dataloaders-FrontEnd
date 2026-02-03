import * as XLSX from 'xlsx';

/**
 * Import data from Excel or CSV file
 * @param {File} file - The file to import
 * @returns {Promise<{data: Array, columns: Array}>} - Parsed data and columns
 */
export const importFile = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });

                // Get first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                if (jsonData.length === 0) {
                    reject(new Error('File is empty'));
                    return;
                }

                // First row as column headers
                const headers = jsonData[0];
                const rows = jsonData.slice(1);

                // Convert to object format
                const formattedData = rows.map((row, index) => {
                    const rowObj = { id: `row-${Date.now()}-${index}` };
                    headers.forEach((header, colIndex) => {
                        rowObj[header] = row[colIndex] || '';
                    });
                    return rowObj;
                });

                // Generate column definitions
                const columns = headers.map((header, index) => ({
                    id: `col-${index}`,
                    accessorKey: header,
                    header: header,
                    cell: info => info.getValue(),
                }));

                resolve({ data: formattedData, columns });
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Export data to Excel file
 * @param {Array} data - Data to export
 * @param {string} filename - Name of the file
 */
export const exportToExcel = (data, filename = 'export.xlsx') => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    XLSX.writeFile(workbook, filename);
};

/**
 * Export data to CSV file
 * @param {Array} data - Data to export
 * @param {string} filename - Name of the file
 */
export const exportToCSV = (data, filename = 'export.csv') => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
