
const MAXIMUM_PRICE_CENTS =
  999999999999n;

const integerFormatter =
  new Intl.NumberFormat("en-KE");

export function parseMoneyToCents(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    return null;
  }

  if (
    typeof value === "number" &&
    !Number.isFinite(value)
  ) {
    return null;
  }

  const text = String(value).trim();

  if (
    !/^\d{1,10}(?:\.\d{1,2})?$/.test(
      text
    )
  ) {
    return null;
  }

  const [
    whole,
    decimal = "",
  ] = text.split(".");

  const cents =
    BigInt(whole) * 100n +
    BigInt(decimal.padEnd(2, "0"));

  if (
    cents < 0n ||
    cents > MAXIMUM_PRICE_CENTS
  ) {
    return null;
  }

  return cents;
}

export function formatMoneyCents(
  cents,
  {
    showDecimals = false,
  } = {}
) {
  if (
    typeof cents !== "bigint" ||
    cents < 0n
  ) {
    return "Price unavailable";
  }

  const whole = cents / 100n;

  const decimal = (
    cents % 100n
  ).toString().padStart(2, "0");

  const formattedWhole =
    integerFormatter.format(whole);

  const includeDecimals =
    showDecimals ||
    cents % 100n !== 0n;

  return includeDecimals

    ? `KSh ${formattedWhole}.${decimal}`

    : `KSh ${formattedWhole}`;
}

export function formatPrice(
  value,
  options = {}
) {
  return formatMoneyCents(
    parseMoneyToCents(value),
    options
  );
}

export function formatPriceRange(
  minimum,
  maximum
) {
  const minimumCents =
    parseMoneyToCents(minimum);

  const maximumCents =
    parseMoneyToCents(maximum);

  if (
    minimumCents === null ||
    maximumCents === null ||
    minimumCents > maximumCents
  ) {
    return "Price unavailable";
  }

  if (
    minimumCents === maximumCents
  ) {
    return formatMoneyCents(
      minimumCents
    );
  }

  return (
    `${formatMoneyCents(minimumCents)} – ` +
    `${formatMoneyCents(maximumCents)}`
  );
}

export function getVariantPricing(
  variant = {}
) {
  const retail =
    parseMoneyToCents(
      variant?.retail_price
    );

  const sale =
    parseMoneyToCents(
      variant?.sale_price
    );

  const effective =
    parseMoneyToCents(
      variant?.effective_price
    );

  if (
    retail === null ||
    retail <= 0n ||
    effective === null ||
    effective <= 0n
  ) {
    return {
      available: false,

      currentPrice:
        "Price unavailable",

      originalPrice: null,

      hasDiscount: false,

      discountPercentage: null,

      savings: null,
    };
  }

  const hasDiscount =
    sale !== null &&
    sale > 0n &&
    sale < retail &&
    effective === sale;

  const expectedEffective =
    hasDiscount ? sale : retail;

  if (
    effective !== expectedEffective
  ) {
    return {
      available: false,

      currentPrice:
        "Price unavailable",

      originalPrice: null,

      hasDiscount: false,

      discountPercentage: null,

      savings: null,
    };
  }

  const savings =
    hasDiscount
      ? retail - effective
      : 0n;

  // Round down to avoid overstating savings.

  const discountPercentage =
    hasDiscount
      ? Number(
          (savings * 100n) / retail
        )
      : null;

  return {
    available: true,

    currentPrice:
      formatMoneyCents(effective),

    originalPrice:
      hasDiscount
        ? formatMoneyCents(retail)
        : null,

    hasDiscount,

    discountPercentage,

    savings:
      hasDiscount
        ? formatMoneyCents(savings)
        : null,
  };
}

export function getProductPricePresentation(
  product = {}
) {
  const minimum =
    parseMoneyToCents(
      product?.minimum_effective_price
    );

  const maximum =
    parseMoneyToCents(
      product?.maximum_effective_price
    );

  if (
    minimum === null ||
    maximum === null ||
    minimum <= 0n ||
    minimum > maximum
  ) {
    return {
      available: false,

      label: "Price unavailable",

      range: false,

      hasDiscount: false,
    };
  }

  return {
    available: true,

    label:
      minimum === maximum

        ? formatMoneyCents(minimum)

        : `From ${formatMoneyCents(minimum)}`,

    range:
      minimum !== maximum,

    rangeLabel:
      formatPriceRange(
        product.minimum_effective_price,
        product.maximum_effective_price
      ),

    hasDiscount:
      product.has_discount === true,
  };
}

export function formatWholesaleTiers(
  tiers = []
) {
  if (!Array.isArray(tiers)) {
    return [];
  }

  return tiers

    .map((tier) => {
      const rawQuantity =
        tier?.minimum_quantity;

      const quantity =
        Number(rawQuantity);

      const price =
        parseMoneyToCents(
          tier?.unit_price
        );

      if (
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        price === null ||
        price <= 0n
      ) {
        return null;
      }

      return {
        tierId: tier.tier_id,

        minimumQuantity: quantity,

        unitPrice:
          formatMoneyCents(price),

        quantityLabel:
          `${integerFormatter.format(
            quantity
          )}+ units`,
      };
    })

    .filter(Boolean)

    .sort(
      (first, second) =>
        first.minimumQuantity -
        second.minimumQuantity
    );
}
