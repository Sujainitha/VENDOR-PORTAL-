const axios = require('axios');

async function testPDFEndpoint() {
    try {
        console.log('First, let\'s get the invoice list to see what invoices exist...');
        
        // First get the invoice list
        const invoiceListResponse = await axios.post('http://localhost:3000/vendorinvoice', {
            username: '0000100000'
        });
        
        console.log('Invoice list response:', JSON.stringify(invoiceListResponse.data, null, 2));
        
        // Extract invoice numbers from the response
        const invoices = invoiceListResponse.data?.Envelope?.Body?.ZFM_VENDOR_FINANCE_INVOICEResponse?.INVOICE_DATA?.item || [];
        console.log('Found invoices:', invoices.map(inv => inv.INVOICE_NUMBER));
        
        if (invoices.length === 0) {
            console.log('No invoices found for this user');
            return;
        }
        
        // Use the first invoice number for PDF test
        const firstInvoice = invoices[0];
        console.log('Testing PDF endpoint with invoice:', firstInvoice.INVOICE_NUMBER);
        
        const response = await axios.post('http://localhost:3000/vendorinvoicepdf', {
            username: '0000100000',
            invoice: '90000002'
        });
        
        console.log('Response status:', response.status);
        console.log('Response data structure:', Object.keys(response.data));
        
        if (response.data.Envelope) {
            console.log('SOAP Envelope found');
            console.log('Body structure:', Object.keys(response.data.Envelope.Body || {}));
            
            const pdfResponse = response.data.Envelope.Body.ZFM_VENDOR_FINANCE_INVOICE_PDFResponse;
            if (pdfResponse) {
                console.log('PDF Response found');
                console.log('PDF Response keys:', Object.keys(pdfResponse));
                
                if (pdfResponse.P_PDF) {
                    console.log('PDF Data found! Length:', pdfResponse.P_PDF.length);
                    console.log('First 100 characters:', pdfResponse.P_PDF.substring(0, 100));
                } else {
                    console.log('P_PDF field not found in response');
                }
            } else {
                console.log('ZFM_VENDOR_FINANCE_INVOICE_PDFResponse not found');
                
                // Check for SOAP Fault
                if (response.data.Envelope.Body.Fault) {
                    console.log('SOAP Fault found:');
                    console.log(JSON.stringify(response.data.Envelope.Body.Fault, null, 2));
                }
            }
        } else {
            console.log('No SOAP Envelope in response');
            console.log('Full response:', JSON.stringify(response.data, null, 2));
        }
        
    } catch (error) {
        console.error('Error testing endpoint:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

testPDFEndpoint();
