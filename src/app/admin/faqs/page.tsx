import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminFaqs } from "@/lib/data/admin";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ContentStatusBadge, FaqEditor } from "@/components/admin/content-editors";

export const metadata: Metadata = {
  title: "FAQs",
};

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  await requireAdmin();
  const faqs = await getAdminFaqs();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">FAQs</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Short, accurate answers about membership, safety and billing. Keep legal details consistent with the
            published policy pages.
          </p>
        </div>
        <FaqEditor />
      </div>

      {faqs.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="size-6" />}
          title="No FAQs yet"
          description="Add answers to the questions members ask most."
        />
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => (
            <Card key={faq.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white">{faq.question}</h2>
                    <ContentStatusBadge published={faq.published} />
                    <span className="text-[11px] text-muted-2">#{faq.position}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-2">{faq.category}</p>
                  <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted">{faq.answer}</p>
                </div>
                <FaqEditor faq={faq} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
