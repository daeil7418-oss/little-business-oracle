import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { deleteReview, listManagedReviews, saveReview } from "@/lib/customer-reviews.functions";
import { reviewSchema } from "@/lib/customer-reviews";

type Review = Awaited<ReturnType<typeof listManagedReviews>>[number];

export function CustomerReviewManager() {
  const load = useServerFn(listManagedReviews);
  const q = useQuery({ queryKey: ["managed-reviews"], queryFn: () => load() });
  const [version, setVersion] = useState(0);
  return <section aria-labelledby="review-management-title">
    <h2 id="review-management-title" className="site-sub">실제 고객 후기 관리</h2>
    <p className="site-lead">고객이 직접 제공한 후기만 등록해 주세요. 공개 동의를 확인하고, 고객이 동의한 표시 이름을 사용해 주세요.</p>
    <ReviewEditor key={version} onSaved={() => setVersion((v) => v + 1)} />
    {q.isLoading ? <p>후기를 불러오는 중이에요…</p> : q.isError ? <p role="alert" className="dx-error">후기를 불러오지 못했어요.</p> : !q.data?.length ? <p>등록된 실제 후기가 없습니다.</p> :
      <div className="home-review-editors">{q.data.map((review) => <ReviewEditor key={review.id} review={review} />)}</div>}
  </section>;
}

function ReviewEditor({ review, onSaved }: { review?: Review; onSaved?: () => void }) {
  const save = useServerFn(saveReview);
  const remove = useServerFn(deleteReview);
  const qc = useQueryClient();
  const [name, setName] = useState(review?.display_name ?? "");
  const [content, setContent] = useState(review?.content ?? "");
  const [consent, setConsent] = useState(review?.consent_confirmed ?? false);
  const [published, setPublished] = useState(review?.is_published ?? false);
  const [problem, setProblem] = useState("");
  const refresh = async () => {
    await Promise.all([qc.invalidateQueries({ queryKey: ["managed-reviews"] }), qc.invalidateQueries({ queryKey: ["public-reviews"] })]);
  };
  const mutation = useMutation({ mutationFn: (data: Parameters<typeof reviewSchema.parse>[0]) => save({ data: reviewSchema.parse(data) }), onSuccess: async () => { await refresh(); onSaved?.(); } });
  const deletion = useMutation({ mutationFn: () => review ? remove({ data: { id: review.id } }) : Promise.reject(new Error("등록된 후기만 삭제할 수 있어요.")), onSuccess: refresh });
  function send(event: FormEvent) {
    event.preventDefault();
    const parsed = reviewSchema.safeParse({ ...(review ? { id: review.id } : {}), displayName: name, content, consentConfirmed: consent, isPublished: published });
    if (!parsed.success) { setProblem(parsed.error.issues[0]?.message ?? "입력을 확인해 주세요."); return; }
    setProblem(""); mutation.mutate(parsed.data);
  }
  return <form className="home-quick-form" aria-label={review ? `후기 수정 ${review.display_name}` : "실제 후기 등록"} onSubmit={send}>
    <label className="dx-field dx-text">공개 표시 이름<input required maxLength={50} value={name} onChange={(e) => setName(e.target.value)} /></label>
    <label className="dx-field dx-text">실제 고객 후기 내용<textarea required rows={4} maxLength={2000} value={content} onChange={(e) => setContent(e.target.value)} /></label>
    <label className="dx-consent"><input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (!e.target.checked) setPublished(false); }} />실제 고객이 제공한 후기이며, 표시 이름과 내용의 공개 동의를 확인했습니다.</label>
    <label className="dx-consent"><input type="checkbox" checked={published} disabled={!consent} onChange={(e) => setPublished(e.target.checked)} />홈페이지에 게시하기</label>
    <div className="dx-actions"><Button type="submit" disabled={mutation.isPending || deletion.isPending}>{mutation.isPending ? "저장 중…" : review ? "후기 수정 저장" : "후기 등록"}</Button>
      {review && <Button type="button" variant="outline" disabled={deletion.isPending || mutation.isPending} onClick={() => { if (window.confirm("이 후기를 삭제할까요?")) deletion.mutate(); }}>후기 삭제</Button>}</div>
    {mutation.isSuccess && <p role="status">저장했어요.</p>}
    {(problem || mutation.isError || deletion.isError) && <p role="alert" className="dx-error">{problem || "저장 또는 삭제하지 못했어요. 다시 시도해 주세요."}</p>}
  </form>;
}