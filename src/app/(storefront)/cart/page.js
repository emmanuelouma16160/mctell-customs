import CartPageContent from
  "@/components/storefront/cart/cart-page-content";

export const metadata = {
  title: "Shopping Cart | McTell Customs",

  description:
    "Review your McTell Customs shopping cart, product quantities and retail or wholesale prices.",

  robots: {
    index: false,

    follow: true,
  },
};

export default function CartPage() {
  return (
    <CartPageContent />
  );
}