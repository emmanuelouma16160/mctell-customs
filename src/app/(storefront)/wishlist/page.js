import WishlistPageContent from
  "@/components/storefront/wishlist/wishlist-page-content";

export const metadata = {
  title:
    "My Wishlist | McTell Customs",

  description:
    "View and manage your favorite lighting, solar, electronics and accessories products.",

  robots: {
    index: false,

    follow: true,
  },
};

export default function WishlistPage() {
  return (
    <WishlistPageContent />
  );
}