import {
  BUSINESS_CONFIG,
} from "./business-config.js";


// ==================================================
// SAFE MESSAGE NORMALIZATION
// ==================================================

function cleanText(value, maximumLength = 500) {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .slice(0, maximumLength);
}


// ==================================================
// DIRECT WHATSAPP COMMUNICATION
// ==================================================

export function getWhatsAppLink(
  message = BUSINESS_CONFIG.messages.general
) {
  const safeMessage =
    cleanText(message, 1500);

  const baseUrl =
    `https://wa.me/${
      BUSINESS_CONFIG.contact.whatsappNumber
    }`;

  if (!safeMessage) {
    return baseUrl;
  }

  return (
    `${baseUrl}?text=${
      encodeURIComponent(safeMessage)
    }`
  );
}


// ==================================================
// OFFICIAL WHATSAPP CHANNEL
// ==================================================

export function getWhatsAppChannelLink() {
  return BUSINESS_CONFIG.social.whatsappChannel;
}


// ==================================================
// CUSTOMER SUPPORT
// ==================================================

export function getSupportWhatsAppLink() {
  return getWhatsAppLink(
    BUSINESS_CONFIG.messages.support
  );
}


// ==================================================
// WHOLESALE QUOTATIONS
// ==================================================

export function getWholesaleWhatsAppLink(
  productName = ""
) {
  const safeProductName =
    cleanText(productName, 250);

  if (!safeProductName) {
    return getWhatsAppLink(
      BUSINESS_CONFIG.messages.wholesale
    );
  }

  return getWhatsAppLink(
    `Hello Mctell Customs, I would like ` +
    `a wholesale quotation for ${safeProductName}. ` +
    `Please share the available quantities and prices.`
  );
}


// ==================================================
// PRODUCT-SPECIFIC ENQUIRIES
// ==================================================

export function getProductWhatsAppLink({
  productName = "",

  variantName = "",

  sku = "",
} = {}) {
  const safeProductName =
    cleanText(productName, 250);

  const safeVariantName =
    cleanText(variantName, 150);

  const safeSku =
    cleanText(sku, 100);

  const lines = [
    "Hello Mctell Customs,",

    "",

    "I would like to enquire about this product:",
  ];

  if (safeProductName) {
    lines.push(
      `Product: ${safeProductName}`
    );
  }

  if (safeVariantName) {
    lines.push(
      `Variant: ${safeVariantName}`
    );
  }

  if (safeSku) {
    lines.push(
      `SKU: ${safeSku}`
    );
  }

  lines.push(
    "",

    "Please provide more information.",

    "Thank you."
  );

  return getWhatsAppLink(
    lines.join("\n")
  );
}


// ==================================================
// PRODUCT AVAILABILITY ENQUIRIES
// ==================================================

export function getAvailabilityWhatsAppLink(
  productName = ""
) {
  const safeProductName =
    cleanText(productName, 250);

  return getWhatsAppLink(
    safeProductName
      ? `Hello Mctell Customs, when will ${safeProductName} be available again?`
      : "Hello Mctell Customs, I would like to enquire about product availability."
  );
}


// ==================================================
// TELEPHONE LINK
// ==================================================

export function getPhoneLink() {
  return (
    `tel:${
      BUSINESS_CONFIG.contact.phoneInternational
    }`
  );
}


// ==================================================
// EMAIL COMMUNICATION
// ==================================================

export function getEmailLink({
  subject = "",

  body = "",
} = {}) {
  const safeSubject = cleanText(
    subject,
    200
  ).replace(/[\r\n]+/g, " ");

  const safeBody =
    cleanText(body, 2000);

  const parameters = [];

  if (safeSubject) {
    parameters.push(
      `subject=${encodeURIComponent(safeSubject)}`
    );
  }

  if (safeBody) {
    parameters.push(
      `body=${encodeURIComponent(safeBody)}`
    );
  }

  const baseUrl =
    `mailto:${
      BUSINESS_CONFIG.contact.email
    }`;

  return parameters.length > 0

    ? `${baseUrl}?${parameters.join("&")}`

    : baseUrl;
}


// ==================================================
// OFFICIAL SOCIAL MEDIA CHANNELS
// ==================================================

export function getSocialLinks() {
  return [
    {
      id: "facebook",

      label: "Facebook",

      href: BUSINESS_CONFIG.social.facebook,
    },

    {
      id: "instagram",

      label: "Instagram",

      href: BUSINESS_CONFIG.social.instagram,
    },

    {
      id: "tiktok",

      label: "TikTok",

      href: BUSINESS_CONFIG.social.tiktok,
    },

    {
      id: "whatsapp",

      label: "WhatsApp Channel",

      href: getWhatsAppChannelLink(),
    },
  ];
}