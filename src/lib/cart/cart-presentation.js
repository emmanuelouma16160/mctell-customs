export function formatCartAmount(value) {
  if (
    typeof value !== "string" ||
    value.length > 30 ||
    !/^\d+\.\d{2}$/.test(value)
  ) {
    return "Price unavailable";
  }

  const [
    whole,
    fraction,
  ] = value.split(".");

  const formatted =
    whole.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ","
    );

  return fraction === "00"

    ? `KSh ${formatted}`

    : `KSh ${formatted}.${fraction}`;
}


export function getCartPriceLabel(type) {
  switch (type) {
    case "wholesale":
      return "Wholesale price";

    case "sale":
      return "Promotional price";

    default:
      return "Retail price";
  }
}


export function getCartErrorMessage(code) {
  switch (code) {
    case "INVALID_QUANTITY":
      return "Enter a quantity between 1 and 1,000.";

    case "QUANTITY_LIMIT_REACHED":
      return "The online quantity limit for this variant is 1,000 units.";

    case "CART_LIMIT_REACHED":
      return "Your cart can contain up to 100 different product variants.";

    case "PRODUCT_UNAVAILABLE":
      return "This product is currently unavailable.";

    case "PRODUCT_NOT_FOUND":
      return "This product is no longer available in our catalogue.";

    case "INVALID_PRICING":
    case "INVALID_WHOLESALE_TIERS":
      return "Pricing is temporarily unavailable. Please contact our team.";

    case "CART_LINE_NOT_FOUND":
      return "This product is no longer in your cart.";

    case "CART_NOT_READY":
      return "Your cart is still loading. Please try again.";

    default:
      return "Unable to complete this request. Please try again.";
  }
}