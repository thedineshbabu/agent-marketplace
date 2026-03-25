import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

export interface LlmInvokeParams {
  provider: "google" | "openai";
  model: string;
  systemPrompt: string;
  userMessage: string;
  maxOutputTokens?: number;
  temperature?: number;
}

const REQUEST_TIMEOUT_MS = 60_000;

function createChatModel(params: {
  provider: "google" | "openai";
  model: string;
  maxOutputTokens?: number;
  temperature?: number;
}): BaseChatModel {
  const { provider, model, maxOutputTokens, temperature } = params;

  switch (provider) {
    case "google": {
      const apiKey = process.env.GOOGLE_API_KEY;
      if (!apiKey) throw new Error("GOOGLE_API_KEY is not set");
      return new ChatGoogleGenerativeAI({
        apiKey,
        model,
        temperature: temperature ?? 0.5,
        maxOutputTokens: maxOutputTokens ?? 2048,
      });
    }
    case "openai": {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error("OPENAI_API_KEY is not set");
      return new ChatOpenAI({
        apiKey,
        model,
        temperature: temperature ?? 0.5,
        maxTokens: maxOutputTokens ?? 2048,
        timeout: REQUEST_TIMEOUT_MS,
      });
    }
    default:
      throw new Error(`Unsupported LLM provider: ${provider}`);
  }
}

export async function invokeLlm(params: LlmInvokeParams): Promise<string> {
  const { provider, model, systemPrompt, userMessage, maxOutputTokens, temperature } = params;

  const chatModel = createChatModel({ provider, model, maxOutputTokens, temperature });

  const messages = [
    new SystemMessage(systemPrompt),
    new HumanMessage(userMessage),
  ];

  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await chatModel.invoke(messages, {
      signal: abortController.signal,
    });

    const content = response.content;
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      return content
        .map((part) => (typeof part === "string" ? part : "text" in part ? part.text : ""))
        .join("");
    }
    return String(content);
  } finally {
    clearTimeout(timeout);
  }
}
