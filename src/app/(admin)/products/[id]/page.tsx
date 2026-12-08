"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/query";
import type { Product } from "@/lib/types";
import { ProductForm } from "@/components/catalogue/product-form";
import { ErrorState, Skeleton } from "@/components/ui/page";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const product = useApi<Product>(`/admin/products/${id}`);
  if (product.error) return <ErrorState error={product.error} onRetry={() => product.refetch()} />;
  if (!product.data) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-16 w-96" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-[480px]" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }
  // Keyed by save time so the form picks up changes made elsewhere (e.g. approval).
  return <ProductForm key={product.data.updatedAt} product={product.data} />;
}
