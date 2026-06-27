import { DEFAULT_MOOD_ID, MOODS } from "@/constants";
import { AIChatPage } from "@/components/ai/AIChatPage";

export default async function AiMoodPage({ 
  params 
}: { 
  params: Promise<{ mood: string }> 
}) {
  const { mood } = await params;
  const moodId = Object.prototype.hasOwnProperty.call(MOODS, mood)
    ? mood
    : DEFAULT_MOOD_ID;

  return <AIChatPage mood={moodId as keyof typeof MOODS} />;
}
