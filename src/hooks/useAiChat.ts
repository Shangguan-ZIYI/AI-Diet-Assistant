"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import {
  extractSurveyResult,
  extractHardConstraints,
  getQuickReplySuggestions,
  type SurveyMessage,
  type SurveyResult,
} from "@/lib/survey-prompts";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  /** Sent to the AI but not shown (the automatic opening message) */
  hidden?: boolean;
  /** Assistant bubble that represents a failed request */
  isError?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useAiChat(profileContext?: Record<string, any> | null) {
  const { t, locale } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [extractedResult, setExtractedResult] = useState<SurveyResult | null>(null);
  const [hardConstraints, setHardConstraints] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  // Stop streaming if the page is left mid-answer
  useEffect(() => () => abortRef.current?.abort(), []);

  const sendMessage = useCallback(
    async (userText: string, options: { hidden?: boolean; history?: ChatMessage[] } = {}) => {
      if (isStreaming) return;

      // Error bubbles are UI only — never send them to the model
      const history = (options.history ?? messages).filter((m) => !m.isError);
      const newMessages: ChatMessage[] = [...history, { role: "user", content: userText, hidden: options.hidden }];
      const assistantIdx = newMessages.length;

      setMessages([...newMessages, { role: "assistant", content: "", isStreaming: true }]);
      setQuickReplies([]);
      setIsStreaming(true);

      abortRef.current = new AbortController();

      const setAssistant = (message: ChatMessage) =>
        setMessages((prev) => {
          const updated = [...prev];
          updated[assistantIdx] = message;
          return updated;
        });

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: newMessages.map((m) => ({ role: m.role, content: m.content })) as SurveyMessage[],
            profileContext: profileContext ?? null,
          }),
          signal: abortRef.current.signal,
        });

        if (!res.ok || !res.body) throw new Error(`Chat request failed: ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullText = "";
        let buffer = "";
        let streamError = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // An SSE event can be split across network chunks — keep the partial
          // last line in the buffer instead of dropping it.
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.error) streamError = true;
              if (parsed.text) {
                fullText += parsed.text;
                setAssistant({ role: "assistant", content: fullText, isStreaming: true });
              }
            } catch {
              // ignore malformed events
            }
          }
        }

        if (!fullText) {
          if (streamError) throw new Error("Stream error");
          throw new Error("Empty reply");
        }

        setAssistant({ role: "assistant", content: fullText });

        const newConstraints = extractHardConstraints(fullText);
        if (newConstraints.length > 0) {
          setHardConstraints((prev) => [...prev, ...newConstraints]);
        }

        const result = extractSurveyResult(fullText);
        if (result) {
          // Merge hard constraints mentioned during the chat into avoidIngredients
          const allConstraints = [...hardConstraints, ...newConstraints];
          if (allConstraints.length > 0) {
            result.avoidIngredients = [...new Set([...(result.avoidIngredients ?? []), ...allConstraints])];
          }
          setExtractedResult(result);
        } else {
          setQuickReplies(getQuickReplySuggestions(fullText, locale));
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        console.error("Chat error:", err);
        setAssistant({ role: "assistant", content: t.survey.error, isError: true });
      } finally {
        setIsStreaming(false);
      }
    },
    [messages, isStreaming, hardConstraints, profileContext, locale, t]
  );

  const startSurvey = useCallback(() => {
    sendMessage(t.survey.kickoff, { hidden: true });
  }, [sendMessage, t]);

  /** Re-send the last user message after a failed reply. */
  const retry = useCallback(() => {
    const lastUserIdx = messages.map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx === -1) return;
    const last = messages[lastUserIdx];
    sendMessage(last.content, { hidden: last.hidden, history: messages.slice(0, lastUserIdx) });
  }, [messages, sendMessage]);

  return {
    messages,
    isStreaming,
    quickReplies,
    extractedResult,
    sendMessage,
    startSurvey,
    retry,
  };
}
