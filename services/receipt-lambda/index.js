const crypto = require('crypto');

const IGV_RATE = 0.18;

function generateReceipt(order) {
  const total = Number(order.total || 0);
  const subtotalBase = Number((total / (1 + IGV_RATE)).toFixed(2));
  const igvAmount = Number((total - subtotalBase).toFixed(2));
  const orderRef = order.orderNumber || order.id || '000';
  const serial = `B001-${String(orderRef).padStart(6, '0')}`;

  const hash = crypto
    .createHash('sha256')
    .update(`${serial}|${total}|${order.createdAt || ''}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();

  return {
    receiptNumber: serial,
    verificationCode: hash,
    issuedAt: new Date().toISOString(),
    issuer: {
      businessName: 'PIZZAS Y PASTAS DHANNA S.A.C.',
      ruc: '20601234567',
      address: 'Av. Gastronómica 450, Lima'
    },
    customerName: order.customer?.name || 'Cliente General',
    orderType: order.type,
    paymentMethod: order.paymentMethod,
    isPaid: Boolean(order.isPaid),
    items: (order.items || []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice || 0),
      lineTotal: Number((Number(item.unitPrice || 0) * Number(item.quantity || 1)).toFixed(2))
    })),
    totals: {
      opGravada: subtotalBase,
      igv: igvAmount,
      deliveryFee: Number(order.deliveryFee || 0),
      total
    },
    runtime: process.env.AWS_LAMBDA_FUNCTION_NAME ? 'aws-lambda' : 'local-container'
  };
}

/**
 * Handler oficial compatible con AWS API Gateway (HTTP API v2 / REST API)
 */
exports.handler = async (event) => {
  const method = event?.requestContext?.http?.method || event?.httpMethod || 'POST';
  const path = event?.rawPath || event?.path || '/receipt';

  const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  };

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders, body: '' };
  }

  if (method === 'GET' && path.endsWith('/health')) {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        service: 'receipt-lambda',
        status: 'ok',
        runtime: process.env.AWS_LAMBDA_FUNCTION_NAME || 'local-lambda-emulator',
        timestamp: new Date().toISOString()
      })
    };
  }

  try {
    const rawBody = typeof event?.body === 'string'
      ? (event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body)
      : JSON.stringify(event?.body || event || {});

    const parsed = rawBody ? JSON.parse(rawBody) : {};
    const order = parsed.order || parsed;

    if (!order || !Array.isArray(order.items)) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: 'Se requiere el objeto order con items para emitir el comprobante.' })
      };
    }

    const receipt = generateReceipt(order);
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ receipt })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: 'Error procesando comprobante en Lambda', detail: err.message })
    };
  }
};

exports.generateReceipt = generateReceipt;
