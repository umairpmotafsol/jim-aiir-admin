"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/query";
import type { Post } from "@/lib/types";
import { PostForm } from "@/components/content/post-form";
import { ErrorState, Skeleton } from "@/components/ui/page";

export default function EditPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = useApi<Post>(`/admin/posts/${slug}`);
  if (post.error) return <ErrorState error={post.error} onRetry={() => post.refetch()} />;
  if (!post.data) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-16 w-96" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-[560px]" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }
  return <PostForm key={post.data.updatedAt} post={post.data} />;
}
