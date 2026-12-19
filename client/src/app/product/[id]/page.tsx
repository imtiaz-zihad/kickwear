import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ChevronRight, Clock } from "lucide-react";
import { getSingleProduct } from "@/services/api";
import { Product, Sleeve } from "@/types/product";
import OrderButton from "@/components/Common/OrderButton";
import ProductImageCarousel from "@/components/Product/ProductImageCarousel";
import RelatedProducts from "@/components/Product/RelatedProducts";
import ViewContentTracker from "@/components/Product/ViewContentTracker";
import Accordion from "@/components/Product/Accordion";

import JsonLd from "@/components/Common/JsonLd";
import { absoluteUrl } from "@/lib/site";

const SLEEVE_LABEL: Record<Sleeve, string> = {
  half: "Half Sleeve",
  full: "Full Sleeve",
};

const FAQ = [
  {
    q: "Size কীভাবে বাছব?",
    a: "অর্ডারের আগে Size Chart দেখে নিন। Player Edition একটু টাইট ফিট হয়, ঢিলা পছন্দ হলে এক size বড় নিন। সন্দেহ থাকলে WhatsApp-এ জানান।",
  },
  {
    q: "Parcel খুলে দেখে টাকা দেব?",
    a: "হ্যাঁ। Rider থাকতেই খুলে jersey, size আর print দেখে নিন। ভুল বা নষ্ট হলে rider-কে ফেরত দিন, শুধু delivery charge দিতে হবে।",
  },
  {
    q: "Size না মিললে exchange হবে?",
    a: "হ্যাঁ, হাতে পাওয়ার ৩ দিনের মধ্যে (unworn, tag সহ, stock থাকলে)।",
  },
  {
    q: "Name/number print করা jersey exchange হবে?",
    a: "না, ওগুলো আপনার জন্য আলাদা করে বানানো। তবে আমাদের ভুল হলে বদলে দেওয়া হবে।",
  },
];

