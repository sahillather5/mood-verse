import { redirect } from "next/navigation";

export default function OldSentPage({
  params,
}: {
  params: { token: string };
}) {
  redirect(`/letter/confirmed/${params.token}`);
}
