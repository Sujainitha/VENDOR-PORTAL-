process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const request = require("request");
const X2JS = require("x2js");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

// Vendor Login Route
app.post("/vendorlogin", (req, res) => {
    const { username, password } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_LOGIN_VALIDATION>
         <VENDOR_ID>${username}</VENDOR_ID>
         <PASSWORD>${password}</PASSWORD>
      </urn:ZFM_VENDOR_LOGIN_VALIDATION>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_portal_loginvalid?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// Vendor profile route
app.post("/vendorprofile", (req, res) => {
    const { username } = {...req.body};
    console.log("Received username:", username);
    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_PORTAL_PROFILE>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_PORTAL_PROFILE>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_portal_profile?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }
        console.log("Response body:", body);
        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        console.log("Response from SAP:", jsonResponse);
        res.send(jsonResponse);
    });
});

// Vendor request for quotation
app.post("/vendorrfq", (req, res) => {
    const { username } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_DASH_REQ_FOR_QUOTAT>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_DASH_REQ_FOR_QUOTAT>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_dash_req_for_quotat?sap-client=100',
        headers: {
            'Content-Type': 'text/xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// Vendor purchasing order
app.post("/vendorpo", (req, res) => {
    const { username } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_DASH_PURCHASE_ORDER>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_DASH_PURCHASE_ORDER>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_dash_purchase_order?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// Vendor goods receipt
app.post("/vendorgp", (req, res) => {
    const { username } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_DASH_GOODS_RECEIPT>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_DASH_GOODS_RECEIPT>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_dash_goods_receipt?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// Vendor invoice
app.post("/vendorinvoice", (req, res) => {
    const { username } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_FINANCE_INVOICE>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_FINANCE_INVOICE>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_finance_invoice?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});


// Vendor invoice pdf
app.post("/vendorinvoicepdf", (req, res) => {
    const { username ,invoice } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_FINANCE_INVOICE_PDF>
         <IV_VENDOR_ID>${username}</IV_VENDOR_ID>
         <IV_DOC>${invoice}</IV_DOC>
      </urn:ZFM_VENDOR_FINANCE_INVOICE_PDF>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_finance_invoice_pdf?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// Vendor Paying & Ageing
app.post("/vendorpayage", (req, res) => {
    const { username} = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_FINANCE_PAYAGE>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_FINANCE_PAYAGE>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_finance_payage?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// CREDIT & DEBIT MEMO
app.post("/vendorcd", (req, res) => {
    const { username } = req.body;

    const soapBody = `
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
   <soapenv:Header/>
   <soapenv:Body>
      <urn:ZFM_VENDOR_FINANCE_MEMOS>
         <VENDOR_ID>${username}</VENDOR_ID>
      </urn:ZFM_VENDOR_FINANCE_MEMOS>
   </soapenv:Body>
</soapenv:Envelope>
`;

    const options = {
        method: 'POST',
        url: 'https://AZKTLDS5CP.kcloud.com:44300/sap/bc/srt/scs/sap/zws_vendor_finance_memos?sap-client=100',
        headers: {
            'Content-Type': 'text/xml/soap+xml;charset=UTF-8',
            'Authorization': 'Basic SzkwMTUwMzpQcmFkZWlzaDI5',
            'Cookie': 'sap-usercontext=sap-client=100'
        },
        body: soapBody
    };

    request(options, (error, response, body) => {
        if (error) {
            console.error("Request error:", error);
            return res.status(500).send({ error: "Request failed" });
        }

        const x2js = new X2JS();
        const jsonResponse = x2js.xml2js(body);
        res.send(jsonResponse);
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Customer Login Server running on http://localhost:${PORT}`);
});