// "real-madrid" → "Real Madrid"
function formatSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function getProduct(id: string): Promise<Product | null> {
  try {
    return await getSingleProduct(id);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "Product not found" };

  const verb = product.availability === "preorder" ? "Pre-order" : "Buy";

  const path = `/product/${product.slug ?? id}`;
  const description = `${verb} ${product.name} for ৳${product.discountedPrice.toLocaleString()}. Cash on delivery all over Bangladesh. Exchange within 3 days.`;

  return {
    title: product.name,
    alternates: { canonical: path },
    description,
    openGraph: {
      type: "website",
      url: path,
      title: product.name,
      description,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  // Old ID links → clean slug URL
  if (/^[a-f0-9]{24}$/i.test(id) && product.slug) {
    permanentRedirect(`/product/${product.slug}`);
  }

  const hasDiscount = product.originalPrice > product.discountedPrice;
  const savings = product.originalPrice - product.discountedPrice;
  const discount =
    product.discountPercentage && product.discountPercentage > 0
      ? Math.round(product.discountPercentage)
      : hasDiscount
        ? Math.round((savings / product.originalPrice) * 100)
        : 0;

  const sleeve = product.sleeve ? SLEEVE_LABEL[product.sleeve] : null;
  const sibling = product.sleeve && product.sibling ? product.sibling : null;
  const isPreorder = product.availability === "preorder";
  // pre-order products can be ordered even when stock is 0
  const outOfStock =
    !isPreorder && product.stock !== undefined && product.stock <= 0;

  // Only show rows that have data
  const specs = [
    { label: "Category", value: formatSlug(product.category) },
    product.subcategory && { label: "Team", value: formatSlug(product.subcategory) },
    product.season && { label: "Season", value: product.season },
    sleeve && { label: "Sleeve", value: sleeve },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-6">
      <ViewContentTracker product={product} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          image: product.images ?? [],
          description:
            product.description?.trim() ||
            `${product.name} – football jersey in Bangladesh. Cash on delivery.`,
          sku: product._id,
          category: formatSlug(product.category),
          brand: { "@type": "Brand", name: "Kickwear" },
          offers: {
            "@type": "Offer",
            url: absoluteUrl(`/product/${product.slug ?? id}`),
            priceCurrency: "BDT",
            price: product.discountedPrice,
            itemCondition: "https://schema.org/NewCondition",
            availability: outOfStock
              ? "https://schema.org/OutOfStock"
              : isPreorder
                ? "https://schema.org/PreOrder"
                : "https://schema.org/InStock",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            {
              "@type": "ListItem",
              position: 2,
              name: formatSlug(product.category),
              item: absoluteUrl(`/category/${product.category}`),
            },
            { "@type": "ListItem", position: 3, name: product.name },
          ],
        }}
      />
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex min-w-0 items-center gap-1 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <Link
          href={`/category/${product.category}`}
          className="hover:text-foreground"
        >
          {formatSlug(product.category)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        <span className="min-w-0 truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-12">
        {/* LEFT: images (same size for every product) */}
        <div className="relative mx-auto w-full min-w-0 max-w-70 self-start sm:max-w-85 lg:mx-0 lg:max-w-none lg:sticky lg:top-24">
          {discount > 0 && (
            <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-red-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              -{discount}%
            </span>
          )}
          <ProductImageCarousel images={product.images ?? []} name={product.name} />
        </div>

        {/* RIGHT: info */}
        <div className="min-w-0 space-y-6">
          {/* Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/category/${product.category}`}
              className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/15"
            >
              {formatSlug(product.category)}
            </Link>
            {isPreorder && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white">
                <Clock className="h-3 w-3" />
                Pre-order
              </span>
            )}
            {sleeve && (
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
                {sleeve}
              </span>
            )}
            {product.season && (
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
                {product.season}
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="font-display text-2xl font-bold leading-tight text-foreground md:text-4xl">
            {product.name}
          </h1>

          {/* Price */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-3xl font-bold text-primary md:text-4xl">
              ৳{product.discountedPrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  ৳{product.originalPrice.toLocaleString()}
                </span>
                <span className="rounded-md bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-600">
                  Save ৳{savings.toLocaleString()}
                </span>
              </>
            )}
          </div>

          {/* Half ↔ Full sleeve switch (only when both versions exist) */}
          {sibling && product.sleeve && (
            <div>
              <p className="mb-2 text-sm font-semibold text-foreground">Sleeve</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    sleeve: product.sleeve,
                    price: product.discountedPrice,
                    href: null as string | null,
                  },
                  {
                    sleeve: sibling.sleeve,
                    price: sibling.discountedPrice,
                    href: `/product/${sibling.slug ?? sibling._id}`,
                  },
                ]
                  .sort((a, b) => (a.sleeve === "half" ? -1 : b.sleeve === "half" ? 1 : 0))
                  .map((o) => {
                    const body = (
                      <>
                        <span className="block text-sm font-semibold">
                          {SLEEVE_LABEL[o.sleeve]}
                        </span>
                        <span className="block text-xs opacity-80">
                          ৳{o.price.toLocaleString()}
                        </span>
                      </>
                    );
                    return o.href ? (
                      <Link
                        key={o.sleeve}
                        href={o.href}
                        className="rounded-xl border border-border bg-card px-4 py-2.5 text-center transition-colors hover:border-primary/60"
                      >
                        {body}
                      </Link>
                    ) : (
                      <div
                        key={o.sleeve}
                        aria-current="true"
                        className="rounded-xl border border-primary bg-primary px-4 py-2.5 text-center text-primary-foreground"
                      >
                        {body}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Size + quantity + order */}
          <OrderButton
            productId={product._id}
            productName={product.name}
            basePrice={product.discountedPrice}
            image={product.images?.[0]}
            sizes={product.sizes ?? []}
            category={product.category}
            combo={product.isCombo ? product.comboItems : undefined}
            addOns={product.addOns}
            outOfStock={outOfStock}
            preorder={isPreorder}
            preorderNote={product.preorderNote ?? ""}
          />


          {/* About / FAQ (closed until tapped, so the order button stays up) */}
          <div className="space-y-3">
            {(product.description || specs.length > 0) && (
              <Accordion title="About this jersey">
                {product.description && (
                  <p className="whitespace-pre-line leading-relaxed">
                    {product.description}
                  </p>
                )}
                {specs.length > 0 && (
                  <dl
                    className={`divide-y divide-border/60 text-sm ${
                      product.description ? "mt-4 border-t border-border/60" : ""
                    }`}
                  >
                    {specs.map(({ label, value }) => (
                      <div key={label} className="flex justify-between gap-4 py-2.5">
                        <dt>{label}</dt>
                        <dd className="font-medium text-foreground">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </Accordion>
            )}

            <Accordion title="সাধারণ প্রশ্ন (FAQ)">
              <dl className="space-y-4">
                {FAQ.map((f) => (
                  <div key={f.q}>
                    <dt className="font-semibold text-foreground">{f.q}</dt>
                    <dd className="mt-1">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </Accordion>

            <Link
              href="/return-policy"
              className="inline-block text-sm font-semibold text-primary hover:underline"
            >
              পুরো রিটার্ন ও এক্সচেঞ্জ পলিসি ›
            </Link>
          </div>
        </div>
      </div>

      {/* More jerseys to look at */}
      <RelatedProducts product={product} />
    </div>
  );
}