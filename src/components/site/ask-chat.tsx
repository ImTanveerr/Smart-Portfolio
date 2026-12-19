"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { MAX_QUESTION_LENGTH } from "@/lib/validations";
import { cn } from "@/lib/utils";
import { Appear } from "@/components/motion/appear";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What's the hardest problem they've solved?",
  "Which projects use PostgreSQL?",
  "Is there anything I can try live?",
];

// How much of the conversation goes along with each question. Odd, so the part
// that's sent always starts with a question. Matches the limit in api/ask.
const HISTORY_LENGTH = 7;

export function AskChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);

  async function ask(text: string) {
    const content = text.trim();
    if (!content || isAnswering) return;

    const previous = messages;
    const history: Message[] = [...previous, { role: "user", content }];
    setMessages(history);
    setQuestion("");
    setError(null);
    setIsAnswering(true);

    let failure = "The assistant couldn't answer just now. Please try again.";
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-HISTORY_LENGTH) }),
      });
      if (!response.ok || !response.body) {
        if (response.status === 429) failure = await response.text();
        throw new Error(`Request failed: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: answer }]);
      }
      if (!answer.trim()) throw new Error("Empty answer");
    } catch {
      // Put the question back so it can be sent again without retyping.
      setMessages(previous);
      setQuestion(content);
      setError(failure);
    } finally {
      setIsAnswering(false);
    }
  }

  return (
    <div className="space-y-5">
      <div aria-live="polite" aria-busy={isAnswering} className="space-y-4">
        {messages.map((message, i) => (
          <Appear
            key={i}
            className={cn(
              "w-fit max-w-[85%] rounded-2xl px-4 py-3 whitespace-pre-wrap",
              message.role === "user" ? "ml-auto bg-muted" : "glass"
            )}
          >
            <span className="sr-only">{message.role === "user" ? "You: " : "Assistant: "}</span>
            {message.content}
          </Appear>
        ))}
        {isAnswering && messages.at(-1)?.role === "user" && (
          <p className="animate-pulse text-muted-foreground">Thinking...</p>
        )}
      </div>

      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => ask(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      )}

      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          ask(question);
        }}
      >
        <Input
          aria-label="Your question"
          placeholder="Ask about projects, skills or experience"
          value={question}
          maxLength={MAX_QUESTION_LENGTH}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <Button type="submit" disabled={isAnswering || !question.trim()}>
          <Send /> Ask
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
