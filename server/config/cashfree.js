const crypto = require('crypto');

const CASHFREE_API_VERSION = '2023-08-01';

function getCashfreeConfig() {
  const appId = String(process.env.CASHFREE_APP_ID || '').trim();
  const secretKey = String(process.env.CASHFREE_SECRET_KEY || '').trim();
  const rawEnv = String(process.env.CASHFREE_ENV || '').trim().toLowerCase();
  const isProd =
    rawEnv === 'production' ||
    rawEnv === 'prod' ||
    (!rawEnv && secretKey.includes('_prod_'));

  return {
    configured: Boolean(appId && secretKey),
    appId,
    secretKey,
    environment: isProd ? 'production' : 'sandbox',
    baseUrl: isProd ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg'
  };
}

function normalizePhone10(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return '9043577343';
}

async function createCashfreeOrder({ orderId, amount, customerId, customerName, customerEmail, customerPhone, returnUrl, note }) {
  const cfg = getCashfreeConfig();
  if (!cfg.configured) {
    throw new Error('Cashfree credentials are not configured on the server.');
  }

  const res = await fetch(`${cfg.baseUrl}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': CASHFREE_API_VERSION,
      'x-client-id': cfg.appId,
      'x-client-secret': cfg.secretKey
    },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: Number(amount),
      order_currency: 'INR',
      order_expiry_time: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
      customer_details: {
        customer_id: String(customerId || 'GZI_CUST').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48),
        customer_name: String(customerName || 'Student').trim().slice(0, 90),
        customer_email: String(customerEmail || '').trim().toLowerCase(),
        customer_phone: normalizePhone10(customerPhone)
      },
      order_meta: returnUrl ? { return_url: returnUrl } : undefined,
      order_note: String(note || 'GenZ Ideology Enrollment').slice(0, 180)
    })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `Cashfree order error (${res.status})`);
  }
  return {
    orderId: data.order_id,
    cfOrderId: data.cf_order_id,
    paymentSessionId: data.payment_session_id,
    orderStatus: data.order_status,
    environment: cfg.environment
  };
}

async function fetchCashfreeOrderStatus(orderId) {
  const cfg = getCashfreeConfig();
  if (!cfg.configured) {
    throw new Error('Cashfree credentials are not configured on the server.');
  }

  const headers = {
    'x-api-version': CASHFREE_API_VERSION,
    'x-client-id': cfg.appId,
    'x-client-secret': cfg.secretKey
  };

  const [orderRes, paymentsRes] = await Promise.all([
    fetch(`${cfg.baseUrl}/orders/${encodeURIComponent(orderId)}`, { headers }),
    fetch(`${cfg.baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, { headers })
  ]);

  const orderData = await orderRes.json();
  if (!orderRes.ok) {
    throw new Error(orderData?.message || `Could not fetch Cashfree order ${orderId}`);
  }

  let payments = [];
  if (paymentsRes.ok) {
    const pJson = await paymentsRes.json();
    if (Array.isArray(pJson)) payments = pJson;
  }

  const paidTxn =
    payments.find((p) => String(p.payment_status || '').toUpperCase() === 'SUCCESS') || payments[0] || null;

  return {
    orderId: orderData.order_id,
    orderStatus: String(orderData.order_status || '').toUpperCase(),
    orderAmount: Number(orderData.order_amount || 0),
    orderCurrency: orderData.order_currency || 'INR',
    customerDetails: orderData.customer_details || {},
    orderNote: orderData.order_note || '',
    paymentId: paidTxn?.cf_payment_id ? String(paidTxn.cf_payment_id) : '',
    paymentGroup: paidTxn?.payment_group || '',
    paymentTime: paidTxn?.payment_completion_time || paidTxn?.payment_time || orderData.created_at || '',
    paymentStatus: String(paidTxn?.payment_status || '').toUpperCase()
  };
}

function verifyCashfreeWebhookSignature(rawBody, signatureHeader, timestampHeader) {
  const cfg = getCashfreeConfig();
  if (!cfg.secretKey || !rawBody || !signatureHeader || !timestampHeader) {
    return false;
  }
  const signedPayload = `${String(timestampHeader)}${String(rawBody)}`;
  const expectedSig = crypto
    .createHmac('sha256', cfg.secretKey)
    .update(signedPayload)
    .digest('base64');

  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  const receivedBuf = Buffer.from(String(signatureHeader).trim(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

module.exports = {
  getCashfreeConfig,
  createCashfreeOrder,
  fetchCashfreeOrderStatus,
  verifyCashfreeWebhookSignature
};
